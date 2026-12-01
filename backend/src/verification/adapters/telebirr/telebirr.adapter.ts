// ============================================================
// Yene Verify — Telebirr Bank Adapter
//
// Telebirr's receipt page (transactioninfo.ethiotelecom.et) is a
// server-rendered HTML document: a plain HTTPS GET returns the
// full bilingual receipt. (It used to be treated as a JS shell and
// rendered with Puppeteer, which also required Chromium in the
// runtime image — neither is needed.)
//
// Two operational notes:
//   • the host answers Ethiopian IPs only, so production needs an
//     in-region egress. TELEBIRR_PROXY_URL routes just this adapter
//     through such a proxy.
//   • OCR of the Telebirr app's receipt screen often has no
//     "telebirr" word (it is a logo image), so detect() also
//     recognises the receipt's field signature.
//
// Contract with 13E: this adapter only reports what the bank
// receipt says. Comparing it with the merchant's expectation
// (amount, receiver, date) is the verification service's job.
// ============================================================

import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import { AppConfigService } from '../../../config/config.service';
import type { BankAdapter, VerifyInput, VerifyResult } from '../adapter.interface';
import { AdapterBase } from '../adapter.base';
import { REFERENCE_PATTERNS, normalizeReference } from '../../regex/reference-patterns';
import { extractLabeledValue } from '../shared/label-extractor';
import { parseTelebirrReceipt } from './telebirr.parser';
import { ERROR_CODES } from '../../../common/constants/error-codes';
import {
  classifyBankResponse,
  classifiedFailure,
  responseBodyText,
} from '../shared/response-classifier';

const TELEBIRR_BASE_URL = 'https://transactioninfo.ethiotelecom.et';

/** Brand mentions — present on the web receipt and many screenshots. */
const BRAND_RE = /\btelebirr\b|\btele\s*birr\b|ethio\s*telecom|ethiotelecom|ቴሌብር/i;

/** Reference prefixes published for Telebirr transaction numbers. */
const REFERENCE_PREFIXES = [
  'TBR',
  'DEV',
  'DF',
  'DET',
  'CHQ',
  'DAB',
  'DJA',
  'DEL',
  'ADQ',
  'DEP',
  'CHG',
];

const REFERENCE_TOKEN_RE = /[A-Z0-9]{8,20}/g;

export interface ParsedProxy {
  protocol: string;
  host: string;
  port: number;
  auth?: { username: string; password: string };
}

/** Parse `http://user:pass@host:port` into axios' proxy config shape. */
export function parseProxyUrl(raw: string | undefined | null): ParsedProxy | undefined {
  if (!raw) return undefined;
  try {
    const url = new URL(raw);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return undefined;
    return {
      protocol: url.protocol.replace(':', ''),
      host: url.hostname,
      port: Number(url.port || (url.protocol === 'https:' ? 443 : 80)),
      ...(url.username
        ? {
            auth: {
              username: decodeURIComponent(url.username),
              password: decodeURIComponent(url.password),
            },
          }
        : {}),
    };
  } catch {
    return undefined;
  }
}

/**
 * Resolve the base URL the receipt request is built from.
 *
 * TELEBIRR_PROXY_URL is deployed as an environment variable, and both
 * "http://127.0.0.1:3200/" and "...:3200/receipt" are natural things to
 * paste. Neither may corrupt the path: a trailing slash produced
 * "//receipt/{ref}" and a pasted path produced "/receipt/receipt/{ref}",
 * both of which the proxy answers with 404 for every reference.
 *
 * Exported for tests; `direct` is only overridden there.
 */
export function resolveTelebirrBaseUrl(
  proxyUrl: string | undefined | null,
  direct: string = TELEBIRR_BASE_URL,
): string {
  const raw = String(proxyUrl ?? '').trim().replace(/\/+$/, '');
  if (!raw) return direct;
  return raw.endsWith('/receipt') ? raw.slice(0, -'/receipt'.length) : raw;
}

/** True for a token shaped like a Telebirr transaction number. */
export function looksLikeTelebirrReference(value: string): boolean {
  const token = value.replace(/[^A-Za-z0-9]/g, '');
  if (token.length < 8 || token.length > 20) return false;
  // Real numbers mix letters and digits (DKJ3DDZRH3, DFD1U83ETH);
  // merchant names are letters-only and amounts are digits-only.
  return /[A-Za-z]/.test(token) && /\d/.test(token);
}

