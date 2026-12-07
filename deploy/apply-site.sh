#!/bin/bash
# ============================================================
# 上线 / 更新前端静态构建与 nginx 配置（在服务器上执行）
#   bash /root/deploy/apply-site.sh /root/deploy/dist.tar.gz
# 幂等：替换静态文件 → 写 vhost → nginx -t 失败自动回滚
# ============================================================
set -uo pipefail

PACKAGE=${1:-/root/deploy/dist.tar.gz}
VHOST=/etc/nginx/sites-available/dongtaiwangzhan.top
WEB=/var/www/zijinkuangye
BACKUP=/root/deploy/vhost-$(date +%Y%m%d-%H%M%S).bak

echo "=== 1. 替换前端构建 ==="
if [ ! -f "$PACKAGE" ]; then echo "FAIL: 找不到 $PACKAGE"; exit 1; fi
mkdir -p "$WEB"
find "$WEB" -mindepth 1 -delete
tar -xzf "$PACKAGE" -C "$WEB" || { echo "FAIL: 解包失败"; exit 1; }
find "$WEB" -type d -exec chmod 755 {} +
find "$WEB" -type f -exec chmod 644 {} +
chown -R root:root "$WEB"
echo "文件数: $(find "$WEB" -type f | wc -l)"
grep -oE '/zijinkuangye/assets/[A-Za-z0-9_.-]+' "$WEB/index.html" | head -4

echo "=== 2. 写入 vhost ==="
if [ ! -f /root/deploy/vhost-dongtaiwangzhan.top.conf ]; then
    echo "FAIL: 找不到 /root/deploy/vhost-dongtaiwangzhan.top.conf"; exit 1
fi
cp -a "$VHOST" "$BACKUP"
install -m 644 /root/deploy/vhost-dongtaiwangzhan.top.conf "$VHOST"
ln -sfn "$VHOST" /etc/nginx/sites-enabled/dongtaiwangzhan.top

echo "=== 3. 校验并重载 ==="
if ! nginx -t 2>&1; then
    echo "FAIL: nginx 配置无效，回滚"
    cp -a "$BACKUP" "$VHOST"
    systemctl reload nginx
    exit 1
fi
systemctl reload nginx
sleep 2
echo "nginx: $(systemctl is-active nginx)"
echo "备份: $BACKUP"

echo "=== 4. 本机探针（Host 头模拟线上域名）==="
for p in \
    /zijinkuangye/ \
    /zijinkuangye/library \
    /zijinkuangye/api/health \
    /zijinkuangye/api/meta \
    "/zijinkuangye/api/documents?pageSize=1" \
    /zimaogangkuangjinsuyuan/ \
    / ; do
    code=$(curl -s -o /dev/null -w '%{http_code}' -k --max-time 10 --resolve dongtaiwangzhan.top:443:127.0.0.1 "https://dongtaiwangzhan.top$p")
    printf 'https %-46s %s\n' "$p" "$code"
done

echo "=== 5. 接口连通性 ==="
curl -s -k --max-time 10 --resolve dongtaiwangzhan.top:443:127.0.0.1 https://dongtaiwangzhan.top/zijinkuangye/api/health
echo
curl -s -k --max-time 10 --resolve dongtaiwangzhan.top:443:127.0.0.1 https://dongtaiwangzhan.top/zijinkuangye/api/documents/stats
echo
echo "APPLY_SITE_DONE"
