SET lock_timeout = '3s';
SET statement_timeout = '30s';

-- FIX_01: 重命名 AdminRole enum EDITOR -> CONTENT_EDITOR（对齐 P2_07 CMS 多角色体系）
-- PostgreSQL 不支持直接重命名 enum 值，需建新 enum 再切换。
-- USING 子句把旧值 EDITOR 映射为 CONTENT_EDITOR，其余值原样保留。

CREATE TYPE "AdminRole_new" AS ENUM ('SUPER_ADMIN', 'ADMIN', 'CONTENT_EDITOR', 'AUDITOR');
ALTER TABLE "AdminUser" ALTER COLUMN "role" DROP DEFAULT;
ALTER TABLE "AdminUser" ALTER COLUMN "role" TYPE "AdminRole_new"
  USING (CASE WHEN "role"::text = 'EDITOR' THEN 'CONTENT_EDITOR' ELSE "role"::text END)::"AdminRole_new";
ALTER TABLE "AdminUser" ALTER COLUMN "role" SET DEFAULT 'CONTENT_EDITOR';
DROP TYPE "AdminRole";
ALTER TYPE "AdminRole_new" RENAME TO "AdminRole";
