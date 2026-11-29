-- Add owner and staff experience fields, plus the room availability flag.
ALTER TABLE "OwnerProfile"
ADD COLUMN "appointedAt" TIMESTAMP(3),
ADD COLUMN "pastExperienceMonths" INTEGER;

ALTER TABLE "Room"
ADD COLUMN "closedToNew" BOOLEAN NOT NULL DEFAULT false;
