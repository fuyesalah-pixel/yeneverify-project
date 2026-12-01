// ============================================================
// Yene Verify — Telebirr Receipt Parser
//
// Parses the HTML served by
// https://transactioninfo.ethiotelecom.et/receipt/{reference}.
// The page is server-rendered (no JS needed), but its labels are
// bilingual — "የከፋይ ስም/Payer Name" — and the reference, date and
// amount live in a separate invoice table whose header row names
// the columns and whose next row carries the values:
//
//   | Invoice No. | Payment date | Settled Amount |
//   | DKJ3DDZRH3  | 01-06-2026…  | 499 Birr       |
//
// Hard rule: malformed or not-found HTML NEVER throws — it
// degrades to found: false, same contract as the CBE parser.
//
// `notFound` separates the two reasons a page carries no receipt:
//   • true  — Telebirr's own "Invalid receipt" page. The bank has
//             spoken about THIS reference, so the adapter may answer
//             FAKE without accusing anyone on a shape drift.
//   • false — a blank, JS-only or rewritten page. Ambiguous, and the
//             adapter must answer a retryable ERROR instead.
// Phrase matching runs on the rendered text with <script>/<style>
// stripped: a JS bundle mentioning "invalid" is not a bank verdict.
// ============================================================

import * as cheerio from 'cheerio';
import { parseAmount, parseDate } from '../../parsers/field-parsers';

export interface TelebirrParsedReceipt {
  found: boolean;
  /** The bank's own invalid/expired page — a definitive not-found. */
  notFound: boolean;
  reference: string;
  amountMinor: bigint | null;
  currency: 'ETB';
  senderName: string;
  receiverName: string;
  paidAt: Date | null;
}

/** Label aliases per field, English half only, tried in order. */
const SENDER_LABELS = ['payer name', 'sender name', 'payer'];
const RECEIVER_LABELS = ['credited party name', 'receiver name', 'payee name', 'receiver'];
const AMOUNT_LABELS = ['settled amount', 'total paid amount', 'amount (etb)', 'amount', 'transaction amount'];
const DATE_LABELS = ['payment date', 'telebirr transaction date', 'transaction date', 'date'];
const REFERENCE_LABELS = ['invoice no', 'transaction number', 'transaction reference', 'receipt no', 'reference'];
const STATUS_LABELS = ['transaction status', 'status'];

const NOT_FOUND_RE =
  /not\s+found|invalid|expired|not\s+correct|no\s+receipt|ልክ\s*ያልሆነ|የለም/i;

/**
 * The exact wording of Telebirr's invalid-reference page. Narrower
 * than NOT_FOUND_RE on purpose: only these phrasings are treated as
 * the bank's definitive answer about the reference.
 */
const HARD_NOT_FOUND_RE =
  /invalid\s+receipt|receipt\s+(?:was\s+)?not\s+found|transaction\s+(?:number|no\.?)\s+is\s+invalid|receipt\s+(?:has\s+)?expired|no\s+receipt\s+(?:found|exists)/i;

const SUCCESS_STATUS_RE = /^(completed|success|successful|finished|done)$/i;

/** Canonical receipt shapes we accept as a reference. */
const REFERENCE_RE = /^[A-Z0-9]{6,24}$/i;

/**
 * English half of a bilingual label: "የከፋይ ስም/Payer Name" → "payer name".
 * Labels without a slash ("Transaction Number") pass through unchanged.
 */
function englishLabel(raw: string): string {
  const text = String(raw ?? '')
    .replace(/\s+/g, ' ')
    .trim();
  const slash = text.lastIndexOf('/');
  const label = slash >= 0 ? text.slice(slash + 1) : text;
  return label.replace(/[.:]+$/g, '').trim().toLowerCase();
}

/** A cell is a label when it still carries Amharic text or a known label. */
const KNOWN_LABEL_WORDS =
  /(payer|credited|receiver|sender|invoice|payment|settled|total|amount|transaction|status|date|receipt|reference|tin|vat|service|discount|stamp|mode|reason|channel)/i;

