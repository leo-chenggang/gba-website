-- AlterTable
ALTER TABLE "PartnerDeviceSession" ADD COLUMN     "challengeNonce" TEXT,
ADD COLUMN     "challengeNonceExpiresAt" TIMESTAMP(3);
