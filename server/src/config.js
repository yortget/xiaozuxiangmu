import { fileURLToPath } from 'node:url'
import { dirname, join, resolve } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
/** server/ 目录（package.json 所在层） */
export const serverRoot = resolve(here, '..')

const env = process.env
const isProduction = env.NODE_ENV === 'production'

/**
 * 运行配置集中在此处，所有值都可以用环境变量覆盖，
 * 部署时由 systemd 的 Environment= 注入（见 deploy/zijinkuangye-api.service）。
 */
export const config = {
  version: '1.0.0',
  env: env.NODE_ENV || 'development',
  isProduction,
  port: Number(env.PORT || 8090),
  host: env.HOST || '127.0.0.1',
  /** nginx 会把 /zijinkuangye/api/ 反代到本服务，本服务内部始终挂在 /api 下 */
  apiPrefix: '/api',
  dbPath: env.DB_PATH ? resolve(env.DB_PATH) : join(serverRoot, 'data', 'zijinkuangye.sqlite'),
  /** 知识源 JSON：最初入库用的语料快照 */
  corpusPath: env.CORPUS_PATH ? resolve(env.CORPUS_PATH) : join(serverRoot, 'data', 'knowledge', 'complianceDocs.json'),
  jwtSecret: env.JWT_SECRET || 'zijinkuangye-dev-secret-please-change',
  jwtSecretFromEnv: Boolean(env.JWT_SECRET),
  tokenTtlSeconds: Number(env.TOKEN_TTL_SECONDS || 60 * 60 * 12),
  /** 允许跨域的来源；同源部署留空即可 */
  corsOrigin: env.CORS_ORIGIN || '',
  deepseek: {
    endpoint: env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com/chat/completions',
    apiKey: env.DEEPSEEK_API_KEY || '',
    defaultModel: env.DEEPSEEK_MODEL || 'deepseek-chat',
    timeoutMs: Number(env.DEEPSEEK_TIMEOUT_MS || 90_000),
  },
  rag: {
    maxSources: Number(env.RAG_MAX_SOURCES || 5),
  },
  /** 单 IP 每分钟允许的敏感请求数 */
  rateLimit: {
    auth: Number(env.RATE_LIMIT_AUTH || 20),
    chat: Number(env.RATE_LIMIT_CHAT || 20),
  },
}

if (isProduction && !config.jwtSecretFromEnv) {
  console.warn('[config] 生产环境建议通过 JWT_SECRET 环境变量提供独立的签名密钥')
}
