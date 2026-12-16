// ============================================================
// Yene Verify — Confusable-reference recovery unit tests
// ============================================================

import type { BankAdapter, VerifyInput, VerifyResult } from '../adapters/adapter.interface';
import {
  DEFAULT_MAX_REFERENCE_VARIANTS,
  buildReferenceVariants,
  referenceVariantPositions,
  recoverWithReferenceVariants,
} from './reference-variants';

const INPUT: VerifyInput = {
  reference: 'DK73SRTO0P',
  referenceNormalized: 'DK73SRTO0P',
  rawOcrText: 'Transaction Number: DK73SRTO0P',
  merchantId: 'merchant-1',
  requestId: 'req-variant-1',
};

const fake = (): VerifyResult => ({
  status: 'FAKE',
  errorCode: 'BANK_REFERENCE_NOT_FOUND',
  errorMessage: 'The bank confirms this reference does not exist.',
  retryable: false,
  metadata: {},
});

const verified = (reference: string): VerifyResult => ({
  status: 'VERIFIED',
  bankReference: reference,
  amountMinor: 10000n,
  currency: 'ETB',
  senderName: 'Abebe Kebede',
  receiverName: 'Selam Coffee',
  paidAt: new Date('2026-11-19T08:02:50.000Z'),
  metadata: { source: 'test' },
});

function stubAdapter(
  handler: (reference: string) => VerifyResult,
  bankCode: BankAdapter['bankCode'] = 'TELEBIRR',
): BankAdapter & { calls: string[] } {
  const calls: string[] = [];
  return {
    bankCode,
    displayName: 'Stub',
    calls,
    detect: () => true,
    extractReference: () => null,
    async verify(input) {
      calls.push(input.referenceNormalized);
      return handler(input.referenceNormalized);
    },
    async health() {
      return true;
    },
  };
}

describe('referenceVariantPositions', () => {
  it('finds both directions of every ambiguous pair', () => {
    expect(referenceVariantPositions('O0I1S5Z2')).toEqual([
      { index: 0, original: 'O', replacement: '0' },
      // A zero has two plausible readings: the letter O or a J.
      { index: 1, original: '0', replacement: 'O' },
      { index: 1, original: '0', replacement: 'J' },
      { index: 2, original: 'I', replacement: '1' },
      { index: 3, original: '1', replacement: 'I' },
      { index: 4, original: 'S', replacement: '5' },
      { index: 5, original: '5', replacement: 'S' },
    ]);
  });

  it('offers the J reading that fixes a real Abyssinia OCR misread', () => {
    const positions = referenceVariantPositions('FT263243J0PW');
    expect(positions).toContainEqual({ index: 9, original: '0', replacement: 'J' });
    expect(buildReferenceVariants('FT263243J0PW')).toContain('FT263243JJPW');
  });

  it('returns nothing for a reference without confusable characters', () => {
    expect(referenceVariantPositions('FT34')).toEqual([]);
  });
});

describe('buildReferenceVariants', () => {
  it('produces single-character fixes first, then combinations', () => {
    // DK73SRTO0P is ambiguous at S, O and 0 → three single-swap variants,
    // then the two-swap pairs, then the triple.
    expect(buildReferenceVariants('DK73SRTO0P')).toEqual([
      'DK735RTO0P',
      'DK73SRT00P',
      'DK73SRTOOP',
      'DK73SRTOJP',
      'DK735RT00P',
      'DK735RTOOP',
      'DK73SRT0OP',
      'DK735RTOJP',
    ]);
  });

  it('never returns the original reference', () => {
    expect(buildReferenceVariants('ABCDE')).not.toContain('ABCDE');
  });

  it('caps the number of variants', () => {
    const variants = buildReferenceVariants('FT261958BK1W81465291', { maxVariants: 3 });
    expect(variants).toHaveLength(3);
  });

  it('stays within the default budget for a fully ambiguous reference', () => {
    const variants = buildReferenceVariants('FT0000000000111111');
    expect(variants.length).toBeLessThanOrEqual(DEFAULT_MAX_REFERENCE_VARIANTS);
    expect(new Set(variants).size).toBe(variants.length);
  });

  it('returns an empty list for empty or single-character references', () => {
    expect(buildReferenceVariants('')).toEqual([]);
    expect(buildReferenceVariants('O')).toEqual([]);
    expect(buildReferenceVariants('0', { maxVariants: 0 })).toEqual([]);
  });
});

