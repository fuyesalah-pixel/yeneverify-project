-- v1.9.x — contact_messages table for the public contact form.
--
-- The public /contact page used to hand the message to the visitor's mail app
-- (mailto:), so nothing was stored and nothing could be triaged. Every enquiry
-- now lands here and is managed from the admin console.
--
-- status: NEW (unread) | READ | ARCHIVED
-- Rate limited at the application layer (5 per IP per hour).

CREATE TABLE "contact_messages" (
  "id" UUID PRIMARY KEY,
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "business" TEXT,
  "message" TEXT NOT NULL,
  "source" TEXT,
  "ip" INET,
  "status" TEXT NOT NULL DEFAULT 'NEW',
  "read_at" TIMESTAMPTZ(6),
  "archived_at" TIMESTAMPTZ(6),
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT now()
);

CREATE INDEX "contact_messages_email_idx" ON "contact_messages"("email");
CREATE INDEX "contact_messages_created_at_idx" ON "contact_messages"("created_at" DESC);
CREATE INDEX "contact_messages_status_created_at_idx" ON "contact_messages"("status", "created_at" DESC);