function isLabelCell(raw: string): boolean {
  const text = String(raw ?? '').trim();
  if (/[\u1200-\u137F]/.test(text)) return true;
  return KNOWN_LABEL_WORDS.test(englishLabel(text));
}

function cleanValue(raw: string): string {
  return String(raw ?? '')
    .replace(/\s+/g, ' ')
    .replace(/<\/?[a-z][^>]*>/gi, '')
    .trim();
}

function looksLikeReference(value: string): boolean {
  const normalized = value.replace(/\s+/g, '');
  // Real Telebirr numbers mix letters and digits (DKJ3DDZRH3,
  // DFD1U83ETH). Pure-letter or pure-digit cells are names/amounts.
  return (
    REFERENCE_RE.test(normalized) && /[A-Z]/i.test(normalized) && /\d/.test(normalized)
  );
}

/**
 * Extract receipt data from rendered Telebirr markup.
 * Not-found/invalid/malformed → { found: false }; a page that is
 * definitively Telebirr's invalid-receipt page also sets notFound.
 * Never throws.
 */
export function parseTelebirrReceipt(html: string): TelebirrParsedReceipt {
  const empty = (notFound = false): TelebirrParsedReceipt => ({
    found: false,
    notFound,
    reference: '',
    amountMinor: null,
    currency: 'ETB',
    senderName: '',
    receiverName: '',
    paidAt: null,
  });

  try {
    const $ = cheerio.load(html);
    // Scripts and styles carry error strings that are not page content.
    $('script, style, noscript').remove();
    const pageText = ($('body').text() || $('html').text()).replace(/\s+/g, ' ').trim();

    if (NOT_FOUND_RE.test(pageText)) {
      return empty(HARD_NOT_FOUND_RE.test(pageText));
    }

    const rows: string[][] = [];
    $('tr').each((_, tr) => {
      // Direct children only: a layout row wrapping a nested table would
      // otherwise absorb every inner cell and mis-align the labels.
      const cells = $(tr)
        .children('th, td')
        .toArray()
        .map((cell) => cleanValue($(cell).text()));
      if (cells.length >= 1 && cells.some((cell) => cell.length > 0)) {
        rows.push(cells);
      }
    });

    /**
     * Value to the right of a label cell, else the cell directly below
     * it (the invoice table labels its columns in a header row).
     */
    const valueFor = (labels: string[]): string | null => {
      for (const wanted of labels) {
        for (let r = 0; r < rows.length; r += 1) {
          for (let c = 0; c < rows[r].length; c += 1) {
            if (englishLabel(rows[r][c]) !== wanted) continue;
            const right = rows[r][c + 1];
            if (right && right.length > 0 && !isLabelCell(right)) return right;
            const below = rows[r + 1]?.[c];
            if (below && below.length > 0 && !isLabelCell(below)) return below;
          }
        }
      }
      return null;
    };

    const status = valueFor(STATUS_LABELS);
    if (status && !SUCCESS_STATUS_RE.test(status)) {
      return empty();
    }

    const referenceRaw = valueFor(REFERENCE_LABELS);
    const reference =
      referenceRaw && looksLikeReference(referenceRaw)
        ? referenceRaw.replace(/\s+/g, '').toUpperCase()
        : '';

    const amountRaw = valueFor(AMOUNT_LABELS);
    const amountMinor = amountRaw === null ? null : parseAmount(amountRaw);
    const senderName = valueFor(SENDER_LABELS) ?? '';
    const receiverName = valueFor(RECEIVER_LABELS) ?? '';
    const paidAtRaw = valueFor(DATE_LABELS);
    const paidAt = paidAtRaw === null ? null : parseDate(paidAtRaw);

    // No recognizable receipt rows means the page shape changed —
    // treat as unresolved rather than guessing.
    if (rows.length === 0 || (reference === '' && amountMinor === null)) {
      return empty(HARD_NOT_FOUND_RE.test(pageText));
    }

    return {
      found: true,
      notFound: false,
      reference,
      amountMinor,
      currency: 'ETB',
      senderName,
      receiverName,
      paidAt,
    };
  } catch {
    // External bytes crossing the trust boundary — stay deterministic.
    return empty();
  }
}
