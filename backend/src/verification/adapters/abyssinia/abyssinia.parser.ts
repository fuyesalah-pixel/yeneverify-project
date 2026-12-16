// ============================================================
// Yene Verify — Abyssinia Receipt Parser
//
// Abyssinia's customer-service slip (cs.bankofabyssinia.com/slip/)
// is a client-rendered app: the visible receipt comes from
//
//   GET /api/onlineSlip/getDetails/?id={REFERENCE}{LAST_5_DIGITS}
//
// which answers with a JSON envelope:
//
//   { header: { status: 'success', ... },
//     body: [ { "Transaction Reference": "FT263243JJPW",
//               "Payer's Name": "...", "Transferred Amount": "200.00",
//               "Transaction Date": "20/11/26 18:14", ... } ] }
//
// A reference/account-suffix pair the bank cannot resolve comes back
// as a 200 with a marker record instead of an error:
//
//   { body: [ { "Payer's Name": "Invalid reference number" } ] }
//
// That marker is the bank's definitive verdict — everything else
// (empty body, gateway HTML, drifted shape) is ambiguous and must
// surface as a retryable ERROR, never as FAKE.
//
// The slip does not print the destination account holder's name:
// the destination account is identified by the last 5 digits the
// caller appended to the reference, so receiverName stays empty.
// ============================================================

import { parseAmount, parseDate, ADDIS_DATE_FORMATS } from '../../parsers/field-parsers';

export type AbyssiniaNotFoundReason = 'not-found';

export interface AbyssiniaParsedReceipt {
  found: boolean;
  /** True only when the bank definitively says the lookup fails. */
  notFound: boolean;
  /** Which definitive outcome matched, set only when notFound. */
  notFoundReason?: AbyssiniaNotFoundReason;
  reference: string;
  amountMinor: bigint | null;
  currency: 'ETB';
  senderName: string;
  receiverName: string;
  paidAt: Date | null;
}

/** Abyssinia prints dd/MM/yy with a 24h clock ("20/11/26 18:14"). */
const ABYSSINIA_DATE_FORMATS = [
  'DD/MM/YY HH:mm',
  'DD/MM/YYYY HH:mm',
  'DD/MM/YY h:mm A',
  ...ADDIS_DATE_FORMATS,
];

const INVALID_RE = /invalid\s+(?:reference|account|transaction)|not\s+found|no\s+record/i;

const REFERENCE_KEYS = ['Transaction Reference', 'Reference', 'Reference Number'];
const SENDER_KEYS = ["Payer's Name", 'Payer Name', 'Source Account Name'];
const AMOUNT_KEYS = ['Transferred Amount', 'Total Amount including VAT', 'Amount'];
const DATE_KEYS = ['Transaction Date', 'Date'];

function empty(): AbyssiniaParsedReceipt {
  return {
    found: false,
    notFound: false,
    reference: '',
    amountMinor: null,
    currency: 'ETB',
    senderName: '',
    receiverName: '',
    paidAt: null,
  };
}

function definitive(reason: AbyssiniaNotFoundReason): AbyssiniaParsedReceipt {
  return { ...empty(), notFound: true, notFoundReason: reason };
}

/** Case/space-insensitive field read; banks pad keys with stray spaces. */
function field(record: Record<string, unknown>, names: string[]): string {
  const keys = Object.keys(record);
  for (const name of names) {
    const target = name.replace(/\s+/g, ' ').trim().toLowerCase();
    const key = keys.find(
      (candidate) => candidate.replace(/\s+/g, ' ').trim().toLowerCase() === target,
    );
    if (!key) continue;
    const value = record[key];
    if (typeof value === 'string') return value.trim();
    if (typeof value === 'number') return String(value);
  }
  return '';
}

/** The envelope's receipt list, or [] when the payload has no shape. */
function recordsOf(payload: unknown): Record<string, unknown>[] {
  const body = Array.isArray(payload)
    ? payload
    : payload && typeof payload === 'object'
      ? (payload as { body?: unknown }).body
      : null;
  if (!Array.isArray(body)) return [];
  return body.filter(
    (entry): entry is Record<string, unknown> => Boolean(entry) && typeof entry === 'object',
  );
}

/**
 * Parse the onlineSlip JSON payload.
 * Never throws: malformed payloads → { found: false, notFound: false }.
 */
export function parseAbyssiniaSlip(payload: unknown): AbyssiniaParsedReceipt {
  try {
    const records = recordsOf(payload);
    if (records.length === 0) return empty();

    const record = records[0];
    const reference = field(record, REFERENCE_KEYS);
    const senderName = field(record, SENDER_KEYS);

    // The bank's "not found" marker: no receipt fields, only a marker
    // string in the payer column.
    if (INVALID_RE.test(senderName) || (reference && INVALID_RE.test(reference))) {
      return definitive('not-found');
    }

    const amountRaw = field(record, AMOUNT_KEYS);
    const amountMinor = amountRaw === '' ? null : parseAmount(amountRaw);
    const dateRaw = field(record, DATE_KEYS);
    const paidAt = dateRaw === '' ? null : parseDate(dateRaw, ABYSSINIA_DATE_FORMATS);

    // No receipt fields at all — a gateway/empty shell, not a verdict.
    if (reference === '' && amountMinor === null) return empty();

    return {
      found: true,
      notFound: false,
      reference,
      amountMinor,
      currency: 'ETB',
      senderName,
      receiverName: '',
      paidAt,
    };
  } catch {
    // External bytes crossing the trust boundary — stay deterministic.
    return empty();
  }
}
