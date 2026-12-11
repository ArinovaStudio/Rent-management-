-- AlterTable
ALTER TABLE "PropertyManager"
ADD COLUMN IF NOT EXISTS "isPrimary" BOOLEAN NOT NULL DEFAULT false;
