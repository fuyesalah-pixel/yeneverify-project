// ============================================================
// Yene Verify — Bank of Abyssinia Adapter
//
// The customer-facing slip (https://cs.bankofabyssinia.com/slip/?trx=…)
// is a client-rendered app; the receipt itself is served by its JSON
// API:
//
//   GET https://cs.bankofabyssinia.com/api/onlineSlip/getDetails/
//       ?id={REFERENCE}{LAST_5_DIGITS_OF_RECEIVING_ACCOUNT}
//
// So a lookup needs BOTH the transaction reference and the last 5
// digits of the destination account (supplementary.accountSuffix).
//
// Order of operations, on purpose:
//   1. Validate the suffix BEFORE any HTTP call — without it the
//      endpoint cannot answer, so calling would be a wasted round-trip.
//   2. Try each configured base URL in order, first definitive
//      answer wins. A definitive "invalid reference" from the bank
//      is FAKE; transport failures and ambiguous payloads are ERROR.
//
// Proxy: like Telebirr, the slip host is aimed at Ethiopian clients.
// ABYSSINIA_PROXY_URL routes just this adapter through an in-region
// reverse proxy (point it at a base that forwards to the slip API).
// Empty = direct.
// ============================================================

import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import { AppConfigService } from '../../../config/config.service';
import type { BankAdapter, VerifyInput, VerifyResult } from '../adapter.interface';
import { AdapterBase } from '../adapter.base';
import { REFERENCE_PATTERNS, normalizeReference } from '../../regex/reference-patterns';
import { extractLabeledValue } from '../shared/label-extractor';
import { parseAbyssiniaSlip, type AbyssiniaParsedReceipt } from './abyssinia.parser';
import { ERROR_CODES } from '../../../common/constants/error-codes';

/** The suffix this bank requires before any lookup attempt. */
export const ACCOUNT_SUFFIX_LENGTH = 5;

/** The slip API the public /slip/ page itself calls. */
export const ABYSSINIA_SLIP_API = 'https://cs.bankofabyssinia.com/api/onlineSlip/getDetails';

/**
 * Resolve the base URL the lookup is built from. The environment value
 * may be a proxy root or the full getDetails endpoint; a pasted
 * endpoint must not be doubled. Exported for tests.
 */
export function resolveAbyssiniaBaseUrl(
  proxyUrl: string | undefined | null,
  direct: string = ABYSSINIA_SLIP_API,
): string {
  const raw = String(proxyUrl ?? '')
    .trim()
    .replace(/\/+$/, '');
  return raw || direct.replace(/\/+$/, '');
}

/** `${base}/?id={reference}${suffix}` — the bank's own slip shape. */
export function buildAbyssiniaSlipUrl(base: string, reference: string, suffix: string): string {
  return `${base.replace(/\/+$/, '')}/?id=${encodeURIComponent(`${reference}${suffix}`)}`;
}

/** A proxy may relay the JSON payload as text; accept both. */
function payloadOf(data: unknown): unknown {
  if (typeof data === 'string') {
    try {
      return JSON.parse(data) as unknown;
    } catch {
      return null;
    }
  }
  return data;
}

@Injectable()
export class AbyssiniaAdapter extends AdapterBase implements BankAdapter {
  readonly bankCode = 'ABYSSINIA' as const;
  readonly displayName = 'Bank of Abyssinia';

  constructor(
    private readonly httpClient: HttpService,
    private readonly config: AppConfigService,
  ) {
    super(config);
  }

  detect(rawOcrText: string): boolean {
    return /bank\s+of\s+abyssinia|\babyssinia\b|\bboa\b/i.test(rawOcrText);
  }

  extractReference(rawOcrText: string): string | null {
    const labeled = extractLabeledValue(rawOcrText, {
      labels: ['Transaction Reference', 'Transaction Ref', 'FT Ref', 'Reference'],
      validator: REFERENCE_PATTERNS.ABYSSINIA,
    });
    if (labeled) return normalizeReference(labeled);

    const match = rawOcrText.match(REFERENCE_PATTERNS.ABYSSINIA);
    return match ? normalizeReference(match[0]) : null;
  }

  /** Supplementary validation happens BEFORE any HTTP call. */
  private suffixOf(input: VerifyInput): { error: VerifyResult } | { suffix: string } {
    const suffix = input.supplementary?.accountSuffix?.trim() ?? '';

    if (suffix.length === 0) {
      return {
        error: {
          status: 'ERROR',
          // Client-facing: 13E maps this to "enter the last 5 digits of the
          // account that received the payment" and resubmits with the field.
          errorCode: ERROR_CODES.BANK_SUPPLEMENTARY_REQUIRED,
          errorMessage: `${this.displayName} requires the last ${ACCOUNT_SUFFIX_LENGTH} digits of the destination account`,
          retryable: false,
          metadata: { field: 'accountSuffix', length: ACCOUNT_SUFFIX_LENGTH },
        },
      };
    }
    if (!/^\d{5}$/.test(suffix)) {
      return {
        error: {
          status: 'ERROR',
          errorCode: ERROR_CODES.BANK_SUPPLEMENTARY_INVALID,
          errorMessage: `${this.displayName} account suffix must be exactly ${ACCOUNT_SUFFIX_LENGTH} digits`,
          retryable: false,
          metadata: { field: 'accountSuffix', received: suffix.length },
        },
      };
    }
    return { suffix };
  }

