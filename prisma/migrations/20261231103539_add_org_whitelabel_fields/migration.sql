-- AlterTable
ALTER TABLE "PartnerOrganization" ADD COLUMN     "accentColor" TEXT NOT NULL DEFAULT '#C9A84C',
ADD COLUMN     "allowedSkuIds" TEXT,
ADD COLUMN     "brandName" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "primaryColor" TEXT NOT NULL DEFAULT '#0A2647',
ADD COLUMN     "supportPhone" TEXT,
ADD COLUMN     "welcomeMessage" TEXT;
