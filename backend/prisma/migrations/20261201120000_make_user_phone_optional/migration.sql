-- Make phone optional for Google-first onboarding (skip phone pairing).
ALTER TABLE "users" ALTER COLUMN "phone" DROP NOT NULL;
