# 部署说明

线上环境：阿里云轻量应用服务器 · Ubuntu 24.04 · 公网 IP `121.43.101.202` · 域名 `dongtaiwangzhan.top`（Let's Encrypt 证书）。

```
nginx (443)
├─ /                          → /var/www/landing          作业导航页
├─ /zijinkuangye/             → /var/www/zijinkuangye     React 静态构建（history 回退 index.html）
├─ /zijinkuangye/api/         → 127.0.0.1:8090            Node.js 后端（systemd: zijinkuangye-api）
└─ /zimaogangkuangjinsuyuan/  → /var/www/...             另一个作业（Vue3 + 8080 后端）
```

`/zijinkuangye/api/` 用最长前缀匹配，优先于 `/zijinkuangye/` 的静态规则，所以接口不会被 SPA 回退吞掉。

## 目录

| 路径 | 内容 |
| --- | --- |
| `/var/www/zijinkuangye` | 前端构建产物（root:root，755/644） |
| `/opt/zijinkuangye-api` | 后端代码 + `node_modules` + `data/zijinkuangye.sqlite` |
| `/opt/zijinkuangye-api/.env` | 运行时环境变量（含随机 `JWT_SECRET`，权限 600） |
| `/etc/systemd/system/zijinkuangye-api.service` | 后端守护单元 |
| `/etc/nginx/sites-available/dongtaiwangzhan.top` | 站点配置（模板见本目录同名 `.conf`） |
| `/root/deploy/*.bak` | vhost 历史备份，回滚用 |

## 首次部署

```bash
# 1. 后端
scp app.tar.gz  root@121.43.101.202:/root/deploy/
scp install-api.sh root@121.43.101.202:/root/deploy/
ssh root@121.43.101.202 'bash /root/deploy/install-api.sh /root/deploy/app.tar.gz'

# 2. 前端 + nginx
scp dist.tar.gz apply-site.sh vhost-dongtaiwangzhan.top.conf root@121.43.101.202:/root/deploy/
ssh root@121.43.101.202 'bash /root/deploy/apply-site.sh /root/deploy/dist.tar.gz'
```

`app.tar.gz` 由 `tar -czf app.tar.gz -C server package.json src data/knowledge` 生成（不要带 `node_modules` 与本机数据库）；
`dist.tar.gz` 由 `tar -czf dist.tar.gz -C dist .` 生成。

## 日常更新

```bash
# 只改前端
npm run build && tar -czf dist.tar.gz -C dist . && scp dist.tar.gz root@…:/root/deploy/
ssh … 'bash /root/deploy/apply-site.sh /root/deploy/dist.tar.gz'

# 只改后端
tar -czf app.tar.gz -C server package.json src data/knowledge && scp app.tar.gz root@…:/root/deploy/
ssh … 'bash /root/deploy/install-api.sh /root/deploy/app.tar.gz'
```

两个脚本都是幂等的：`install-api.sh` 保留既有 `.env` 与数据库，只在库不存在时建库并导入语料；`apply-site.sh` 在 `nginx -t` 失败时自动回滚到上一个 vhost。

## 运维命令

```bash
systemctl status  zijinkuangye-api      # 服务状态
systemctl restart zijinkuangye-api      # 重启
journalctl -u zijinkuangye-api -f       # 实时日志
journalctl -u zijinkuangye-api -n 100   # 最近 100 行
ss -lntp | grep 8090                    # 端口监听
curl -s 127.0.0.1:8090/api/health       # 后端自检
tail -f /var/log/nginx/dongtaiwangzhan.error.log
```

查看数据库（任选其一）：

```bash
# 命令行
cd /opt/zijinkuangye-api && node -e "
const { DatabaseSync } = require('node:sqlite')
const db = new DatabaseSync('data/zijinkuangye.sqlite')
console.table(db.prepare('SELECT id,username,role,created_at FROM users').all())
"

# 图形工具：把 data/zijinkuangye.sqlite 下载到本地，用 DB Browser for SQLite / Navicat 打开
scp root@121.43.101.202:/opt/zijinkuangye-api/data/zijinkuangye.sqlite .
```

重置演示数据：

```bash
ssh root@121.43.101.202 'bash /root/deploy/reset-demo-data.sh'
```

## 启用服务端 DeepSeek Key（可选）

默认不配置，用户在 `/ask` 的「问答设置」里填自己的 Key，后端只做转发。

若希望访客无需填 Key 即可提问：

```bash
ssh root@121.43.101.202
vi /opt/zijinkuangye-api/.env      # 取消注释并填入 DEEPSEEK_API_KEY=sk-...
systemctl restart zijinkuangye-api
curl -s 127.0.0.1:8090/api/ai/status   # serverKeyConfigured 应为 true
```

注意：配置后任何访客都能消耗该 Key 的额度，接口已按 IP 限流（默认 20 次/分钟），必要时调小 `RATE_LIMIT_CHAT`。

## 排障清单

| 现象 | 排查 |
| --- | --- |
| 页面显示「内置语料（接口离线）」 | `systemctl status zijinkuangye-api`；`curl -s 127.0.0.1:8090/api/health` |
| 接口 502 | 后端未启动或端口变更；检查 `journalctl` 与 `ss -lntp \| grep 8090` |
| 接口 404 但页面正常 | vhost 缺 `/zijinkuangye/api/` 段；对比 `vhost-dongtaiwangzhan.top.conf` |
| 问答不流式、一次性出全文 | nginx 缺少 `proxy_buffering off`，或响应头缺 `X-Accel-Buffering: no` |
| 登录后刷新掉登录 | 浏览器禁用了 localStorage，或 `JWT_SECRET` 被改动导致旧令牌失效 |
| 收藏按钮提示未登录 | `GET /api/favorites/ids` 返回 401，确认 `Authorization` 头是否带上 |
| 数据库被写坏 | 停服务 → 备份 `data/*.sqlite*` → `reset-demo-data.sh` 重建 |
| HTTPS 证书续期 | `certbot renew --dry-run`；`systemctl list-timers certbot.timer` |