describe('recoverWithReferenceVariants', () => {
  it('returns the bank-verified variant and records it in metadata', async () => {
    const adapter = stubAdapter((reference) =>
      reference === 'DK73SRT00P' ? verified(reference) : fake(),
    );

    const recovery = await recoverWithReferenceVariants({
      adapter,
      input: INPUT,
      result: fake(),
    });

    expect(recovery.matchedVariant).toBe('DK73SRT00P');
    expect(recovery.result.status).toBe('VERIFIED');
    expect(recovery.triedVariants).toEqual(['DK735RTO0P', 'DK73SRT00P']);
    expect(recovery.result.metadata).toMatchObject({
      referenceVariant: {
        matched: 'DK73SRT00P',
        original: 'DK73SRTO0P',
        attempts: 2,
      },
    });
    // The original reference is not re-queried.
    expect(adapter.calls).toEqual(['DK735RTO0P', 'DK73SRT00P']);
  });

  it('keeps the original FAKE when no variant verifies and records the attempt count', async () => {
    const adapter = stubAdapter(() => fake());

    const recovery = await recoverWithReferenceVariants({
      adapter,
      input: INPUT,
      result: fake(),
    });

    expect(recovery.matchedVariant).toBeNull();
    expect(recovery.result.status).toBe('FAKE');
    expect(recovery.triedVariants).toHaveLength(DEFAULT_MAX_REFERENCE_VARIANTS);
    expect(recovery.result.metadata).toMatchObject({
      referenceVariants: {
        matched: false,
        tried: DEFAULT_MAX_REFERENCE_VARIANTS,
        errors: 0,
      },
    });
  });

  it('does not override the FAKE when a variant errors transiently', async () => {
    const adapter = stubAdapter(() => ({
      status: 'ERROR',
      errorCode: 'BANK_ADAPTER_TIMEOUT',
      errorMessage: 'timeout',
      retryable: true,
    }));

    const recovery = await recoverWithReferenceVariants({
      adapter,
      input: INPUT,
      result: fake(),
    });

    expect(recovery.result.status).toBe('FAKE');
    expect(recovery.variantErrors).toHaveLength(recovery.triedVariants.length);
    expect(new Set(recovery.variantErrors)).toEqual(new Set(['BANK_ADAPTER_TIMEOUT']));
  });

  it('never runs for a bank that is not variant-eligible', async () => {
    const adapter = stubAdapter(() => verified('X'), 'AWASH');

    const recovery = await recoverWithReferenceVariants({
      adapter,
      input: { ...INPUT, reference: '1234567890', referenceNormalized: '1234567890' },
      result: fake(),
    });

    expect(adapter.calls).toEqual([]);
    expect(recovery.matchedVariant).toBeNull();
  });

  it('never runs for a VERIFIED or non-not-found failure', async () => {
    const adapter = stubAdapter(() => fake());

    expect(
      (await recoverWithReferenceVariants({ adapter, input: INPUT, result: verified('A') }))
        .triedVariants,
    ).toEqual([]);
    expect(
      (
        await recoverWithReferenceVariants({
          adapter,
          input: INPUT,
          result: { ...fake(), errorCode: 'BANK_SUPPLEMENTARY_INVALID' } as VerifyResult,
        })
      ).triedVariants,
    ).toEqual([]);
    expect(adapter.calls).toEqual([]);
  });

  it('recovers a J/0 OCR misread for an Abyssinia reference', async () => {
    const adapter = stubAdapter(
      (reference) => (reference === 'FT263243JJPW' ? verified(reference) : fake()),
      'ABYSSINIA',
    );

    const recovery = await recoverWithReferenceVariants({
      adapter,
      input: { ...INPUT, reference: 'FT263243J0PW', referenceNormalized: 'FT263243J0PW' },
      result: fake(),
    });

    expect(recovery.matchedVariant).toBe('FT263243JJPW');
    expect(recovery.result.status).toBe('VERIFIED');
  });

  it('honours an explicit attempt budget', async () => {
    const adapter = stubAdapter(() => fake());

    const recovery = await recoverWithReferenceVariants({
      adapter,
      input: INPUT,
      result: fake(),
      maxVariants: 1,
    });

    expect(recovery.triedVariants).toEqual(['DK735RTO0P']);
    expect(adapter.calls).toHaveLength(1);
  });
});
