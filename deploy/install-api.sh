#!/bin/bash
# ============================================================
# 在三亚紫金矿业平台上部署 / 更新 Node.js 后端接口（Ubuntu 24.04）
# 用法（在服务器上执行）：
#   bash /root/deploy/install-api.sh /root/deploy/app.tar.gz
# 幂等：重复执行只会替换代码并重启服务，数据库保留。
# ============================================================
set -uo pipefail

APP_DIR=/opt/zijinkuangye-api
PACKAGE=${1:-/root/deploy/app.tar.gz}
NODE_BIN=$(command -v node)
SERVICE=zijinkuangye-api

echo "=== 1. 目录与用户 ==="
mkdir -p "$APP_DIR/data/knowledge" "$APP_DIR/data/logs"
echo "app dir: $APP_DIR"
echo "node    : $NODE_BIN $($NODE_BIN -v)"

echo "=== 2. 解包后端代码 ==="
if [ ! -f "$PACKAGE" ]; then echo "FAIL: 找不到 $PACKAGE"; exit 1; fi
tar -xzf "$PACKAGE" -C "$APP_DIR" || { echo "FAIL: 解包失败"; exit 1; }
ls -la "$APP_DIR"
echo "源文件数: $(find "$APP_DIR/src" -name '*.js' | wc -l)"

echo "=== 3. 安装生产依赖 ==="
cd "$APP_DIR" || exit 1
if [ ! -d node_modules/express ]; then
    npm install --omit=dev --no-audit --no-fund --registry=https://registry.npmmirror.com 2>&1 | tail -5
fi
if [ ! -d node_modules/express ]; then echo "FAIL: express 未安装"; exit 1; fi
echo "依赖包: $(ls node_modules | wc -l)"

echo "=== 4. 生成运行时密钥 ==="
if [ ! -f "$APP_DIR/.env" ]; then
    umask 077
    cat > "$APP_DIR/.env" <<ENVEOF
NODE_ENV=production
PORT=8090
HOST=127.0.0.1
DB_PATH=$APP_DIR/data/zijinkuangye.sqlite
CORPUS_PATH=$APP_DIR/data/knowledge/complianceDocs.json
JWT_SECRET=$(openssl rand -hex 32)
# 如需由服务端代持 DeepSeek Key，取消下面一行注释并填入真实 Key
# DEEPSEEK_API_KEY=sk-xxxxxxxxxxxxxxxx
ENVEOF
    chmod 600 "$APP_DIR/.env"
    echo ".env 已生成（JWT_SECRET 随机 32 字节）"
else
    echo ".env 已存在，保留现有密钥"
fi

echo "=== 5. 初始化 / 校验数据库 ==="
set -a; . "$APP_DIR/.env"; set +a
if [ ! -f "$DB_PATH" ]; then
    "$NODE_BIN" src/db/migrate.js
    "$NODE_BIN" src/db/seed.js
else
    echo "数据库已存在: $DB_PATH ($(du -h "$DB_PATH" | cut -f1))"
    "$NODE_BIN" src/db/migrate.js
fi

echo "=== 6. systemd 服务 ==="
cat > "/etc/systemd/system/$SERVICE.service" <<UNITEOF
[Unit]
Description=Zijinkuangye compliance platform API (Node.js + SQLite)
After=network.target

[Service]
Type=simple
WorkingDirectory=$APP_DIR
EnvironmentFile=$APP_DIR/.env
ExecStart=$NODE_BIN src/index.js
Restart=always
RestartSec=3
StandardOutput=journal
StandardError=journal
SyslogIdentifier=$SERVICE

[Install]
WantedBy=multi-user.target
UNITEOF

systemctl daemon-reload
systemctl enable "$SERVICE" >/dev/null 2>&1
systemctl restart "$SERVICE"
sleep 2
echo "服务状态: $(systemctl is-active "$SERVICE")"
if [ "$(systemctl is-active "$SERVICE")" != "active" ]; then
    echo "FAIL: 服务未启动，最近日志："
    journalctl -u "$SERVICE" -n 30 --no-pager
    exit 1
fi

echo "=== 7. 本机健康检查 ==="
for i in 1 2 3 4 5 6 7 8 9 10; do
    CODE=$(curl -s -o /dev/null -w '%{http_code}' --max-time 3 http://127.0.0.1:8090/api/health)
    [ "$CODE" = "200" ] && break
    sleep 1
done
echo "/api/health -> $CODE"
curl -s --max-time 5 http://127.0.0.1:8090/api/health
echo
echo "=== 8. 数据库对象 ==="
"$NODE_BIN" -e "
const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync(process.env.DB_PATH);
const tables = db.prepare(\"SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name\").all();
for (const t of tables) {
  const n = db.prepare('SELECT COUNT(*) c FROM \"' + t.name + '\"').get().c;
  console.log('  ' + t.name.padEnd(20) + n);
}
db.close();
"
echo "INSTALL_API_DONE"
