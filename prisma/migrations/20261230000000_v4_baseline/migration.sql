◇ injected env (10) from .env // tip: ⌁ auth for agents [www.vestauth.com]
Loaded Prisma config from prisma.config.ts.

-- CreateTable
CREATE TABLE "SiteSettings" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "siteName" TEXT NOT NULL DEFAULT '广州南沙信兴互联网医院',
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
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "HeroBanner" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "title" TEXT NOT NULL,
    "subtitle" TEXT,
    "imageUrl" TEXT,
    "linkUrl" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "TeamMember" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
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
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "NewsArticle" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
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
    "publishAt" DATETIME,
    "seoTitle" TEXT,
    "seoDesc" TEXT,
    "ogImageUrl" TEXT,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "publishedAt" DATETIME,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "NewsArticleRevision" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "articleId" INTEGER NOT NULL,
    "editorId" TEXT,
    "snapshotJson" TEXT NOT NULL,
    "reviewComment" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "NewsArticleRevision_articleId_fkey" FOREIGN KEY ("articleId") REFERENCES "NewsArticle" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Partner" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "logoUrl" TEXT,
    "websiteUrl" TEXT,
    "category" TEXT NOT NULL DEFAULT 'medical',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "ServiceSection" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "key" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "titleEn" TEXT,
    "description" TEXT,
    "imageUrl" TEXT,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "DrugProduct" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "nameEn" TEXT,
    "category" TEXT NOT NULL,
    "description" TEXT,
    "imageUrl" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "MediaFile" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "filename" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "mimeType" TEXT,
    "size" INTEGER,
    "folder" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "DrugComparison" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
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
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "ContactMessage" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "referralOrg" TEXT,
    "referralName" TEXT,
    "read" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "HkfcpProduct" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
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
    "rating" REAL,
    "reviews" INTEGER,
    "specs" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "PartnerAccount" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "companyName" TEXT NOT NULL,
    "accessCode" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "lastLoginAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "ComplianceAccessLog" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "partnerAccountId" INTEGER NOT NULL,
    "ip" TEXT,
    "userAgent" TEXT,
    "action" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ComplianceAccessLog_partnerAccountId_fkey" FOREIGN KEY ("partnerAccountId") REFERENCES "PartnerAccount" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ComplianceDocument" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "fileUrl" TEXT,
    "isPlaceholder" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "ComplianceSection" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "key" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "titleEn" TEXT,
    "conclusion" TEXT NOT NULL,
    "riskLevel" TEXT NOT NULL DEFAULT 'ok',
    "contentHtml" TEXT NOT NULL DEFAULT '',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "RelatedSite" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "nameEn" TEXT,
    "domain" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "logoUrl" TEXT,
    "description" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "RightPackage" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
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
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "RightPackageInquiry" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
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
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "DrugSupplementPairing" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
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
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "VisitorLog" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "ip" TEXT,
    "ipHash" TEXT,
    "country" TEXT,
    "region" TEXT,
    "city" TEXT,
    "page" TEXT NOT NULL,
    "userAgent" TEXT,
    "referrer" TEXT,
    "isBot" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "SocialLink" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "type" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "url" TEXT,
    "account" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "AestheticService" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "key" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "titleEn" TEXT,
    "description" TEXT,
    "icon" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "AestheticProduct" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "nickname" TEXT,
    "category" TEXT NOT NULL DEFAULT 'injectable',
    "tagline" TEXT,
    "description" TEXT,
    "madeIn" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "WellnessSupplement" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "nameEn" TEXT,
    "madeIn" TEXT,
    "description" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "AestheticAppointment" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "phone" TEXT,
    "service" TEXT,
    "interest" TEXT,
    "message" TEXT,
    "referralOrg" TEXT,
    "referralName" TEXT,
    "ipHash" TEXT,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "ProcurementInquiry" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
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
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "ReferralPartner" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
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
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "DrugFamily" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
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
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "RightsSku" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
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
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "RightsSku_drugFamilyId_fkey" FOREIGN KEY ("drugFamilyId") REFERENCES "DrugFamily" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ConsultationTicket" (
    "id" TEXT NOT NULL PRIMARY KEY,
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
    "slaDueAt" DATETIME,
    "firstSignedAt" DATETIME,
    "resolvedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "KnowledgeChunk" (
    "id" TEXT NOT NULL PRIMARY KEY,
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
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "ClinicalRuleDDI" (
    "id" TEXT NOT NULL PRIMARY KEY,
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
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "ComplianceLexicon" (
    "id" TEXT NOT NULL PRIMARY KEY,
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
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "PharmacistUser" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "hkLicenseNo" TEXT,
    "role" TEXT NOT NULL DEFAULT 'PHARMACIST',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "lastLoginAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "EvalCase" (
    "id" TEXT NOT NULL PRIMARY KEY,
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
    "lastRunAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "AiAuditLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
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
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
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

