-- AlterTable
ALTER TABLE "OwnerProfile"
ADD COLUMN IF NOT EXISTS "appointedAt" TIMESTAMP(3),
ADD COLUMN IF NOT EXISTS "pastExperienceMonths" INTEGER;