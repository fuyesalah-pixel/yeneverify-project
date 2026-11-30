// ============================================================
// Yene Verify — Shared bank-response classifier
//
// FAKE is a claim about the customer's receipt, so it is only allowed when
// the bank has given definitive evidence that the reference does not exist.
// Anything else — rate limits, 5xx, timeouts, blank or ambiguous pages — is
// a retryable ERROR. HTTP status alone is NOT enough: CBE answers a fake
// reference with 500, while Telebirr answers it with 404.
//
// `VERIFIED` stays the parser's job. This function only adjudicates the
// absence/transience question, but its return type mirrors the full verdict
// set so adapters can branch on it without extra type guards.
// ============================================================

import { ERROR_CODES } from '../../../common/constants/error-codes';
import type { VerifyResultFailure } from '../adapter.interface';

export type ClassifiedBankStatus = 'VERIFIED' | 'FAKE' | 'ERROR';

export interface ClassifiedBankResponse {
  status: ClassifiedBankStatus;
  retryable: boolean;
  errorCode: string | null;
  errorMessage: string | null;
}

const CBE_NOT_CORRECT = 'receipt data is not correct';
const CBE_INVALID_V2_TOKEN = 'invalid v2 token';
const TELEBIRR_NOT_FOUND = 'receipt not found';

/** Phrases that amount to a definitive "this reference does not exist". */
const DEFINITIVE_NOT_FOUND_PHRASES = [
  TELEBIRR_NOT_FOUND,
  'transaction not found',
  'reference not found',
  'receipt does not exist',
  'no such receipt',
  'no record found',
  'not found',
];

const TRANSIENT_STATUS_CODES = new Set([429, 502, 503, 504]);

function isTimeout(status: number | null | undefined): boolean {
  return status === null || status === undefined || status === 0;
}

function hasPhrase(bodyText: string, phrase: string): boolean {
  return bodyText.toLowerCase().includes(phrase);
}

/**
 * Classify a non-success bank response.
 *
 * @param bankCode adapter bank code (CBE, TELEBIRR, ...)
 * @param httpStatus HTTP status, or null when no response arrived (timeout)
 * @param bodyText response body as text; pass an empty string when absent
 */
export function classifyBankResponse(
  bankCode: string,
  httpStatus: number | null | undefined,
  bodyText: string,
): ClassifiedBankResponse {
  const bank = bankCode.trim().toUpperCase();
  const body = typeof bodyText === 'string' ? bodyText : '';

  // ── CBE: a fake receipt comes back as 500 with a definitive phrase. ──
  if (bank === 'CBE' && httpStatus === 500) {
    if (hasPhrase(body, CBE_NOT_CORRECT) || hasPhrase(body, CBE_INVALID_V2_TOKEN)) {
      return fake('The bank confirms this reference does not exist.');
    }
  }

  // ── Telebirr: a fake receipt comes back as 404 from the proxy. ──
  if (bank === 'TELEBIRR' && httpStatus === 404 && hasPhrase(body, TELEBIRR_NOT_FOUND)) {
    return fake('The bank confirms this reference does not exist.');
  }

  // ── Fallback: only a 404 with a definitive phrase may be FAKE. ──
  if (
    httpStatus === 404 &&
    DEFINITIVE_NOT_FOUND_PHRASES.some((phrase) => hasPhrase(body, phrase))
  ) {
    return fake('The bank confirms this reference does not exist.');
  }

  // ── Everything else is retryable, including 500 and blank pages. ──
  const errorCode = isTimeout(httpStatus) || TRANSIENT_STATUS_CODES.has(httpStatus as number)
    ? ERROR_CODES.BANK_ADAPTER_UNAVAILABLE
    : ERROR_CODES.BANK_ADAPTER_ERROR;
  const errorMessage =
    errorCode === ERROR_CODES.BANK_ADAPTER_UNAVAILABLE
      ? 'The bank is temporarily unavailable. Please try again.'
      : 'The bank response was inconclusive. Please try again.';

  return { status: 'ERROR', retryable: true, errorCode, errorMessage };
}

/** Convert a failure classification into the adapter result shape. */
export function classifiedFailure(
  classified: ClassifiedBankResponse,
  metadata: Record<string, unknown> = {},
): VerifyResultFailure {
  return {
    status: classified.status === 'FAKE' ? 'FAKE' : 'ERROR',
    errorCode: classified.errorCode ?? ERROR_CODES.BANK_ADAPTER_ERROR,
    errorMessage: classified.errorMessage ?? 'The bank response could not be classified.',
    retryable: classified.status === 'FAKE' ? false : classified.retryable,
    metadata: { ...metadata, classifiedBy: 'response-classifier' },
  };
}

/** Best-effort text preview of an unknown HTTP body (Axios error or success). */
export function responseBodyText(data: unknown): string {
  if (typeof data === 'string') return data;
  if (data == null) return '';
  if (typeof (data as { toString?: unknown }).toString === 'function') {
    const native = Object.prototype.toString.call(data);
    if (native === '[object Uint8Array]' || native === '[object ArrayBuffer]') {
      try {
        return Buffer.from(data as ArrayBuffer).toString('utf8');
      } catch {
        return String(data);
      }
    }
    try {
      return JSON.stringify(data) ?? String(data);
    } catch {
      return String(data);
    }
  }
  return '';
}

function fake(errorMessage: string): ClassifiedBankResponse {
  return {
    status: 'FAKE',
    retryable: false,
    errorCode: ERROR_CODES.BANK_REFERENCE_NOT_FOUND,
    errorMessage,
  };
}
