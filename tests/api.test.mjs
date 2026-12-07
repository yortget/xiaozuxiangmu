// 后端接口契约测试：逐项验证 73 项断言（健康检查、检索、认证、收藏、采集、SSE 问答、错误处理）
// 运行前先启动后端：npm run api
//   npm run verify:api                                    # 默认 http://127.0.0.1:8090/api
//   npm run verify:api -- https://dongtaiwangzhan.top/zijinkuangye/api
const base = process.argv[2] || process.env.API_BASE || 'http://127.0.0.1:8090/api'
let pass = 0
let failed = 0
const problems = []

function check(name, condition, detail) {
  if (condition) {
    pass += 1
    console.log(`  ✔ ${name}`)
  } else {
    failed += 1
    problems.push(`${name} :: ${detail ?? ''}`)
    console.log(`  ✘ ${name}  ${detail ?? ''}`)
  }
}

async function json(path, options) {
  const response = await fetch(base + path, options)
  const text = await response.text()
  let body = null
  try {
    body = JSON.parse(text)
  } catch {
    body = { raw: text.slice(0, 200) }
  }
  return { status: response.status, body, headers: response.headers }
}

console.log(`\n=== 冒烟测试 @ ${base} ===\n`)

console.log('[1] 健康检查与元信息')
const health = await json('/health')
check('GET /health 返回 200', health.status === 200, health.status)
check('health.status = ok', health.body?.data?.status === 'ok', JSON.stringify(health.body?.data))
check('健康检查报告文献数 30', health.body?.data?.database?.documents === 30, health.body?.data?.database?.documents)

const meta = await json('/meta')
check('GET /meta 返回 200', meta.status === 200, meta.status)
const metaData = meta.body?.data
check('meta 表数量 >= 10', (metaData?.database?.tableCount ?? 0) >= 10, metaData?.database?.tableCount)
check('meta 返回接口清单', Array.isArray(metaData?.endpoints) && metaData.endpoints.length >= 20, metaData?.endpoints?.length)
check('documents 表 30 行', metaData?.database?.tables?.documents === 30, metaData?.database?.tables?.documents)

console.log('\n[2] 文本库检索')
const list = await json('/documents?pageSize=3&page=1')
check('GET /documents 200', list.status === 200, list.status)
check('返回 3 条', list.body?.data?.length === 3, list.body?.data?.length)
check('total = 30', list.body?.meta?.total === 30, list.body?.meta?.total)
check('文档带 keywords 数组', Array.isArray(list.body?.data?.[0]?.keywords) && list.body.data[0].keywords.length > 0)
check('文档带 analysisResult', Boolean(list.body?.data?.[0]?.analysisResult?.mainTopic))
check('分页 totalPages = 10', list.body?.meta?.totalPages === 10, list.body?.meta?.totalPages)

const search = await json('/documents?search=' + encodeURIComponent('数据跨境') + '&pageSize=10')
check('中文搜索有结果', search.body?.meta?.total > 0, `total=${search.body?.meta?.total}`)

const emptySearch = await json('/documents?search=' + encodeURIComponent('不存在的词zzz') + '&pageSize=10')
check('无结果搜索 total=0', emptySearch.body?.meta?.total === 0, emptySearch.body?.meta?.total)

const cat = await json('/documents?category=policy&pageSize=50')
check('分类 policy 有结果', cat.body?.meta?.total > 0, cat.body?.meta?.total)
check('policy 结果类型正确', cat.body.data.every((d) => d.sourceType.includes('政策') || d.sourceType === '法律法规'))

const high = await json('/documents?risk=2&pageSize=50')
check('仅高风险过滤生效', high.body.data.every((d) => d.riskLevel === '高'), high.body.data.map((d) => d.riskLevel).join(','))

const asc = await json('/documents?sort=asc&pageSize=5')
const dates = asc.body.data.map((d) => d.publishDate)
check('升序排序生效', JSON.stringify([...dates].sort()) === JSON.stringify(dates), dates.join(','))

