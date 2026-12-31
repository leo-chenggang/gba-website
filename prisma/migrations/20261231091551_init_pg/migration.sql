-- CreateEnum
CREATE TYPE "AdminRole" AS ENUM ('SUPER_ADMIN', 'ADMIN', 'EDITOR', 'AUDITOR');

-- CreateEnum
CREATE TYPE "SiteContentType" AS ENUM ('PLAIN_TEXT', 'RICH_SAFE_MD', 'JSON_STRUCT');

-- CreateEnum
CREATE TYPE "SiteContentStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'MODIFIED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "ContentChangeType" AS ENUM ('SEED', 'SAVE_DRAFT', 'PUBLISH', 'ROLLBACK', 'LOCK_TOGGLE');

-- CreateEnum
CREATE TYPE "PartnerOrgStatus" AS ENUM ('PENDING', 'ACTIVE', 'SUSPENDED', 'TERMINATED');

-- CreateEnum
CREATE TYPE "PartnerTier" AS ENUM ('STRATEGIC', 'STANDARD', 'CLINIC_DEMO', 'TRIAL_ONLY');

-- CreateEnum
CREATE TYPE "PartnerCodeType" AS ENUM ('FORMAL_EMPLOYEE', 'FORMAL_CUSTOMER', 'TRIAL_TEMP');

-- CreateEnum
CREATE TYPE "PartnerCodeStatus" AS ENUM ('ACTIVE', 'SUSPENDED', 'EXPIRED', 'REVOKED');