  /** Proxy wins; otherwise configured endpoint overrides, then the default API. */
  private bases(): string[] {
    const proxy = resolveAbyssiniaBaseUrl(this.config.abyssinia.proxyUrl, '');
    if (proxy) return [proxy];
    const configured = this.config.abyssinia.endpoints;
    return configured.length > 0
      ? configured.map((base) => base.replace(/\/+$/, ''))
      : [ABYSSINIA_SLIP_API];
  }

  protected async doVerify(input: VerifyInput): Promise<VerifyResult> {
    const validated = this.suffixOf(input);
    if ('error' in validated) {
      return validated.error;
    }
    const suffix = validated.suffix;

    const errors: {
      url: string;
      kind: 'not-found' | 'transport';
      detail?: string;
    }[] = [];

    for (const base of this.bases()) {
      const url = buildAbyssiniaSlipUrl(base, input.referenceNormalized, suffix);
      try {
        const response = await firstValueFrom(
          this.httpClient.get<unknown>(url, {
            timeout: this.config.bankAdapters.timeoutMs,
            responseType: 'json',
            headers: {
              'User-Agent': this.config.bankAdapters.userAgent,
              Accept: 'application/json',
            },
            // The bank answers 200 for both hit and miss; the payload decides.
            validateStatus: () => true,
          }),
        );

        const parsed = parseAbyssiniaSlip(payloadOf(response.data));
        if (parsed.found) {
          return this.successOf(parsed, input, base);
        }
        if (parsed.notFound) {
          // Definitive bank verdict: record and keep probing only for
          // confirmation, but this reason wins even if another base fails.
          errors.push({ url, kind: 'not-found' });
          continue;
        }
        // Ambiguous payload (gateway HTML, empty shell, drifted shape):
        // NOT a verdict — handle it like a transient failure.
        errors.push({
          url,
          kind: 'transport',
          detail: `HTTP ${response.status} — ambiguous payload`,
        });
      } catch (err) {
        errors.push({
          url,
          kind: 'transport',
          detail: err instanceof Error ? err.message : 'unknown error',
        });
      }
    }

    // Anti-DoS rule: one definitive failed lookup outweighs any number of
    // transport failures. Retrying a genuinely fake reference would let an
    // attacker multiply requests against the bank.
    const notFound = errors.find((entry) => entry.kind === 'not-found');
    if (notFound) {
      return {
        status: 'FAKE',
        errorCode: ERROR_CODES.BANK_REFERENCE_NOT_FOUND,
        errorMessage: 'The bank confirms this reference and account suffix do not match a receipt.',
        retryable: false,
        metadata: {
          reason: 'not-found',
          errors,
          reference: input.referenceNormalized,
        },
      };
    }

    return {
      status: 'ERROR',
      errorCode: ERROR_CODES.BANK_ADAPTER_UNAVAILABLE,
      errorMessage: 'All Abyssinia endpoints failed at transport level',
      retryable: true,
      metadata: { errors },
    };
  }

  private successOf(
    parsed: AbyssiniaParsedReceipt,
    input: VerifyInput,
    endpoint: string,
  ): VerifyResult {
    const missing: string[] = [];
    if (parsed.amountMinor === null) missing.push('amount');
    if (!parsed.paidAt) missing.push('date');
    if (missing.length > 0) {
      return {
        status: 'ERROR',
        errorCode: ERROR_CODES.BANK_ADAPTER_ERROR,
        errorMessage: 'Abyssinia receipt parsed but required fields missing',
        retryable: false,
        metadata: { missing },
      };
    }

    return {
      status: 'VERIFIED',
      bankReference: parsed.reference || input.referenceNormalized,
      amountMinor: parsed.amountMinor!,
      currency: 'ETB',
      // The slip names the payer only; the receiving account is the one
      // identified by the suffix, and the bank does not print its holder.
      senderName: parsed.senderName,
      receiverName: parsed.receiverName,
      paidAt: parsed.paidAt!,
      metadata: { source: 'abyssinia-slip-json', endpoint },
    };
  }

  async health(): Promise<boolean> {
    const base = this.bases()[0];
    try {
      await firstValueFrom(
        this.httpClient.head(`${base}/`, {
          timeout: 3000,
          // Any HTTP response proves reachability; codes are irrelevant.
          validateStatus: () => true,
        }),
      );
      return true;
    } catch {
      return false;
    }
  }
}