const stats = await json('/documents/stats')
check('GET /documents/stats 200', stats.status === 200)
check('概览 total=30', stats.body?.data?.total === 30, stats.body?.data?.total)
check('概览 highRisk 数字', typeof stats.body?.data?.highRisk === 'number')

const categories = await json('/documents/categories')
check('分类 7 项', categories.body?.data?.length === 7, categories.body?.data?.length)
check('全部分类计数 30', categories.body?.data?.[0]?.count === 30, categories.body?.data?.[0]?.count)

const detail = await json('/documents/1')
check('GET /documents/1 200', detail.status === 200)
check('详情标题非空', Boolean(detail.body?.data?.title))
const missing = await json('/documents/9999')
check('不存在文献返回 404', missing.status === 404, missing.status)

console.log('\n[3] 关键词')
const keywords = await json('/keywords?limit=50')
check('GET /keywords 200', keywords.status === 200)
check('关键词 50 条', keywords.body?.data?.length === 50, keywords.body?.data?.length)
check('按出现次数降序', keywords.body.data[0].count >= keywords.body.data[1].count)
const firstName = keywords.body.data[0].name
const related = await json('/keywords/' + encodeURIComponent(firstName) + '/related')
check('关键词档案 200', related.status === 200)
check('档案关键词一致', related.body?.data?.keyword === firstName, related.body?.data?.keyword)
check('档案含风险分组', Boolean(related.body?.data?.riskLevels))

console.log('\n[4] 分析与地图')
const overview = await json('/analysis/overview')
const overviewData = overview.body?.data
check('GET /analysis/overview 200', overview.status === 200)
check('categories 非空', overviewData?.categories?.length > 0, overviewData?.categories?.length)
check('stages 非空', overviewData?.stages?.length > 0, overviewData?.stages?.length)
check('regions 非空', overviewData?.regions?.length > 0, overviewData?.regions?.length)
check('lowPercentage 0-100', overviewData?.lowPercentage >= 0 && overviewData?.lowPercentage <= 100, overviewData?.lowPercentage)

const regions = await json('/map/regions')
check('GET /map/regions 200', regions.status === 200)
check('地区总数与文献一致', regions.body?.data?.reduce((s, r) => s + r.count, 0) === 30)

console.log('\n[5] 认证与鉴权')
const badLogin = await json('/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ account: 'admin', password: 'wrong-password' }),
})
check('错误密码返回 401', badLogin.status === 401, badLogin.status)

const login = await json('/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ account: 'admin', password: 'Zijin@2026' }),
})
check('admin 登录成功', login.status === 200, `${login.status} ${login.body?.message}`)
const token = login.body?.data?.token
check('返回 JWT', typeof token === 'string' && token.split('.').length === 3)
check('返回角色 admin', login.body?.data?.user?.role === 'admin', login.body?.data?.user?.role)

const me = await json('/auth/me', { headers: { Authorization: 'Bearer ' + token } })
check('GET /auth/me 200', me.status === 200, me.status)
check('me.username = admin', me.body?.data?.username === 'admin', me.body?.data?.username)

const meAnonymous = await json('/auth/me')
check('未登录 /auth/me 返回 401', meAnonymous.status === 401, meAnonymous.status)

const suffix = Date.now().toString().slice(-6)
const register = await json('/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ username: 'test' + suffix, email: `test${suffix}@example.com`, password: 'Test@12345' }),
})
check('注册返回 201', register.status === 201, `${register.status} ${register.body?.message}`)
const dup = await json('/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ username: 'test' + suffix, email: `other${suffix}@example.com`, password: 'Test@12345' }),
})
check('重复用户名返回 409', dup.status === 409, dup.status)
const weak = await json('/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ username: 'weak' + suffix, email: `weak${suffix}@example.com`, password: '123' }),
})
check('弱密码被拒绝 400', weak.status === 400, weak.status)
const noToken = await json('/favorites')
check('未登录收藏返回 401', noToken.status === 401, noToken.status)

