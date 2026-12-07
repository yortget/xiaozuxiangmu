#!/bin/bash
# ============================================================
# 重置演示数据：重建 SQLite 并重新导入语料（清空测试期间产生的账号/收藏/日志）
#   bash /root/deploy/reset-demo-data.sh
# ============================================================
set -uo pipefail

APP_DIR=/opt/zijinkuangye-api
SERVICE=zijinkuangye-api

cd "$APP_DIR" || exit 1
set -a; . ./.env; set +a

echo "=== 停止服务 ==="
systemctl stop "$SERVICE"

echo "=== 删除旧库 ==="
ls -l "${DB_PATH}"* 2>/dev/null || echo "（无旧库）"
rm -f "$DB_PATH" "$DB_PATH-wal" "$DB_PATH-shm"

echo "=== 重建结构与语料 ==="
node src/db/migrate.js
node src/db/seed.js

echo "=== 启动服务 ==="
systemctl start "$SERVICE"
sleep 2
echo "服务状态: $(systemctl is-active "$SERVICE")"
curl -s --max-time 5 http://127.0.0.1:8090/api/health
echo
curl -s --max-time 5 http://127.0.0.1:8090/api/documents/stats
echo
echo RESET_DONE
