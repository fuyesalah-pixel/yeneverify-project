-- Phase 1: text-first verification contract.
-- Keep this migration limited to the receipt/provenance changes below;
-- unrelated local schema drift is deliberately excluded.

-- CreateEnum
CREATE TYPE "verification_input_kind" AS ENUM ('IMAGE', 'TEXT_ONLY');

-- CreateEnum
CREATE TYPE "ocr_source" AS ENUM ('CLIENT', 'SERVER', 'QR', 'NONE');

-- AlterTable
ALTER TABLE "verifications"
  ADD COLUMN "input_kind" "verification_input_kind" NOT NULL DEFAULT 'IMAGE',
  ADD COLUMN "ocr_source" "ocr_source" NOT NULL DEFAULT 'NONE',
  ALTER COLUMN "receipt_id" DROP NOT NULL;

-- An optional receipt must not block deletion of audit receipts.
ALTER TABLE "verifications" DROP CONSTRAINT "verifications_receipt_id_fkey";

-- AddForeignKey
ALTER TABLE "verifications" ADD CONSTRAINT "verifications_receipt_id_fkey"
  FOREIGN KEY ("receipt_id") REFERENCES "receipts"("id") ON DELETE SET NULL ON UPDATE CASCADE;
