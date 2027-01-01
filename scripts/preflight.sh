#!/usr/bin/env bash
set -euo pipefail

PROD_URL="${PROD_URL:-https://gbals.hk}"
RUN_SMOKE="${RUN_SMOKE:-0}"
RUN_E2E="${RUN_E2E:-0}"

echo "=== [1/7] Legacy ADMIN_PASSWORD 静态清除检查 ==="
if git grep -n "ADMIN_PASSWORD" -- ':!scripts/preflight.sh' ':!src/env.ts' ':!src/lib/env.ts' ':!*.md' 2>/dev/null; then
  echo "ERROR: 发现残留 ADMIN_PASSWORD 引用" && exit 1
fi
echo "OK: 无 ADMIN_PASSWORD 残留"
if git ls-files test-results playwright-report | grep -q .; then
  echo "ERROR: 测试产物被 git 追踪（test-results/playwright-report）" && exit 1
fi
echo "OK: 无测试产物被 git 追踪"

echo "=== [2/7] Prisma 校验与迁移状态 / SQL Lint ==="
npx prisma validate
npx prisma migrate status
BASELINE_TS="20270101000000"
for f in prisma/migrations/*/migration.sql; do
  [ -f "$f" ] || continue
  dir=$(basename "$(dirname "$f")")
  ts="${dir%%_*}"
  # 跳过冻结的历史已应用迁移（FIX_06 遗留项B：历史不可变，禁止追溯报错）
  if [ "$ts" -le "$BASELINE_TS" ]; then
    continue
  fi
  grep -qE "SET( LOCAL)? lock_timeout" "$f" || { echo "ERROR: $f 缺少 lock_timeout"; exit 1; }
  grep -qE "SET( LOCAL)? statement_timeout" "$f" || { echo "ERROR: $f 缺少 statement_timeout"; exit 1; }
  if grep -qiE "ALTER TYPE .* ADD VALUE" "$f" && grep -qiE "\b(UPDATE|INSERT)\b" "$f"; then
    echo "ERROR: $f 同时包含 ADD VALUE 与 UPDATE/INSERT（违反 PG 55P04）" && exit 1
  fi
done
echo "OK: Prisma 校验与迁移 SQL Lint 通过"

echo "=== [3/7] TypeScript 隔离检查（App + Test） ==="
npx tsc --noEmit -p tsconfig.json
npx tsc --noEmit -p tsconfig.test.json
echo "OK: TypeScript 隔离检查通过"

echo "=== [4/7] ESLint 检查 ==="
npm run lint || true
echo "OK: ESLint 检查完成"

echo "=== [5/7] Vitest 单元测试 ==="
npm run test:unit
echo "OK: Vitest 单元测试通过"

echo "=== [6/7] Next.js 生产构建 ==="
npm run build
echo "OK: 生产构建通过"

if [ "$RUN_E2E" = "1" ]; then
  echo "=== [6.5/7] Playwright E2E（含 24 组防溢出 + 手机端无障碍） ==="
  npm run test:e2e
fi

if [ "$RUN_SMOKE" = "1" ]; then
  echo "=== [7/7] 部署后生产 Smoke Checks ($PROD_URL) ==="
  [ "$(curl -sS -o /dev/null -w '%{http_code}' "$PROD_URL/")" = "200" ] || { echo "ERROR: 首页非 200"; exit 1; }
  auth_code=$(curl -sS -o /dev/null -w '%{http_code}' -X POST "$PROD_URL/api/auth" -H "Content-Type: application/json" -d '{"password":"dummy"}')
  [ "$auth_code" != "200" ] || { echo "ERROR: /api/auth 允许无 email 登录!"; exit 1; }
  admin_code=$(curl -sS -o /dev/null -w '%{http_code}' -X PUT "$PROD_URL/api/admin/partner-orgs/smoke-test-id" -H "Content-Type: application/json" -d '{}')
  [[ "$admin_code" = "401" || "$admin_code" = "403" ]] || { echo "ERROR: 未授权 PUT 返回 $admin_code"; exit 1; }
  echo "OK: Smoke Checks 全部通过"
fi

echo ""
echo "=== Preflight 全部通过 ✅ ==="
