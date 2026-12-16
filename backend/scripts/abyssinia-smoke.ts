// ============================================================
// Yene Verify — Abyssinia Live Smoke Test (manual)
//
// OCRs a real receipt image with the local Tesseract engine, routes
// it through the REAL AbyssiniaAdapter, and calls the REAL slip API:
//
//   npx ts-node scripts/abyssinia-smoke.ts <image> <last-5-digits>
//
// ABYSSINIA_PROXY_URL, when set, is used exactly like in production.
//
// Output discipline: prints the outcome, the reference, amount, date
// and field NAMES — never the raw OCR text or the payer's full name.
// Not part of CI.
// ============================================================

import { readFileSync } from 'fs';
import { HttpService } from '@nestjs/axios';
import { TesseractProvider } from '../src/ocr/providers/tesseract.provider';
import { AbyssiniaAdapter } from '../src/verification/adapters/abyssinia/abyssinia.adapter';
import { normalizeReference } from '../src/verification/regex/reference-patterns';
import { recoverWithReferenceVariants } from '../src/verification/verifications/reference-variants';

async function main(): Promise<void> {
  const [imagePath, suffix] = process.argv.slice(2);
  if (!imagePath || !suffix) {
    throw new Error('usage: ts-node scripts/abyssinia-smoke.ts <image> <last-5-digits>');
  }

  const bytes = readFileSync(imagePath);
  const ocr = new TesseractProvider();
  try {
    const startedOcr = Date.now();
    const recognized = await ocr.recognize(bytes, 'image/jpeg');
    console.log(
      `OCR: ${recognized.text.length} chars, confidence=${recognized.confidence.toFixed(2)}, ` +
        `${Date.now() - startedOcr}ms`,
    );

    const adapter = new AbyssiniaAdapter(new HttpService(), {
      bankAdapters: {
        timeoutMs: 20_000,
        retries: 1,
        headlessPoolSize: 1,
        userAgent: 'YeneVerify/1.0 (+https://yeneverify.com/bot)',
        mock: false,
      },
      abyssinia: { endpoints: [], proxyUrl: process.env.ABYSSINIA_PROXY_URL ?? '' },
    } as never);

    const detected = adapter.detect(recognized.text);
    const reference = adapter.extractReference(recognized.text);
    console.log(`detect: ${detected ? 'ABYSSINIA' : 'none'}`);
    console.log(`reference: ${reference ?? 'not found'}`);

    if (!reference) {
      process.exitCode = 1;
      return;
    }

    const normalized = normalizeReference(reference);
    const verifyInput = {
      reference,
      referenceNormalized: normalized,
      supplementary: { accountSuffix: suffix },
      rawOcrText: recognized.text,
      merchantId: 'smoke-merchant',
      requestId: 'abyssinia-smoke',
    };
    const startedVerify = Date.now();
    let result = await adapter.verify(verifyInput);
    console.log(`verify: ${result.status} in ${Date.now() - startedVerify}ms`);

    // Same confusable-character recovery the real pipeline runs.
    if (result.status === 'FAKE') {
      const recovery = await recoverWithReferenceVariants({
        adapter,
        input: verifyInput,
        result,
      });
      result = recovery.result;
      console.log(
        `variant recovery: ${recovery.matchedVariant ? 'matched' : 'no match'} ` +
          `(${recovery.triedVariants.length} tried)`,
      );
    }

    if (result.status === 'VERIFIED') {
      const sender = result.senderName;
      const maskedSender = sender
        ? `${sender.slice(0, 1)}${'*'.repeat(Math.max(0, sender.length - 1))}`
        : '(none)';
      console.log(`  bankReference: ${result.bankReference}`);
      console.log(`  amountMinor: ${result.amountMinor.toString()} (ETB ${Number(result.amountMinor) / 100})`);
      console.log(`  paidAt: ${result.paidAt.toISOString()}`);
      console.log(`  sender: ${maskedSender}`);
      console.log(`  receiver: ${result.receiverName || '(not printed on slip)'}`);
      console.log(`  source: ${String(result.metadata.source)}`);
    } else {
      console.log(`  errorCode: ${result.errorCode}`);
      console.log(`  retryable: ${result.retryable}`);
      if (result.metadata) {
        console.log(`  metadata: ${JSON.stringify(result.metadata)}`);
      }
      process.exitCode = 1;
    }
  } finally {
    await ocr.onModuleDestroy();
  }
}

main().catch((error: unknown) => {
  console.error(`✖ ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