/** Higher = more likely a transaction number, not a name or a date. */
function referenceScore(token: string): number {
  let score = 0;
  if (REFERENCE_PREFIXES.some((prefix) => token.startsWith(prefix))) score += 3;
  if (token.length === 10) score += 2;
  if (/[A-Z]/.test(token) && /\d/.test(token)) score += 2;
  if (token === token.toUpperCase()) score += 1;
  return score;
}

@Injectable()
export class TelebirrAdapter extends AdapterBase implements BankAdapter {
  readonly bankCode = 'TELEBIRR' as const;
  readonly displayName = 'Telebirr';

  constructor(
    private readonly http: HttpService,
    private readonly config: AppConfigService,
  ) {
    super(config);
  }

  /**
   * The Telebirr app's receipt screen shows "Transaction Number",
   * "Transaction Time", "Transaction To" and "Successful" without
   * ever printing the brand name, so match that field signature too.
   */
  private hasReceiptSignature(text: string): boolean {
    const hasReference = /transaction\s*(?:number|no)/i.test(text);
    const hasTelecomFields =
      /transaction\s*(?:time|type|to|amount)/i.test(text) || /credited\s*party/i.test(text);
    const hasOutcome = /\b(?:successful|completed|finished|success)\b/i.test(text);
    return hasReference && hasTelecomFields && hasOutcome;
  }

  detect(rawOcrText: string): boolean {
    return BRAND_RE.test(rawOcrText) || this.hasReceiptSignature(rawOcrText);
  }

  detectConfidence(rawOcrText: string): number {
    if (BRAND_RE.test(rawOcrText)) return 0.9;
    return this.hasReceiptSignature(rawOcrText) ? 0.7 : 0;
  }

  extractReference(rawOcrText: string): string | null {
    // 1. Label-anchored: "Transaction Number: DKJ3DDZRH3". The label
    //    may be followed by an unrelated token on jumbled OCR, so the
    //    candidate has to look like a transaction number.
    const labeled = extractLabeledValue(rawOcrText, {
      labels: ['Transaction Number', 'Transaction No', 'Invoice No', 'Transaction ID', 'Reference'],
      validator: /[A-Za-z0-9]{8,20}/,
    });
    if (labeled && looksLikeTelebirrReference(labeled)) {
      return normalizeReference(labeled);
    }

    // 2. Whole-text scan with a shape score. Merchant names fail the
    //    letter+digit requirement; dates/amounts fail the length or
    //    letter requirement.
    const candidates = rawOcrText.match(REFERENCE_TOKEN_RE) ?? [];
    const best = candidates
      .filter((token) => looksLikeTelebirrReference(token))
      .filter((token) => !REFERENCE_PATTERNS.CBE.test(token))
      .map((token) => ({ token, score: referenceScore(token) }))
      .sort((a, b) => b.score - a.score)[0];

    return best ? normalizeReference(best.token) : null;
  }

