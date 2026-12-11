-- CreateTable
CREATE TABLE "VisitRequest" (
    "id" TEXT NOT NULL,
    "ticket" TEXT NOT NULL,
    "propertyId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "unit" TEXT,
    "viewingType" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "message" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "readAt" TIMESTAMP(3),
    "respondedAt" TIMESTAMP(3),
    "response" JSONB,

    CONSTRAINT "VisitRequest_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "VisitRequest_ticket_key" ON "VisitRequest"("ticket");

-- CreateIndex
CREATE INDEX "VisitRequest_propertyId_createdAt_idx" ON "VisitRequest"("propertyId", "createdAt");

-- AddForeignKey
ALTER TABLE "VisitRequest" ADD CONSTRAINT "VisitRequest_propertyId_fkey" FOREIGN KEY ("propertyId") REFERENCES "Property"("id") ON DELETE CASCADE ON UPDATE CASCADE;