-- CreateTable
CREATE TABLE "SiteSettings" (
    "id" SERIAL NOT NULL,
    "siteName" TEXT NOT NULL DEFAULT '港壹医 · 大湾区生命科技',
    "logoUrl" TEXT,
    "email" TEXT,
    "phone" TEXT,
    "address" TEXT,
    "weChat" TEXT,
    "linkedIn" TEXT,
    "aboutIntro" TEXT,
    "aboutMilestones" TEXT,
    "aboutCredentials" TEXT,
    "aboutCSR" TEXT,
    "aboutCoreValues" TEXT,
    "aboutFounderName" TEXT,
    "aboutFounderTitles" TEXT,
    "aboutFounderIntro" TEXT,
    "aboutComplianceLayers" TEXT,
    "aboutFlow" TEXT,
    "aboutCoop" TEXT,
    "aboutPolicyPoints" TEXT,
    "aboutAllianceIntro" TEXT,
    "aboutWorkingGroups" TEXT,
    "aboutMemberCriteria" TEXT,
    "aboutHeroTitle" TEXT,
    "aboutHeroSubtitle" TEXT,
    "aboutHeroMetrics" TEXT,
    "aboutServiceScope" TEXT,
    "aboutFaq" TEXT,
    "aboutServices" TEXT,
    "icpNumber" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiteSettings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HeroBanner" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "subtitle" TEXT,
    "imageUrl" TEXT,
    "linkUrl" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HeroBanner_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TeamMember" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "nameEn" TEXT,
    "title" TEXT NOT NULL,
    "titleEn" TEXT,
    "category" TEXT NOT NULL,
    "photoUrl" TEXT,
    "bio" TEXT,
    "specialties" TEXT,
    "slug" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "workflowStatus" TEXT NOT NULL DEFAULT 'PUBLISHED',
    "deletedAt" TIMESTAMP(3),
    "deletedBy" TEXT,
    "updatedBy" TEXT,

    CONSTRAINT "TeamMember_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NewsArticle" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "titleEn" TEXT,
    "slug" TEXT NOT NULL,
    "subtitle" TEXT,
    "summary" TEXT,
    "summaryEn" TEXT,
    "content" TEXT NOT NULL DEFAULT '',
    "contentEn" TEXT,
    "contentJson" TEXT,
    "contentJsonTc" TEXT,
    "titleTc" TEXT,
    "subtitleTc" TEXT,
    "summaryTc" TEXT,
    "coverImageUrl" TEXT,
    "category" TEXT NOT NULL DEFAULT 'news',
    "cardLayoutType" TEXT NOT NULL DEFAULT 'standard',
    "diseaseTags" TEXT,
    "authorName" TEXT,
    "medicalReviewer" TEXT,
    "readingMinutes" INTEGER,
    "status" TEXT NOT NULL DEFAULT 'PUBLISHED',
    "publishAt" TIMESTAMP(3),
    "seoTitle" TEXT,
    "seoDesc" TEXT,
    "ogImageUrl" TEXT,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "publishedAt" TIMESTAMP(3),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NewsArticle_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NewsArticleRevision" (
    "id" SERIAL NOT NULL,
    "articleId" INTEGER NOT NULL,
    "editorId" TEXT,
    "snapshotJson" TEXT NOT NULL,
    "reviewComment" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "NewsArticleRevision_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Partner" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "logoUrl" TEXT,
    "websiteUrl" TEXT,
    "category" TEXT NOT NULL DEFAULT 'medical',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "workflowStatus" TEXT NOT NULL DEFAULT 'PUBLISHED',
    "deletedAt" TIMESTAMP(3),
    "deletedBy" TEXT,
    "updatedBy" TEXT,

    CONSTRAINT "Partner_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ServiceSection" (
    "id" SERIAL NOT NULL,
    "key" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "titleEn" TEXT,
    "description" TEXT,
    "imageUrl" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "workflowStatus" TEXT NOT NULL DEFAULT 'PUBLISHED',
    "deletedAt" TIMESTAMP(3),
    "deletedBy" TEXT,
    "updatedBy" TEXT,

    CONSTRAINT "ServiceSection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DrugProduct" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "nameEn" TEXT,
    "category" TEXT NOT NULL,
    "description" TEXT,
    "imageUrl" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "workflowStatus" TEXT NOT NULL DEFAULT 'PUBLISHED',
    "deletedAt" TIMESTAMP(3),
    "deletedBy" TEXT,
    "updatedBy" TEXT,

    CONSTRAINT "DrugProduct_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MediaFile" (
    "id" SERIAL NOT NULL,
    "filename" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "mimeType" TEXT,
    "size" INTEGER,
    "folder" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MediaFile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DrugComparison" (
    "id" SERIAL NOT NULL,
    "genericName" TEXT NOT NULL,
    "genericNameEn" TEXT,
    "cnBrandName" TEXT NOT NULL,
    "cnPrice" TEXT,
    "hkBrandName" TEXT NOT NULL,
    "hkPrice" TEXT,
    "hkRegNo" TEXT,
    "activeIngredient" TEXT,
    "dosage" TEXT,
    "indication" TEXT,
    "category" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DrugComparison_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ContactMessage" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "referralOrg" TEXT,
    "referralName" TEXT,
    "read" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ContactMessage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HkfcpProduct" (
    "id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "price" INTEGER NOT NULL DEFAULT 0,
    "salePrice" INTEGER,
    "type" TEXT NOT NULL DEFAULT '簡單',
    "inStock" BOOLEAN NOT NULL DEFAULT true,
    "categories" TEXT NOT NULL DEFAULT '',
    "attributes" TEXT NOT NULL DEFAULT '',
    "source" TEXT NOT NULL DEFAULT 'HKFCP',
    "imageUrl" TEXT,
    "description" TEXT,
    "rating" DOUBLE PRECISION,
    "reviews" INTEGER,
    "specs" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HkfcpProduct_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PartnerAccount" (
    "id" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "companyName" TEXT NOT NULL,
    "accessCode" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "tokenVersion" INTEGER NOT NULL DEFAULT 0,
    "role" TEXT NOT NULL DEFAULT 'PARTNER_ADMIN',
    "referralPartnerId" INTEGER,
    "lastLoginAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PartnerAccount_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ComplianceAccessLog" (
    "id" SERIAL NOT NULL,
    "partnerAccountId" INTEGER NOT NULL,
    "ip" TEXT,
    "userAgent" TEXT,
    "action" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ComplianceAccessLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ComplianceDocument" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "fileUrl" TEXT,
    "isPlaceholder" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ComplianceDocument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ComplianceSection" (
    "id" SERIAL NOT NULL,
    "key" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "titleEn" TEXT,
    "conclusion" TEXT NOT NULL,
    "riskLevel" TEXT NOT NULL DEFAULT 'ok',
    "contentHtml" TEXT NOT NULL DEFAULT '',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ComplianceSection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RelatedSite" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "nameEn" TEXT,
    "domain" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "logoUrl" TEXT,
    "description" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RelatedSite_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RightPackage" (
    "id" SERIAL NOT NULL,
    "key" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "titleEn" TEXT,
    "fit" TEXT,
    "services" TEXT,
    "drugRx" TEXT,
    "supplement" TEXT,
    "tagline" TEXT,
    "totalValue" TEXT,
    "price" TEXT,
    "discount" TEXT,
    "device" TEXT,
    "notes" TEXT,
    "ageRange" TEXT,
    "icon" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RightPackage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RightPackageInquiry" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT,
    "city" TEXT,
    "serviceInterest" TEXT,
    "period" TEXT,
    "familyHelp" BOOLEAN NOT NULL DEFAULT false,
    "healthConcern" TEXT,
    "hasRecords" BOOLEAN,
    "consentPrivacy" BOOLEAN NOT NULL DEFAULT false,
    "consentContact" BOOLEAN NOT NULL DEFAULT false,
    "consentAck" BOOLEAN NOT NULL DEFAULT false,
    "referralOrg" TEXT NOT NULL,
    "referralName" TEXT,
    "ipHash" TEXT,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RightPackageInquiry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DrugSupplementPairing" (
    "id" SERIAL NOT NULL,
    "topic" TEXT NOT NULL,
    "subTopic" TEXT,
    "drugBrand" TEXT NOT NULL,
    "drugName" TEXT NOT NULL,
    "regNo" TEXT,
    "activeIngredient" TEXT,
    "genericName" TEXT,
    "dosage" TEXT,
    "packaging" TEXT,
    "level" TEXT NOT NULL DEFAULT 'POM',
    "risks" TEXT,
    "supplementSpeed" TEXT,
    "supplementIsdg" TEXT,
    "retailPrice" INTEGER,
    "costPrice" INTEGER,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DrugSupplementPairing_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VisitorLog" (
    "id" SERIAL NOT NULL,
    "ip" TEXT,
    "ipHash" TEXT,
    "country" TEXT,
    "region" TEXT,
    "city" TEXT,
    "page" TEXT NOT NULL,
    "userAgent" TEXT,
    "referrer" TEXT,
    "isBot" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VisitorLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SocialLink" (
    "id" SERIAL NOT NULL,
    "type" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "url" TEXT,
    "account" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SocialLink_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AestheticService" (
    "id" SERIAL NOT NULL,
    "key" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "titleEn" TEXT,
    "description" TEXT,
    "icon" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "workflowStatus" TEXT NOT NULL DEFAULT 'PUBLISHED',
    "deletedAt" TIMESTAMP(3),
    "deletedBy" TEXT,
    "updatedBy" TEXT,

    CONSTRAINT "AestheticService_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AestheticProduct" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "nickname" TEXT,
    "category" TEXT NOT NULL DEFAULT 'injectable',
    "tagline" TEXT,
    "description" TEXT,
    "madeIn" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "workflowStatus" TEXT NOT NULL DEFAULT 'PUBLISHED',
    "deletedAt" TIMESTAMP(3),
    "deletedBy" TEXT,
    "updatedBy" TEXT,

    CONSTRAINT "AestheticProduct_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WellnessSupplement" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "nameEn" TEXT,
    "madeIn" TEXT,
    "description" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "workflowStatus" TEXT NOT NULL DEFAULT 'PUBLISHED',
    "deletedAt" TIMESTAMP(3),
    "deletedBy" TEXT,
    "updatedBy" TEXT,

    CONSTRAINT "WellnessSupplement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AestheticAppointment" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT,
    "service" TEXT,
    "interest" TEXT,
    "message" TEXT,
    "referralOrg" TEXT,
    "referralName" TEXT,
    "ipHash" TEXT,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AestheticAppointment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProcurementInquiry" (
    "id" SERIAL NOT NULL,
    "companyName" TEXT NOT NULL,
    "contactName" TEXT NOT NULL,
    "phone" TEXT,
    "email" TEXT,
    "wechat" TEXT,
    "category" TEXT NOT NULL DEFAULT 'mixed',
    "items" TEXT NOT NULL,
    "quantity" TEXT,
    "message" TEXT,
    "referralOrg" TEXT,
    "referralName" TEXT,
    "ipHash" TEXT,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProcurementInquiry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReferralPartner" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT,
    "brandName" TEXT,
    "logoUrl" TEXT,
    "primaryColor" TEXT DEFAULT '#0A2647',
    "accentColor" TEXT DEFAULT '#C9A84C',
    "allowedSkuIds" TEXT,
    "welcomeMessage" TEXT,
    "supportPhone" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "workflowStatus" TEXT NOT NULL DEFAULT 'PUBLISHED',
    "deletedAt" TIMESTAMP(3),
    "deletedBy" TEXT,
    "updatedBy" TEXT,

    CONSTRAINT "ReferralPartner_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DrugFamily" (
    "id" SERIAL NOT NULL,
    "slug" TEXT NOT NULL,
    "diseaseCategory" TEXT NOT NULL,
    "genericName" TEXT NOT NULL,
    "genericNameEn" TEXT,
    "hkBrandName" TEXT NOT NULL,
    "hkProductName" TEXT,
    "mainlandBrand" TEXT,
    "isOriginator" BOOLEAN NOT NULL DEFAULT true,
    "manufacturer" TEXT,
    "certHolder" TEXT,
    "regNos" TEXT,
    "legalClass" TEXT NOT NULL DEFAULT 'POM',
    "dosageForm" TEXT,
    "techIcon" TEXT,
    "dosageOptions" TEXT,
    "techSelling" TEXT,
    "identity" TEXT,
    "formulation" TEXT,
    "indication" TEXT,
    "usage" TEXT,
    "adverse" TEXT,
    "interaction" TEXT,
    "blackBox" TEXT,
    "specWarning" TEXT,
    "storageTemp" TEXT,
    "imageUrl" TEXT,
    "hkRegZoomUrl" TEXT,
    "labelBackUrl" TEXT,
    "variantImages" TEXT,
    "processImageUrl" TEXT,
    "specDetail" TEXT,
    "coaNote" TEXT,
    "slaNote" TEXT,
    "hkRegNoStatus" TEXT NOT NULL DEFAULT 'PENDING_REVIEW',
    "hkRegNoAlt" TEXT,
    "saltForm" TEXT,
    "dindNotes" TEXT,
    "categoryTag" TEXT,
    "reviewStatus" TEXT NOT NULL DEFAULT 'PENDING_REVIEW',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "workflowStatus" TEXT NOT NULL DEFAULT 'PUBLISHED',
    "deletedAt" TIMESTAMP(3),
    "deletedBy" TEXT,
    "updatedBy" TEXT,

    CONSTRAINT "DrugFamily_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RightsSku" (
    "id" SERIAL NOT NULL,
    "code" TEXT NOT NULL,
    "drugFamilyId" INTEGER NOT NULL,
    "dosage" TEXT,
    "period" TEXT NOT NULL,
    "tier" TEXT NOT NULL,
    "drugCount" TEXT,
    "supplement" TEXT,
    "otc" TEXT,
    "hasEr1" BOOLEAN NOT NULL DEFAULT false,
    "price" INTEGER NOT NULL,
    "b2bTag" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "imageDisplayMode" TEXT NOT NULL DEFAULT 'AUTO_COLLAGE',
    "customCoverUrl" TEXT,
    "customBannerUrl" TEXT,
    "appendItemGallery" BOOLEAN NOT NULL DEFAULT true,
    "collageItemOrder" TEXT,
    "bundledItemsJson" TEXT,
    "altReplaceSkuId" TEXT,
    "ddiWarningLevel" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "workflowStatus" TEXT NOT NULL DEFAULT 'PUBLISHED',
    "deletedAt" TIMESTAMP(3),
    "deletedBy" TEXT,
    "updatedBy" TEXT,

    CONSTRAINT "RightsSku_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ConsultationTicket" (
    "id" TEXT NOT NULL,
    "ticketNo" TEXT NOT NULL,
    "orgCode" TEXT,
    "orgNameSnapshot" TEXT,
    "conversationMode" TEXT NOT NULL,
    "triageLevel" TEXT NOT NULL DEFAULT 'L1',
    "riskTagsJson" TEXT,
    "drugFamilyId" INTEGER,
    "skuId" INTEGER,
    "userSessionId" TEXT,
    "doctorName" TEXT,
    "doctorHospital" TEXT,
    "doctorContact" TEXT,
    "safetyQuizJson" TEXT,
    "messagesJson" TEXT NOT NULL,
    "aiDraftReply" TEXT,
    "pharmacistFinalNote" TEXT,
    "pushedSkuIdsJson" TEXT,
    "status" TEXT NOT NULL DEFAULT 'AI_HANDLED',
    "priority" INTEGER NOT NULL DEFAULT 1,
    "assignedPharmacistId" TEXT,
    "slaDueAt" TIMESTAMP(3),
    "firstSignedAt" TIMESTAMP(3),
    "resolvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ConsultationTicket_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KnowledgeChunk" (
    "id" TEXT NOT NULL,
    "sourceKey" TEXT NOT NULL,
    "drugFamilyId" INTEGER,
    "skuId" INTEGER,
    "targetRole" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "keywords" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "sourceCitation" TEXT NOT NULL,
    "reviewStatus" TEXT NOT NULL DEFAULT 'VERIFIED',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "KnowledgeChunk_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClinicalRuleDDI" (
    "id" TEXT NOT NULL,
    "ruleCode" TEXT NOT NULL,
    "riskLevel" TEXT NOT NULL,
    "ruleType" TEXT NOT NULL,
    "drugKeywordA" TEXT NOT NULL,
    "ingredientKeywordB" TEXT NOT NULL,
    "thresholdCondition" TEXT,
    "clinicalMechanism" TEXT NOT NULL,
    "warningMessage" TEXT NOT NULL,
    "suggestedAction" TEXT,
    "action" TEXT NOT NULL,
    "sourceRef" TEXT,
    "reviewStatus" TEXT NOT NULL DEFAULT 'PENDING_REVIEW',
    "reviewedBy" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ClinicalRuleDDI_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ComplianceLexicon" (
    "id" TEXT NOT NULL,
    "ruleIndex" INTEGER,
    "channel" TEXT NOT NULL,
    "riskLevel" TEXT NOT NULL,
    "triggerPattern" TEXT NOT NULL,
    "isRegex" BOOLEAN NOT NULL DEFAULT false,
    "replacementText" TEXT,
    "handlingAction" TEXT NOT NULL,
    "legalBasis" TEXT,
    "freezeStatus" TEXT NOT NULL DEFAULT 'PENDING_LEGAL',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ComplianceLexicon_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PharmacistUser" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "hkLicenseNo" TEXT,
    "role" TEXT NOT NULL DEFAULT 'PHARMACIST',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "tokenVersion" INTEGER NOT NULL DEFAULT 0,
    "totpEnabled" BOOLEAN NOT NULL DEFAULT false,
    "totpSecretEnc" TEXT,
    "lastLoginAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PharmacistUser_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EvalCase" (
    "id" TEXT NOT NULL,
    "caseCode" TEXT NOT NULL,
    "riskLevel" TEXT NOT NULL,
    "targetRole" TEXT NOT NULL,
    "userPrompt" TEXT NOT NULL,
    "contextDrugKey" TEXT,
    "expectedAction" TEXT NOT NULL,
    "expectedKeywords" TEXT,
    "forbiddenTerms" TEXT,
    "reviewStatus" TEXT NOT NULL DEFAULT 'DRAFT',
    "lastRunPassed" BOOLEAN,
    "lastRunAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EvalCase_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AiAuditLog" (
    "id" TEXT NOT NULL,
    "ticketNo" TEXT,
    "orgCode" TEXT,
    "mode" TEXT NOT NULL,
    "userQueryHash" TEXT NOT NULL,
    "matchedChunks" TEXT,
    "triggeredRules" TEXT,
    "modelName" TEXT,
    "latencyMs" INTEGER,
    "firstTokenMs" INTEGER,
    "triageLevel" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AiAuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdminUser" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "AdminRole" NOT NULL DEFAULT 'EDITOR',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "tokenVersion" INTEGER NOT NULL DEFAULT 0,
    "totpEnabled" BOOLEAN NOT NULL DEFAULT false,
    "totpSecretEnc" TEXT,
    "recoveryCodes" TEXT,
    "failedAttempts" INTEGER NOT NULL DEFAULT 0,
    "lockedUntil" TIMESTAMP(3),
    "lastLoginAt" TIMESTAMP(3),
    "lastLoginIpHash" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AdminUser_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdminAuditLog" (
    "id" TEXT NOT NULL,
    "requestId" TEXT NOT NULL,
    "actorType" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "actorEmail" TEXT,
    "actorRole" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "resourceType" TEXT NOT NULL,
    "resourceId" TEXT,
    "beforeJson" TEXT,
    "afterJson" TEXT,
    "ipHash" TEXT,
    "userAgent" TEXT,
    "status" TEXT NOT NULL DEFAULT 'SUCCESS',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminAuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EntityRevision" (
    "id" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "snapshotJson" TEXT NOT NULL,
    "changeSummary" TEXT,
    "actorId" TEXT NOT NULL,
    "actorName" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EntityRevision_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BehaviorEvent" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "orgCode" TEXT,
    "eventType" TEXT NOT NULL,
    "entityType" TEXT,
    "entityId" TEXT,
    "metadataJson" TEXT,
    "ipHash" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BehaviorEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExternalIdentityMap" (
    "id" TEXT NOT NULL,
    "sourceSystem" TEXT NOT NULL,
    "externalType" TEXT NOT NULL,
    "externalKey" TEXT NOT NULL,
    "internalType" TEXT NOT NULL,
    "internalId" TEXT NOT NULL,
    "orgCode" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ExternalIdentityMap_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IdempotencyRecord" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "scope" TEXT NOT NULL,
    "statusCode" INTEGER NOT NULL,
    "responseJson" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "IdempotencyRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OutboxEvent" (
    "id" TEXT NOT NULL,
    "eventType" TEXT NOT NULL,
    "aggregateId" TEXT NOT NULL,
    "payloadJson" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "retryCount" INTEGER NOT NULL DEFAULT 0,
    "nextRetryAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastError" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OutboxEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BundleProduct" (
    "id" SERIAL NOT NULL,
    "skuCode" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "genericName" TEXT NOT NULL,
    "regNo" TEXT,
    "manufacturer" TEXT,
    "spec" TEXT,
    "courseMonths" INTEGER NOT NULL DEFAULT 1,
    "unitPriceCny" DOUBLE PRECISION NOT NULL,
    "price3BoxesCny" DOUBLE PRECISION,
    "pharmacistFee3BoxesCny" DOUBLE PRECISION,
    "boxes12m" INTEGER,
    "ingredientTags" TEXT NOT NULL DEFAULT '',
    "reviewStatus" TEXT NOT NULL DEFAULT 'VERIFIED',
    "ragPatientSummary" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BundleProduct_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BundleOrder" (
    "id" TEXT NOT NULL,
    "orderRefNo" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "planPeriod" INTEGER NOT NULL DEFAULT 3,
    "itemsJson" TEXT NOT NULL,
    "productSubtotalCny" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "consultationFeeCny" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "shippingFeeCny" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "grandTotalCny" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "warningSnapshotJson" TEXT,
    "highestRiskLevel" TEXT NOT NULL DEFAULT 'NONE',
    "acknowledgedAt" TIMESTAMP(3),
    "ackCheckboxVersion" TEXT,
    "pharmacistReviewRequired" BOOLEAN NOT NULL DEFAULT false,
    "partnerOrgId" TEXT,
    "partnerOrgSnapshot" TEXT,
    "coBrandLabelSnapshot" TEXT,
    "attributionRule" TEXT,
    "customerName" TEXT,
    "customerPhoneMasked" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BundleOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BundleExportLog" (
    "id" TEXT NOT NULL,
    "orderRefNo" TEXT NOT NULL,
    "exportFormat" TEXT NOT NULL,
    "attributionSnapId" TEXT,
    "partnerDisplayName" TEXT,
    "subtotalCents" INTEGER NOT NULL DEFAULT 0,
    "consultationCents" INTEGER NOT NULL DEFAULT 0,
    "shippingCents" INTEGER NOT NULL DEFAULT 0,
    "grandTotalCents" INTEGER NOT NULL DEFAULT 0,
    "skuCodes" TEXT NOT NULL DEFAULT '',
    "pendingReviewSkus" TEXT,
    "warningSnapshotJson" TEXT,
    "highestRiskLevel" TEXT NOT NULL DEFAULT 'NONE',
    "acknowledgedAt" TIMESTAMP(3),
    "ackCheckboxVersion" TEXT,
    "pharmacistReviewRequired" BOOLEAN NOT NULL DEFAULT false,
    "fileSha256" TEXT NOT NULL DEFAULT '',
    "fileSizeBytes" INTEGER NOT NULL DEFAULT 0,
    "durationMs" INTEGER NOT NULL DEFAULT 0,
    "clientIpHash" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BundleExportLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SiteContentBlock" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "module" TEXT NOT NULL DEFAULT 'global',
    "label" TEXT NOT NULL DEFAULT '',
    "description" TEXT,
    "contentType" "SiteContentType" NOT NULL DEFAULT 'PLAIN_TEXT',
    "schemaKey" TEXT,
    "allowedPlaceholders" TEXT NOT NULL DEFAULT '',
    "requiredPlaceholders" TEXT NOT NULL DEFAULT '',
    "draftValue" TEXT NOT NULL DEFAULT '',
    "publishedValue" TEXT,
    "version" INTEGER NOT NULL DEFAULT 1,
    "status" "SiteContentStatus" NOT NULL DEFAULT 'DRAFT',
    "isLocked" BOOLEAN NOT NULL DEFAULT false,
    "requiresSuperAdmin" BOOLEAN NOT NULL DEFAULT false,
    "updatedBy" TEXT NOT NULL DEFAULT '',
    "publishedBy" TEXT,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiteContentBlock_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SiteContentRevision" (
    "id" TEXT NOT NULL,
    "blockId" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "value" TEXT NOT NULL,
    "contentType" "SiteContentType" NOT NULL,
    "changeType" "ContentChangeType" NOT NULL,
    "diffSummary" TEXT,
    "note" TEXT,
    "createdBy" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SiteContentRevision_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SiteContentAuditLog" (
    "id" TEXT NOT NULL,
    "actorId" TEXT NOT NULL DEFAULT '',
    "actorRole" TEXT NOT NULL DEFAULT '',
    "action" TEXT NOT NULL,
    "targetKey" TEXT,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "metadata" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SiteContentAuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PartnerOrganization" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "displayName" TEXT NOT NULL DEFAULT '',
    "shortName" TEXT NOT NULL DEFAULT '',
    "logoUrl" TEXT,
    "status" "PartnerOrgStatus" NOT NULL DEFAULT 'PENDING',
    "tier" "PartnerTier" NOT NULL DEFAULT 'STANDARD',
    "contactName" TEXT,
    "contactPhone" TEXT NOT NULL DEFAULT '',
    "contactEmail" TEXT,
    "contractStart" TIMESTAMP(3),
    "contractEnd" TIMESTAMP(3),
    "coBrandEnabled" BOOLEAN NOT NULL DEFAULT false,
    "coBrandRoleText" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PartnerOrganization_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PartnerAccessCode" (
    "id" TEXT NOT NULL,
    "orgId" TEXT NOT NULL,
    "codeHash" TEXT NOT NULL,
    "codePrefix" TEXT NOT NULL DEFAULT '',
    "codeLast4" TEXT NOT NULL DEFAULT '',
    "codeSalt" TEXT,
    "codeType" "PartnerCodeType" NOT NULL,
    "label" TEXT NOT NULL DEFAULT '',
    "maxActiveDevices" INTEGER NOT NULL DEFAULT 2,
    "maxTotalUses" INTEGER,
    "usedCount" INTEGER NOT NULL DEFAULT 0,
    "singleDeviceLock" BOOLEAN NOT NULL DEFAULT false,
    "allowSwitchOut" BOOLEAN NOT NULL DEFAULT true,
    "expiresAt" TIMESTAMP(3),
    "status" "PartnerCodeStatus" NOT NULL DEFAULT 'ACTIVE',
    "rotatedFromId" TEXT,
    "issuedBy" TEXT NOT NULL DEFAULT '',
    "issuedChannel" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3),

    CONSTRAINT "PartnerAccessCode_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PartnerDeviceSession" (
    "id" TEXT NOT NULL,
    "accessCodeId" TEXT NOT NULL,
    "orgId" TEXT NOT NULL,
    "sessionTokenHash" TEXT NOT NULL,
    "deviceKeyHash" TEXT NOT NULL,
    "publicKeyJwk" TEXT,
    "softSignalHash" TEXT,
    "uaFamily" TEXT,
    "osFamily" TEXT,
    "ipSubnet" TEXT,
    "isSharedTerminal" BOOLEAN NOT NULL DEFAULT false,
    "reKeyCount30d" INTEGER NOT NULL DEFAULT 0,
    "lastReKeyAt" TIMESTAMP(3),
    "firstSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "idleExpiresAt" TIMESTAMP(3) NOT NULL,
    "absoluteExpiresAt" TIMESTAMP(3) NOT NULL,
    "lastChallengeAt" TIMESTAMP(3),
    "revokedAt" TIMESTAMP(3),
    "revokeReason" TEXT,

    CONSTRAINT "PartnerDeviceSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PartnerAccessAuditLog" (
    "id" TEXT NOT NULL,
    "orgId" TEXT,
    "accessCodeId" TEXT,
    "event" TEXT NOT NULL,
    "actorType" TEXT NOT NULL DEFAULT 'ANONYMOUS',
    "actorId" TEXT,
    "codeHint" TEXT,
    "ipSubnet" TEXT,
    "uaFamily" TEXT,
    "reason" TEXT,
    "metadata" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PartnerAccessAuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TeamMember_slug_key" ON "TeamMember"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "NewsArticle_slug_key" ON "NewsArticle"("slug");

-- CreateIndex
CREATE INDEX "NewsArticleRevision_articleId_idx" ON "NewsArticleRevision"("articleId");

-- CreateIndex
CREATE UNIQUE INDEX "ServiceSection_key_key" ON "ServiceSection"("key");

-- CreateIndex
CREATE UNIQUE INDEX "PartnerAccount_email_key" ON "PartnerAccount"("email");

-- CreateIndex
CREATE UNIQUE INDEX "PartnerAccount_accessCode_key" ON "PartnerAccount"("accessCode");

-- CreateIndex
CREATE UNIQUE INDEX "ComplianceSection_key_key" ON "ComplianceSection"("key");

-- CreateIndex
CREATE UNIQUE INDEX "RightPackage_key_key" ON "RightPackage"("key");

-- CreateIndex
CREATE UNIQUE INDEX "AestheticService_key_key" ON "AestheticService"("key");

-- CreateIndex
CREATE UNIQUE INDEX "ReferralPartner_code_key" ON "ReferralPartner"("code");

-- CreateIndex
CREATE UNIQUE INDEX "DrugFamily_slug_key" ON "DrugFamily"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "RightsSku_code_key" ON "RightsSku"("code");

-- CreateIndex
CREATE UNIQUE INDEX "ConsultationTicket_ticketNo_key" ON "ConsultationTicket"("ticketNo");

-- CreateIndex
CREATE INDEX "ConsultationTicket_orgCode_status_idx" ON "ConsultationTicket"("orgCode", "status");

-- CreateIndex
CREATE INDEX "ConsultationTicket_conversationMode_triageLevel_status_idx" ON "ConsultationTicket"("conversationMode", "triageLevel", "status");

-- CreateIndex
CREATE INDEX "ConsultationTicket_assignedPharmacistId_status_idx" ON "ConsultationTicket"("assignedPharmacistId", "status");

-- CreateIndex
CREATE INDEX "ConsultationTicket_userSessionId_idx" ON "ConsultationTicket"("userSessionId");

-- CreateIndex
CREATE UNIQUE INDEX "KnowledgeChunk_sourceKey_key" ON "KnowledgeChunk"("sourceKey");

-- CreateIndex
CREATE INDEX "KnowledgeChunk_targetRole_isActive_idx" ON "KnowledgeChunk"("targetRole", "isActive");

-- CreateIndex
CREATE INDEX "KnowledgeChunk_drugFamilyId_targetRole_idx" ON "KnowledgeChunk"("drugFamilyId", "targetRole");

-- CreateIndex
CREATE INDEX "KnowledgeChunk_skuId_targetRole_idx" ON "KnowledgeChunk"("skuId", "targetRole");

-- CreateIndex
CREATE UNIQUE INDEX "ClinicalRuleDDI_ruleCode_key" ON "ClinicalRuleDDI"("ruleCode");

-- CreateIndex
CREATE INDEX "ClinicalRuleDDI_ruleType_isActive_idx" ON "ClinicalRuleDDI"("ruleType", "isActive");

-- CreateIndex
CREATE INDEX "ClinicalRuleDDI_riskLevel_isActive_idx" ON "ClinicalRuleDDI"("riskLevel", "isActive");

-- CreateIndex
CREATE INDEX "ComplianceLexicon_channel_isActive_idx" ON "ComplianceLexicon"("channel", "isActive");

-- CreateIndex
CREATE UNIQUE INDEX "PharmacistUser_email_key" ON "PharmacistUser"("email");

-- CreateIndex
CREATE UNIQUE INDEX "EvalCase_caseCode_key" ON "EvalCase"("caseCode");

-- CreateIndex
CREATE INDEX "AiAuditLog_createdAt_idx" ON "AiAuditLog"("createdAt");

-- CreateIndex
CREATE INDEX "AiAuditLog_triageLevel_createdAt_idx" ON "AiAuditLog"("triageLevel", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "AdminUser_email_key" ON "AdminUser"("email");

-- CreateIndex
CREATE INDEX "AdminAuditLog_resourceType_resourceId_createdAt_idx" ON "AdminAuditLog"("resourceType", "resourceId", "createdAt");

-- CreateIndex
CREATE INDEX "AdminAuditLog_actorId_createdAt_idx" ON "AdminAuditLog"("actorId", "createdAt");

-- CreateIndex
CREATE INDEX "AdminAuditLog_action_createdAt_idx" ON "AdminAuditLog"("action", "createdAt");

-- CreateIndex
CREATE INDEX "EntityRevision_entityType_entityId_createdAt_idx" ON "EntityRevision"("entityType", "entityId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "EntityRevision_entityType_entityId_version_key" ON "EntityRevision"("entityType", "entityId", "version");

-- CreateIndex
CREATE INDEX "BehaviorEvent_eventType_createdAt_idx" ON "BehaviorEvent"("eventType", "createdAt");

-- CreateIndex
CREATE INDEX "BehaviorEvent_orgCode_eventType_createdAt_idx" ON "BehaviorEvent"("orgCode", "eventType", "createdAt");

-- CreateIndex
CREATE INDEX "BehaviorEvent_sessionId_createdAt_idx" ON "BehaviorEvent"("sessionId", "createdAt");

-- CreateIndex
CREATE INDEX "ExternalIdentityMap_internalType_internalId_idx" ON "ExternalIdentityMap"("internalType", "internalId");

-- CreateIndex
CREATE UNIQUE INDEX "ExternalIdentityMap_sourceSystem_externalType_externalKey_key" ON "ExternalIdentityMap"("sourceSystem", "externalType", "externalKey");

-- CreateIndex
CREATE UNIQUE INDEX "IdempotencyRecord_key_key" ON "IdempotencyRecord"("key");

-- CreateIndex
CREATE INDEX "IdempotencyRecord_expiresAt_idx" ON "IdempotencyRecord"("expiresAt");

-- CreateIndex
CREATE INDEX "OutboxEvent_status_nextRetryAt_idx" ON "OutboxEvent"("status", "nextRetryAt");

-- CreateIndex
CREATE UNIQUE INDEX "BundleProduct_skuCode_key" ON "BundleProduct"("skuCode");

-- CreateIndex
CREATE INDEX "BundleProduct_category_isActive_idx" ON "BundleProduct"("category", "isActive");

-- CreateIndex
CREATE UNIQUE INDEX "BundleOrder_orderRefNo_key" ON "BundleOrder"("orderRefNo");

-- CreateIndex
CREATE INDEX "BundleOrder_createdAt_idx" ON "BundleOrder"("createdAt");

-- CreateIndex
CREATE INDEX "BundleOrder_highestRiskLevel_idx" ON "BundleOrder"("highestRiskLevel");

-- CreateIndex
CREATE UNIQUE INDEX "BundleExportLog_orderRefNo_key" ON "BundleExportLog"("orderRefNo");

-- CreateIndex
CREATE INDEX "BundleExportLog_createdAt_idx" ON "BundleExportLog"("createdAt");

-- CreateIndex
CREATE INDEX "BundleExportLog_highestRiskLevel_idx" ON "BundleExportLog"("highestRiskLevel");

-- CreateIndex
CREATE UNIQUE INDEX "SiteContentBlock_key_key" ON "SiteContentBlock"("key");

-- CreateIndex
CREATE INDEX "SiteContentBlock_module_status_idx" ON "SiteContentBlock"("module", "status");

-- CreateIndex
CREATE INDEX "SiteContentBlock_key_idx" ON "SiteContentBlock"("key");

-- CreateIndex
CREATE INDEX "SiteContentRevision_key_createdAt_idx" ON "SiteContentRevision"("key", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "SiteContentRevision_blockId_version_key" ON "SiteContentRevision"("blockId", "version");

-- CreateIndex
CREATE INDEX "SiteContentAuditLog_targetKey_createdAt_idx" ON "SiteContentAuditLog"("targetKey", "createdAt");

-- CreateIndex
CREATE INDEX "SiteContentAuditLog_actorId_createdAt_idx" ON "SiteContentAuditLog"("actorId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "PartnerOrganization_slug_key" ON "PartnerOrganization"("slug");

-- CreateIndex
CREATE INDEX "PartnerOrganization_status_tier_idx" ON "PartnerOrganization"("status", "tier");

-- CreateIndex
CREATE INDEX "PartnerOrganization_contractEnd_idx" ON "PartnerOrganization"("contractEnd");

-- CreateIndex
CREATE UNIQUE INDEX "PartnerAccessCode_codeHash_key" ON "PartnerAccessCode"("codeHash");

-- CreateIndex
CREATE INDEX "PartnerAccessCode_orgId_status_idx" ON "PartnerAccessCode"("orgId", "status");

-- CreateIndex
CREATE INDEX "PartnerAccessCode_codePrefix_codeLast4_idx" ON "PartnerAccessCode"("codePrefix", "codeLast4");

-- CreateIndex
CREATE INDEX "PartnerAccessCode_expiresAt_status_idx" ON "PartnerAccessCode"("expiresAt", "status");

-- CreateIndex
CREATE UNIQUE INDEX "PartnerDeviceSession_sessionTokenHash_key" ON "PartnerDeviceSession"("sessionTokenHash");

-- CreateIndex
CREATE INDEX "PartnerDeviceSession_accessCodeId_revokedAt_absoluteExpires_idx" ON "PartnerDeviceSession"("accessCodeId", "revokedAt", "absoluteExpiresAt");

-- CreateIndex
CREATE INDEX "PartnerDeviceSession_orgId_revokedAt_idx" ON "PartnerDeviceSession"("orgId", "revokedAt");

-- CreateIndex
CREATE INDEX "PartnerDeviceSession_deviceKeyHash_orgId_idx" ON "PartnerDeviceSession"("deviceKeyHash", "orgId");

-- CreateIndex
CREATE INDEX "PartnerAccessAuditLog_orgId_createdAt_idx" ON "PartnerAccessAuditLog"("orgId", "createdAt");

-- CreateIndex
CREATE INDEX "PartnerAccessAuditLog_accessCodeId_createdAt_idx" ON "PartnerAccessAuditLog"("accessCodeId", "createdAt");

-- AddForeignKey
ALTER TABLE "NewsArticleRevision" ADD CONSTRAINT "NewsArticleRevision_articleId_fkey" FOREIGN KEY ("articleId") REFERENCES "NewsArticle"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ComplianceAccessLog" ADD CONSTRAINT "ComplianceAccessLog_partnerAccountId_fkey" FOREIGN KEY ("partnerAccountId") REFERENCES "PartnerAccount"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RightsSku" ADD CONSTRAINT "RightsSku_drugFamilyId_fkey" FOREIGN KEY ("drugFamilyId") REFERENCES "DrugFamily"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SiteContentRevision" ADD CONSTRAINT "SiteContentRevision_blockId_fkey" FOREIGN KEY ("blockId") REFERENCES "SiteContentBlock"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PartnerAccessCode" ADD CONSTRAINT "PartnerAccessCode_orgId_fkey" FOREIGN KEY ("orgId") REFERENCES "PartnerOrganization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PartnerDeviceSession" ADD CONSTRAINT "PartnerDeviceSession_accessCodeId_fkey" FOREIGN KEY ("accessCodeId") REFERENCES "PartnerAccessCode"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PartnerDeviceSession" ADD CONSTRAINT "PartnerDeviceSession_orgId_fkey" FOREIGN KEY ("orgId") REFERENCES "PartnerOrganization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PartnerAccessAuditLog" ADD CONSTRAINT "PartnerAccessAuditLog_orgId_fkey" FOREIGN KEY ("orgId") REFERENCES "PartnerOrganization"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PartnerAccessAuditLog" ADD CONSTRAINT "PartnerAccessAuditLog_accessCodeId_fkey" FOREIGN KEY ("accessCodeId") REFERENCES "PartnerAccessCode"("id") ON DELETE SET NULL ON UPDATE CASCADE;
