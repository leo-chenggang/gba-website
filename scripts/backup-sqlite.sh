#!/usr/bin/env bash
set -euo pipefail

# SQLite WAL 安全热备份（09 §五）
# 警告：WAL 模式下严禁直接 cp dev.db（数据仍在 dev.db-wal 中）！必须用 sqlite3 .backup 在线一致性备份 API。

DB_PATH="/var/www/gba-website/dev.db"
BACKUP_DIR="/var/backups/gba-website"
TIMESTAMP="$(date +%Y%m%d_%H%M%S)"
TARGET="${BACKUP_DIR}/dev_${TIMESTAMP}.db"

mkdir -p "${BACKUP_DIR}"

sqlite3 "${DB_PATH}" ".backup '${TARGET}'"
sqlite3 "${TARGET}" "PRAGMA integrity_check;" | grep -qx "ok"
gzip -f "${TARGET}"
sha256sum "${TARGET}.gz" > "${TARGET}.gz.sha256"

# 保留最近 14 天本地备份
find "${BACKUP_DIR}" -name "dev_*.db.gz*" -mtime +14 -delete

echo "[OK] Backup verified: ${TARGET}.gz"
