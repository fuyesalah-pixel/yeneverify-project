// ============================================================
// Yene Verify — Confusable-reference recovery
//
// OCR regularly confuses characters that look alike in the fonts
// banks print on receipts:
//
//   0 ↔ O     1 ↔ I     5 ↔ S     2 ↔ Z
//
// A single misread character makes the bank answer "not found" for
// a receipt that really exists, so a definitive FAKE is only final
// after the reference has been re-tried with the plausible
// spellings. The bank stays the source of truth: a variant is a
// question, not a verdict — only a VERIFIED answer from the bank
// changes the outcome.
//
// The search is deliberately bounded. References routinely carry
// four or five ambiguous characters (CBE's FT + 16 digits), so the
// full cartesian product explodes; we cap both the positions we
// flip (MAX_AMBIGUOUS_POSITIONS) and the total attempts
// (DEFAULT_MAX_VARIANTS), and try single-character fixes first
// because a one-character OCR slip is far more likely than two.
// ============================================================

import { ERROR_CODES } from '../../common/constants/error-codes';
import type { BankAdapter, VerifyInput, VerifyResult, VerifyResultFailure } from '../adapters/adapter.interface';

/** Look-alike pairs, both directions. */
const CONFUSABLE_PAIRS: ReadonlyArray<readonly [string, string]> = [
  ['0', 'O'],
  ['1', 'I'],
  ['5', 'S'],
  ['2', 'Z'],
];

/** Banks whose references mix letters and digits enough to be worth retrying. */
export const VARIANT_MATCH_BANKS: ReadonlySet<string> = new Set(['CBE', 'TELEBIRR']);

/** Total variants tried per reference (bank requests are not free). */
export const DEFAULT_MAX_REFERENCE_VARIANTS = 8;

/** At most this many characters are flipped; the rest stay as read. */
export const MAX_AMBIGUOUS_POSITIONS = 6;

export interface ReferencePosition {
  index: number;
  original: string;
  replacement: string;
}

function alternativeFor(char: string): string | null {
  for (const [left, right] of CONFUSABLE_PAIRS) {
    if (char === left) return right;
    if (char === right) return left;
  }
  return null;
}

/** Ambiguous characters in the reference, left to right, capped. */
export function referenceVariantPositions(reference: string): ReferencePosition[] {
  const positions: ReferencePosition[] = [];
  const chars = String(reference ?? '').toUpperCase();

  for (let index = 0; index < chars.length; index += 1) {
    const replacement = alternativeFor(chars[index]);
    if (replacement) positions.push({ index, original: chars[index], replacement });
    if (positions.length >= MAX_AMBIGUOUS_POSITIONS) break;
  }

  return positions;
}

/**
 * Alternative spellings of a reference, most likely first:
 * single-character fixes, then two-character fixes, and so on.
 * The original reference is never returned.
 */
export function buildReferenceVariants(
  reference: string,
  options: { maxVariants?: number } = {},
): string[] {
  const max = Math.max(0, options.maxVariants ?? DEFAULT_MAX_REFERENCE_VARIANTS);
  const normalized = String(reference ?? '').toUpperCase();
  if (max === 0 || normalized.length < 2) return [];

  const positions = referenceVariantPositions(normalized);
  if (positions.length === 0) return [];

  const combinations: Array<{ value: string; swaps: number }> = [];
  const seen = new Set([normalized]);
  const total = 1 << positions.length;

  for (let mask = 1; mask < total; mask += 1) {
    const chars = normalized.split('');
    let swaps = 0;
    for (let bit = 0; bit < positions.length; bit += 1) {
      if ((mask & (1 << bit)) === 0) continue;
      chars[positions[bit].index] = positions[bit].replacement;
      swaps += 1;
    }
    const value = chars.join('');
    if (seen.has(value)) continue;
    seen.add(value);
    combinations.push({ value, swaps });
  }

  // Sort is stable: equal swap counts keep left-to-right order.
  combinations.sort((left, right) => left.swaps - right.swaps);
  return combinations.slice(0, max).map((combination) => combination.value);
}

/** A FAKE that variant matching may revisit: a definitive "not found". */
export function isVariantMatchEligible(bankCode: string, result: VerifyResult): boolean {
  return (
    VARIANT_MATCH_BANKS.has(String(bankCode)) &&
    result.status === 'FAKE' &&
    result.errorCode === ERROR_CODES.BANK_REFERENCE_NOT_FOUND
  );
}

export interface VariantRecovery {
  /** The winner when a variant verified, else the original result. */
  result: VerifyResult;
  /** The spelling the bank confirmed, or null when none did. */
  matchedVariant: string | null;
  triedVariants: string[];
  /** Error codes seen while trying variants (transient bank problems). */
  variantErrors: string[];
}

/**
 * Re-ask the bank with confusable-character variants of a reference
 * that came back "not found". Stops at the first VERIFIED answer.
 *
 * A variant ERROR (timeout, 5xx) never overrides the original FAKE:
 * the bank already gave a definitive answer for the reference as
 * read, and an inconclusive second question does not erase it.
 */
export async function recoverWithReferenceVariants(input: {
  adapter: BankAdapter;
  /** The input the original call used. */
  input: VerifyInput;
  /** Result of the original call. */
  result: VerifyResult;
  maxVariants?: number;
}): Promise<VariantRecovery> {
  const { adapter, input: verifyInput, result } = input;

  if (!isVariantMatchEligible(adapter.bankCode, result)) {
    return { result, matchedVariant: null, triedVariants: [], variantErrors: [] };
  }

  const variants = buildReferenceVariants(verifyInput.referenceNormalized, {
    maxVariants: input.maxVariants,
  });
  const triedVariants: string[] = [];
  const variantErrors: string[] = [];

  for (const variant of variants) {
    triedVariants.push(variant);

    const attempt = await adapter.verify({
      ...verifyInput,
      reference: variant,
      referenceNormalized: variant,
    });

    if (attempt.status === 'VERIFIED') {
      return {
        result: {
          ...attempt,
          metadata: {
            ...attempt.metadata,
            referenceVariant: {
              matched: variant,
              original: verifyInput.referenceNormalized,
              attempts: triedVariants.length,
            },
          },
        },
        matchedVariant: variant,
        triedVariants,
        variantErrors,
      };
    }

    if (attempt.status === 'ERROR') variantErrors.push(attempt.errorCode);
  }

  const original = result as VerifyResultFailure;
  return {
    result: {
      ...original,
      metadata: {
        ...(original.metadata ?? {}),
        referenceVariants: {
          matched: false,
          tried: triedVariants.length,
          errors: variantErrors.length,
        },
      },
    },
    matchedVariant: null,
    triedVariants,
    variantErrors,
  };
}
