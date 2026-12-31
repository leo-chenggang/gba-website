-- 多租户 RLS 纵深防御（P3_03 §4.3）
-- 即使应用层漏注入 orgId，PG 也会拦截跨租户访问。
-- 策略：orgId 匹配连接级 GUC `app.org_id`；未设置（后台管理/seed/迁移）时全量可见。

ALTER TABLE "PartnerAccessCode" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PartnerDeviceSession" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PartnerAccessAuditLog" ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_org_isolation ON "PartnerAccessCode"
  USING ("orgId" = current_setting('app.org_id', true) OR current_setting('app.org_id', true) IS NULL);

CREATE POLICY tenant_org_isolation ON "PartnerDeviceSession"
  USING ("orgId" = current_setting('app.org_id', true) OR current_setting('app.org_id', true) IS NULL);

CREATE POLICY tenant_org_isolation ON "PartnerAccessAuditLog"
  USING ("orgId" = current_setting('app.org_id', true) OR current_setting('app.org_id', true) IS NULL);
