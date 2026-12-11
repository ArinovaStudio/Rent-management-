CREATE TABLE "ContactMessage" (
    "id" TEXT NOT NULL,
    "ticket" TEXT NOT NULL,
    "topic" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "details" JSONB,
    "message" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "readAt" TIMESTAMP(3),
    "respondedAt" TIMESTAMP(3),
    "response" JSONB,
    CONSTRAINT "ContactMessage_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "ContactMessage_ticket_key" ON "ContactMessage"("ticket");
CREATE INDEX "ContactMessage_topic_createdAt_idx" ON "ContactMessage"("topic", "createdAt");
