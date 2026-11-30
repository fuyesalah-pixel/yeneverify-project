import { VerifyTextDtoSchema } from './verify-text.dto';

describe('VerifyTextDtoSchema', () => {
  const valid = {
    clientOcrText: 'CBE transfer FT26195DBK5W81465291 1200.00',
    clientOcrConfidence: 0.9,
  };

  it('accepts a minimal text-first payload and defaults source to TRANSACTION', () => {
    const parsed = VerifyTextDtoSchema.parse(valid);
    expect(parsed.source).toBe('TRANSACTION');
    expect(parsed.clientOcrText).toBe(valid.clientOcrText);
  });

  it('requires client OCR text and confidence', () => {
    expect(VerifyTextDtoSchema.safeParse({ clientOcrText: 'text' }).success).toBe(false);
    expect(VerifyTextDtoSchema.safeParse({ clientOcrConfidence: 0.8 }).success).toBe(false);
  });

  it('rejects a QR hint without its type', () => {
    const parsed = VerifyTextDtoSchema.safeParse({ ...valid, qrContent: 'CBE FT123' });
    expect(parsed.success).toBe(false);
  });
});
