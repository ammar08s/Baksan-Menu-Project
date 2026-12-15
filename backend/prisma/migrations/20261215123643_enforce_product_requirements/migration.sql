/*
  Warnings:

  - Made the column `description` on table `Product` required. This step will fail if there are existing NULL values in that column.
  - Made the column `imageKey` on table `Product` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "Product" ALTER COLUMN "description" SET NOT NULL,
ALTER COLUMN "imageKey" SET NOT NULL;

-- AlterTable
ALTER TABLE "User" ALTER COLUMN "mustChangePassword" DROP DEFAULT;
