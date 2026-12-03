-- Add bulkId to verifications for bulk job tracking
ALTER TABLE "verifications" ADD COLUMN "bulk_id" VARCHAR(64);
CREATE INDEX "verifications_bulkId_idx" ON "verifications"("bulk_id");