  protected async doVerify(input: VerifyInput): Promise<VerifyResult> {
    // The flag now gates the adapter itself (the receipt page needs no
    // headless browser). Kept under its historical env name.
    if (!this.config.telebirr.headlessEnabled) {
      return {
        status: 'ERROR',
        errorCode: ERROR_CODES.BANK_ADAPTER_UNAVAILABLE,
        errorMessage: 'Telebirr adapter is disabled in this environment',
        retryable: true,
      };
    }

    // TELEBIRR_PROXY_URL acts as a reverse-proxy base URL: the adapter
    // sends a plain GET to `${proxyUrl}/receipt/{ref}` instead of the
    // Telebirr host directly. This works with Cloudflare Workers and
    // Tunnels (HTTP only, no CONNECT). Empty = direct (Ethiopian IP).
    // The value is normalized: a trailing slash or a pasted `/receipt`
    // path must not turn every lookup into a 404.
    const baseUrl = resolveTelebirrBaseUrl(this.config.telebirr.proxyUrl);
    const url = `${baseUrl}/receipt/${encodeURIComponent(input.referenceNormalized)}`;

    let html: string;
    try {
      const response = await firstValueFrom(
        this.http.get<string>(url, {
          timeout: this.config.bankAdapters.timeoutMs,
          responseType: 'text',
          headers: {
            'User-Agent': this.config.bankAdapters.userAgent,
            Accept: 'text/html,application/xhtml+xml',
            'Accept-Language': 'en,am;q=0.8',
          },
          validateStatus: (status) => status >= 200 && status < 500,
          maxRedirects: 3,
        }),
      );
      html = typeof response.data === 'string' ? response.data : String(response.data ?? '');
      if (response.status >= 400) {
        return classifiedFailure(
          classifyBankResponse('TELEBIRR', response.status, html),
          {
            httpStatus: response.status,
            reference: input.referenceNormalized,
          },
        );
      }
    } catch (err) {
      const error = err as {
        code?: string;
        response?: { status?: number; data?: unknown };
      };
      const code = error.code ?? '';
      const status = error.response?.status ?? null;
      const classified = classifyBankResponse(
        'TELEBIRR',
        status,
        responseBodyText(error.response?.data),
      );
      const isTimeout = code === 'ECONNABORTED' || code === 'ETIMEDOUT';
      return {
        status: 'ERROR',
        errorCode: isTimeout
          ? ERROR_CODES.BANK_ADAPTER_TIMEOUT
          : (classified.errorCode ?? ERROR_CODES.BANK_ADAPTER_UNAVAILABLE),
        errorMessage: classified.errorMessage ?? 'Telebirr is temporarily unavailable.',
        // Unreachable, rate-limited and 5xx answers are all safe to retry.
        retryable: classified.retryable,
        metadata: {
          reason: (err as Error).message,
          httpStatus: status,
          ...(this.config.telebirr.proxyUrl ? { proxyUrl: this.config.telebirr.proxyUrl } : {}),
        },
      };
    }

    const parsed = parseTelebirrReceipt(html);

    if (!parsed.found && parsed.notFound) {
      // Telebirr's own "Invalid receipt" page. This is the bank answering
      // about THIS reference, so it is a definitive verdict — not the
      // ambiguous blank page the classifier retries.
      return {
        status: 'FAKE',
        errorCode: ERROR_CODES.BANK_REFERENCE_NOT_FOUND,
        errorMessage: 'The bank confirms this reference does not exist.',
        retryable: false,
        metadata: {
          reference: input.referenceNormalized,
          httpStatus: 200,
          pageSignature: 'not-found',
        },
      };
    }

    if (!parsed.found) {
      // A 200 with an unrecognised or JS-only page is ambiguous, not evidence
      // of a forged receipt. Retry rather than accusing the customer.
      return classifiedFailure(
        classifyBankResponse('TELEBIRR', 200, html),
        {
          reference: input.referenceNormalized,
          httpStatus: 200,
          pageSignature: 'unrecognized',
          htmlLength: html.length,
        },
      );
    }

    const missing: string[] = [];
    if (parsed.amountMinor === null) missing.push('amount');
    if (!parsed.senderName) missing.push('sender');
    if (!parsed.receiverName) missing.push('receiver');
    if (!parsed.paidAt) missing.push('date');
    if (missing.length > 0) {
      return {
        status: 'ERROR',
        errorCode: ERROR_CODES.BANK_ADAPTER_ERROR,
        errorMessage: 'Telebirr receipt parsed but required fields missing',
        retryable: false,
        metadata: { missing },
      };
    }

    return {
      status: 'VERIFIED',
      bankReference: parsed.reference || input.referenceNormalized,
      amountMinor: parsed.amountMinor!,
      currency: 'ETB',
      senderName: parsed.senderName,
      receiverName: parsed.receiverName,
      paidAt: parsed.paidAt!,
      metadata: { source: 'telebirr-html' },
    };
  }

  async health(): Promise<boolean> {
    if (!this.config.telebirr.headlessEnabled) return true;
    const baseUrl = resolveTelebirrBaseUrl(this.config.telebirr.proxyUrl);
    try {
      const response = await firstValueFrom(
        this.http.get<string>(`${baseUrl}/health`, {
          timeout: 4000,
          responseType: 'text',
          headers: { 'User-Agent': this.config.bankAdapters.userAgent },
          validateStatus: () => true,
          maxRedirects: 2,
        }),
      );
      return response.status > 0;
    } catch {
      return false;
    }
  }
}
