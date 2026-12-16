// ============================================================
// Yene Verify — Abyssinia Receipt Parser Unit Tests
//
// Realistic sanitized fixtures for the two payload classes the
// adapter must tell apart (receipt vs. the bank's invalid-reference
// marker), plus ambiguous shapes that must never become a verdict.
// No HTTP, no DB.
// ============================================================

import { readFileSync } from 'fs';
import { resolve } from 'path';
import { parseAbyssiniaSlip } from './abyssinia.parser';

const successPayload = () =>
  JSON.parse(readFileSync(resolve(__dirname, '__fixtures__/slip-success.json'), 'utf8')) as unknown;
const invalidPayload = () =>
  JSON.parse(readFileSync(resolve(__dirname, '__fixtures__/slip-invalid.json'), 'utf8')) as unknown;

describe('parseAbyssiniaSlip (unit)', () => {
  it('extracts every field from the success fixture, amount as bigint', () => {
    const parsed = parseAbyssiniaSlip(successPayload());

    expect(parsed.found).toBe(true);
    expect(parsed.notFound).toBe(false);
    expect(parsed.reference).toBe('FT263243JJPW');
    expect(parsed.amountMinor).toBe(20000n); // bigint
    expect(parsed.currency).toBe('ETB');
    expect(parsed.senderName).toBe('ABEBE KEBEDE');
    // The slip names no destination holder; the suffix identifies it.
    expect(parsed.receiverName).toBe('');
    // 20/11/26 18:14 in Africa/Addis_Ababa (UTC+3)
    expect(parsed.paidAt!.toISOString()).toBe('2026-11-20T15:14:00.000Z');
  });

  it('reports the invalid-reference marker as a definitive no-record answer', () => {
    const parsed = parseAbyssiniaSlip(invalidPayload());

    expect(parsed.found).toBe(false);
    expect(parsed.notFound).toBe(true);
    expect(parsed.notFoundReason).toBe('not-found');
    expect(parsed.amountMinor).toBeNull();
  });

  it('recognises the marker for accounts and transactions too', () => {
    for (const marker of [
      'Invalid reference number',
      'Invalid account number',
      'Transaction not found',
      'No record found',
    ]) {
      const parsed = parseAbyssiniaSlip({ body: [{ "Payer's Name": marker }] });
      expect(parsed.notFound).toBe(true);
    }
  });

  it('falls back to the total amount when "Transferred Amount" is absent', () => {
    const parsed = parseAbyssiniaSlip({
      body: [
        {
          'Transaction Reference': 'FT263243JJPW',
          "Payer's Name": 'ABEBE KEBEDE',
          'Total Amount including VAT': '201.20',
          'Transaction Date': '20/11/26 18:14',
        },
      ],
    });

    expect(parsed.found).toBe(true);
    expect(parsed.amountMinor).toBe(20120n);
  });

  it('reads keys with padded whitespace', () => {
    const parsed = parseAbyssiniaSlip({
      body: [
        {
          ' Transaction Reference ': 'FT263243JJPW',
          " Payer's Name ": 'ABEBE KEBEDE',
          'Transferred Amount ': '200.00',
          'Transaction Date ': '20/11/26 18:14',
        },
      ],
    });

    expect(parsed.found).toBe(true);
    expect(parsed.reference).toBe('FT263243JJPW');
    expect(parsed.senderName).toBe('ABEBE KEBEDE');
  });

  it("parses the API's bare-array payload shape as well as the envelope", () => {
    const parsed = parseAbyssiniaSlip([
      {
        'Transaction Reference': 'FT263243JJPW',
        'Transferred Amount': '200.00',
        'Transaction Date': '20/11/26 18:14',
      },
    ]);

    expect(parsed.found).toBe(true);
    expect(parsed.amountMinor).toBe(20000n);
  });

  it('classifies empty and gateway-shaped payloads as ambiguous', () => {
    const payloads: unknown[] = [
      null,
      undefined,
      '',
      '<!DOCTYPE html><html><body><h1>Internal Server Error</h1></body></html>',
      {},
      { header: { status: 'error' }, body: [] },
      { body: [{}] },
      { body: 'not-an-array' },
    ];
    for (const payload of payloads) {
      const parsed = parseAbyssiniaSlip(payload);
      expect(parsed.found).toBe(false);
      expect(parsed.notFound).toBe(false);
    }
  });

  it('treats a resolved-but-fieldless receipt as found with empty fields', () => {
    const parsed = parseAbyssiniaSlip({
      body: [{ 'Transaction Reference': 'FT263243JJPW' }],
    });

    expect(parsed.found).toBe(true);
    expect(parsed.amountMinor).toBeNull();
    expect(parsed.paidAt).toBeNull();
    expect(parsed.senderName).toBe('');
  });
});