console.log('\n[6] 收藏')
const toggle1 = await json('/favorites/3/toggle', { method: 'POST', headers: { Authorization: 'Bearer ' + token } })
check('收藏成功', toggle1.body?.data?.favorited === true, JSON.stringify(toggle1.body))
const favList = await json('/favorites', { headers: { Authorization: 'Bearer ' + token } })
check('收藏列表包含 3 号', favList.body?.data?.some((item) => item.documentId === 3), JSON.stringify(favList.body?.data))
const toggle2 = await json('/favorites/3/toggle', { method: 'POST', headers: { Authorization: 'Bearer ' + token } })
check('再次点击取消收藏', toggle2.body?.data?.favorited === false)

console.log('\n[7] 采集任务')
const tasks = await json('/collection/tasks')
check('GET /collection/tasks 200', tasks.status === 200)
check('预置任务 4 条', tasks.body?.data?.length === 4, tasks.body?.data?.length)
check('任务统计含文献总数', tasks.body?.meta?.documents > 0, tasks.body?.meta?.documents)
const createTask = await json('/collection/tasks', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
  body: JSON.stringify({ name: '冒烟测试采集 ' + suffix, sourceChannel: '政策法规库' }),
})
check('新建采集任务 201', createTask.status === 201, `${createTask.status} ${createTask.body?.message}`)
const newTaskId = createTask.body?.data?.id
const runTask = await json(`/collection/tasks/${newTaskId}/run`, {
  method: 'POST',
  headers: { Authorization: 'Bearer ' + token },
})
check('执行采集成功', runTask.body?.data?.status === 'success', JSON.stringify(runTask.body?.data))
check('采集命中文献数 > 0', runTask.body?.data?.documentCount > 0, runTask.body?.data?.documentCount)

console.log('\n[8] AI 问答（SSE）')
const aiStatus = await json('/ai/status')
check('GET /ai/status 200', aiStatus.status === 200)
check('返回 keySource', ['server', 'client'].includes(aiStatus.body?.data?.keySource), aiStatus.body?.data?.keySource)
check('retrieval = server', aiStatus.body?.data?.retrieval === 'server')

const chatResponse = await fetch(base + '/ai/chat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
  body: JSON.stringify({ message: '海南自贸港对矿业企业有哪些税收优惠？' }),
})
check('POST /ai/chat 返回 200', chatResponse.status === 200, chatResponse.status)
check('Content-Type 是 event-stream', (chatResponse.headers.get('content-type') || '').includes('text/event-stream'), chatResponse.headers.get('content-type'))
const streamText = await chatResponse.text()
const events = streamText
  .split('\n\n')
  .map((block) => block.replace(/^data: /, '').trim())
  .filter(Boolean)
  .map((raw) => (raw === '[DONE]' ? raw : JSON.parse(raw)))
const sourcesEvent = events.find((event) => event && event.type === 'sources')
check('SSE 首帧返回检索来源', Boolean(sourcesEvent) && sourcesEvent.sources.length > 0, sourcesEvent?.sources?.length)
const errorEvent = events.find((event) => event && event.type === 'error')
check('无服务端 Key 时给出明确提示', !errorEvent || /API Key/.test(errorEvent.message), errorEvent?.message)

const sessions = await json('/ai/sessions', { headers: { Authorization: 'Bearer ' + token } })
check('GET /ai/sessions 200', sessions.status === 200, sessions.status)

console.log('\n[9] 错误处理')
const notFound = await json('/nope')
check('未知接口 404', notFound.status === 404, notFound.status)
check('404 使用统一格式', notFound.body?.code === 40400, JSON.stringify(notFound.body))
const badJson = await fetch(base + '/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: '{oops',
})
check('非法 JSON 返回 400', badJson.status === 400, badJson.status)

console.log('\n[10] 检索日志')
const hot = await json('/documents/hot-searches')
check('GET /documents/hot-searches 200', hot.status === 200)
check('检索词已落库', Array.isArray(hot.body?.data) && hot.body.data.length > 0, JSON.stringify(hot.body?.data?.slice(0, 3)))

console.log(`\n=== 结果：通过 ${pass}／失败 ${failed} ===`)
if (problems.length) {
  console.log('失败项：')
  problems.forEach((item) => console.log(' - ' + item))
}
process.exit(failed ? 1 : 0)
