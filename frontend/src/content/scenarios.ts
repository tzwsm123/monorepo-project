/** 后端资深业务场景卡片的数据结构 */
export type Scenario = {
  /** 锚点 id，用于页内跳转 */
  id: string
  /** 场景标题（出问题的一句话） */
  title: string
  /** 分类标签，如「幂等」「越权」 */
  tag: string
  /** 线上常见现象 */
  symptom: string
  /** 根因说明 */
  why: string
  /** 常见错误应对 */
  wrong: string
  /** 推荐处理方案 */
  approach: string
  /** 下方代码块的文件/场景标签 */
  codeLabel: string
  /** 示意代码（教学用，未必已在本仓库实现） */
  code: string
  /** 落地检查清单条目 */
  checklist: string[]
}

/** 后端资深常见业务坑 + 处理思路（示意代码偏 Nest / MySQL / 服务端） */
export const scenarios: Scenario[] = [
  {
    id: 'idempotent',
    title: '同一写请求打两次 → 订单 / 文章建了两份',
    tag: '幂等',
    symptom:
      '支付回调重放、客户端超时重试、网关重试，库里出现两条业务含义相同的记录。',
    why: 'HTTP POST 默认不是幂等的。后端若每次都 INSERT，网络「至少一次送达」就会翻倍。',
    wrong: '只指望调用方「别点两次」；没有服务端唯一约束与幂等记录。',
    approach:
      '要求调用方带 Idempotency-Key（或业务单号）；服务端幂等表 + (userId, key) 唯一索引；命中则直接返回首次结果。',
    codeLabel: '幂等键示意（Nest + 唯一约束）',
    code: `// 请求头：Idempotency-Key: <调用方生成，重试时复用>
const key = req.headers['idempotency-key']
const exists = await idemRepo.findOne({ where: { key, userId } })
if (exists) return exists.response

return this.dataSource.transaction(async (manager) => {
  const article = await manager.save(Article, { ... })
  await manager.save(IdempotencyRecord, {
    key, userId, response: article,
  })
  return article
})
// DB: UNIQUE(user_id, idem_key) 防止并发双插`,
    checklist: [
      '支付、下单、创建类接口优先做幂等',
      '幂等键由调用方生成并在重试时复用',
      '用唯一约束兜底，不只靠「先查再插」',
    ],
  },
  {
    id: 'conflict',
    title: '两路并发更新同一行，后写覆盖先写（丢更新）',
    tag: '并发冲突',
    symptom: 'A、B 都基于旧版本更新；B 后提交，A 的修改被静默盖掉。',
    why: '典型「读-改-写」无版本校验：最后一次 UPDATE 赢。',
    wrong: '只靠业务层「感觉不会同时改」；更新条件只有 id。',
    approach:
      '乐观锁：version 字段，UPDATE … WHERE id=? AND version=?；affected=0 返回 409。热点行可用 SELECT … FOR UPDATE。',
    codeLabel: '乐观锁示意（TypeORM）',
    code: `// Entity
@VersionColumn()
version: number

// Service
const result = await this.articlesRepo.update(
  { id, version: dto.version },
  { title: dto.title, content: dto.content },
)
if (!result.affected) {
  throw new ConflictException('内容已被他人更新，请重新拉取后再改')
}
// 约定：写接口 body 必须带当前 version；冲突用 HTTP 409`,
    checklist: [
      '共享资源更新加 version / updatedAt 条件',
      '冲突返回 409，调用方应重新读取后再写',
      '极端热点可悲观锁，但要注意锁时长与死锁',
    ],
  },
  {
    id: 'authz',
    title: '有合法 JWT 就能改别人的资源（鉴权 ≠ 授权）',
    tag: '越权',
    symptom: '把 URL 里的 id 改成他人资源 id，PUT/DELETE 仍然 200。',
    why: 'JwtAuthGuard 只证明身份，不证明「能不能动这条数据」。',
    wrong: '以为挂了全局 Guard 就安全；Service 里只按 id 更新。',
    approach:
      '写操作在 Service 做资源归属或角色校验；列表查询也要带作用域（authorId / tenantId）。',
    codeLabel: '所有权校验示意',
    code: `async update(id: number, dto: UpdateArticleDto, userId: number) {
  const article = await this.findOne(id)
  if (article.author.id !== userId) {
    throw new ForbiddenException('只能改自己的文章')
  }
  // …再更新
}

// 多租户 / 按用户隔离的列表查询同样要带 authorId 条件`,
    checklist: [
      '所有写接口做资源级鉴权',
      '安全边界在服务端，不在客户端 UI',
      '管理端用 RBAC；普通用户用归属校验',
    ],
  },
  {
    id: 'nplus1',
    title: '列表接口越来越慢：N+1 查询',
    tag: '查询性能',
    symptom: '50 条列表日志里出现 1 次主查 + 50 次关联查，RT 飙升。',
    why: '循环或懒加载对每条记录再打库，往返次数随 N 线性增长。',
    wrong: '先加机器、先加缓存，却不数 SQL 次数。',
    approach:
      'QueryBuilder join 一次取出；或批量 IN 查询 / DataLoader；禁止循环 findOne。',
    codeLabel: '一次取出关联（本项目已接近）',
    code: `const qb = this.articlesRepo
  .createQueryBuilder('article')
  .leftJoinAndSelect('article.author', 'author')
  .leftJoinAndSelect('article.tags', 'tags')
// ❌ 别这样：
// for (const a of articles) await userRepo.findOneBy({ id: a.authorId })`,
    checklist: [
      '打开 TypeORM logging / 慢查询，先数 SQL',
      '列表接口明确 join 需要的关联',
      'DTO/序列化只返回必要字段，减小载荷',
    ],
  },
  {
    id: 'pagination',
    title: '深分页又慢又不准（大 OFFSET）',
    tag: '分页',
    symptom: '`page` 很大时扫描成本高；写入频繁时还会跳页、重复行。',
    why: 'OFFSET 要跳过大量行；页码分页在持续写入下本身不稳定。',
    wrong: '无限加大 pageSize；或用深分页硬扛全表导出。',
    approach:
      '后台浅页用 OFFSET；信息流/导出用游标（afterId）；大数据导出异步任务。',
    codeLabel: '游标分页示意',
    code: `// GET /articles?afterId=12345&limit=20
qb.where('article.id < :afterId', { afterId })
  .orderBy('article.id', 'DESC')
  .take(limit)

return {
  items,
  nextCursor: items.at(-1)?.id ?? null,
}`,
    checklist: [
      '限制最大 pageSize（如 50～100）',
      '深翻页 / 无限流优先游标',
      '导出走任务队列，避免同步拖百万行',
    ],
  },
  {
    id: 'soft-unique',
    title: '软删除后唯一键仍占用，无法重新注册',
    tag: '软删 + 唯一约束',
    symptom: '用户软删注销后，新人用同一邮箱注册报 Duplicate entry。',
    why: 'UNIQUE(email) 仍占用已软删行的值。',
    wrong: '一律硬删导致无法审计；或业务上禁止「同邮箱再注册」却没写进规则。',
    approach:
      '软删时改写邮箱/用户名释放唯一键；或使用「仅未删除行唯一」的部分索引（视 MySQL/版本选型）。',
    codeLabel: '释放唯一键示意',
    code: `async softDeleteUser(user: User) {
  await this.usersRepo.save({
    ...user,
    email: \`deleted_\${user.id}_\${Date.now()}@invalid.local\`,
    username: \`deleted_\${user.id}_\${Date.now()}\`,
  })
  await this.usersRepo.softRemove(user)
}`,
    checklist: [
      '软删字段与唯一约束一起设计',
      '注销后原账号是否可重注册要写进产品规则',
      '需要审计时保留映射，而不是裸 UNIQUE 卡死',
    ],
  },
  {
    id: 'partial-batch',
    title: '批量接口：全成全败，还是允许部分成功？',
    tag: '批量语义',
    symptom: '一次导入 100 条，第 37 条失败。产品要「整批回滚」或「成功留下、失败列表返回」。',
    why: '两种语义都合法，但必须在接口契约里定死，否则调用方无法处理。',
    wrong: '静默跳过失败行；或事务已回滚却返回 200 空成功。',
    approach:
      '原子批量：transaction，失败抛错整批回滚（本项目 batch）。部分成功：逐条处理，响应带 success[] + errors[]。',
    codeLabel: '两种语义对比',
    code: `// A. 原子（本项目 createManyInTransaction）
await dataSource.transaction(async (m) => { /* 全成或抛错 */ })

// B. 部分成功
const success = [], errors = []
for (const [i, item] of items.entries()) {
  try {
    success.push(await this.create(item, userId))
  } catch (e) {
    errors.push({ index: i, message: e.message })
  }
}
return { success, errors }
// Swagger 写清：调用方必须分别处理两段结果`,
    checklist: [
      '文档写清失败策略（原子 / 部分成功）',
      '响应结构区分 success 与 errors',
      '支付类默认原子；导入类常允许部分成功',
    ],
  },
  {
    id: 'upload-sec',
    title: '上传接口被当成免费网盘 / 落盘踩点',
    tag: '上传安全',
    symptom: '超大文件打满磁盘；可执行内容改后缀绕过；文件名含 `../` 试图写越界路径。',
    why: '上传是重 I/O、可被滥用的入口；只信扩展名等于没校验。',
    wrong: '只检查 originalname 是否以 .png 结尾。',
    approach:
      '限制大小与 MIME；UUID 重命名；固定上传根目录；生产改对象存储；接口鉴权 + 限流。',
    codeLabel: '上传加固示意',
    code: `const MAX = 2 * 1024 * 1024
const ALLOW = new Set(['image/jpeg', 'image/png', 'image/webp'])

if (file.size > MAX) throw new BadRequestException('文件过大')
if (!ALLOW.has(file.mimetype)) throw new BadRequestException('类型不允许')

const ext = mimeToExt(file.mimetype) // 由 MIME 决定，不信原名
const name = \`\${randomUUID()}\${ext}\`
const dest = path.join(UPLOAD_ROOT, name)
await fs.writeFile(dest, file.buffer)
return { url: \`/uploads/\${name}\` }`,
    checklist: [
      '大小 + MIME + 重命名三件套',
      '生产优先对象存储（OSS/S3）',
      '上传接口必须登录 + 限流',
    ],
  },
  {
    id: 'token-refresh',
    title: 'Access Token 要短，又不能靠「超长 JWT」混日子',
    tag: '鉴权续期',
    symptom:
      'access 太短则接口大面积 401；太长则泄露窗口巨大。单一长期 JWT 几乎无法吊销。',
    why: '纯 JWT 无状态，难以作废「尚未过期」的票；业务需要短期凭证 + 可续期。',
    wrong: '把单一 JWT 设成 30 天；refresh 只验签名、不做轮换与重放检测。',
    approach:
      '短 access + 可吊销的长 refresh（落库/Redis）。刷新时轮换；检测到旧 refresh 重用则整链登出。',
    codeLabel: '后端刷新 / 轮换示意',
    code: `// POST /auth/refresh { refreshToken }
async refresh(raw: string) {
  const hashed = sha256(raw)
  const row = await this.refreshRepo.findOne({ where: { tokenHash: hashed } })
  if (!row || row.expiresAt < new Date() || row.revoked) {
    throw new UnauthorizedException('refresh 无效')
  }

  row.revoked = true
  await this.refreshRepo.save(row)

  const accessToken = this.jwt.sign(
    { sub: row.userId, username: row.username },
    { expiresIn: '15m' },
  )
  const nextRefresh = randomToken()
  await this.refreshRepo.save({
    userId: row.userId,
    tokenHash: sha256(nextRefresh),
    expiresAt: addDays(30),
  })
  return { accessToken, refreshToken: nextRefresh }
}
// 若已 revoked 的 refresh 再被使用 → 视为盗用，吊销该用户全部 refresh`,
    checklist: [
      'access 短、refresh 长且服务端可吊销',
      '刷新必须轮换；重放检测要整链失效',
      '刷新接口限流，必要时绑定设备指纹',
    ],
  },
  {
    id: 'oversell',
    title: '库存 / 名额超卖（并发扣减）',
    tag: '库存一致性',
    symptom: '库存显示剩 1，两笔下单都成功，变成 -1。',
    why: '读库存 → 判断 >0 → 扣减，非原子，并发下都通过判断。',
    wrong: '只在入口层判断售罄；先下单再异步扣减且无补偿。',
    approach:
      '原子 SQL：`UPDATE … SET stock=stock-1 WHERE id=? AND stock>0`，看 affectedRows；与下单同事务。',
    codeLabel: '原子扣库存',
    code: `const r = await manager.query(
  'UPDATE sku SET stock = stock - 1 WHERE id = ? AND stock > 0',
  [skuId],
)
if (r.affectedRows === 0) {
  throw new BadRequestException('已售罄')
}
await manager.save(Order, { skuId, userId, ... })`,
    checklist: [
      '扣减条件写进 WHERE，依赖 affectedRows',
      '下单与扣库存同一事务',
      '超高并发可上缓存预减 + 对账',
    ],
  },
  {
    id: 'cache',
    title: '库已更新，缓存仍返回旧数据',
    tag: '缓存一致性',
    symptom: '更新成功后 Redis/本地缓存仍是旧值，过一会才变。',
    why: '读路径上了缓存，写路径忘了失效对应 key。',
    wrong: '「先删缓存再写库」在并发下也可能脏读回填；或 key 设计过于粗糙。',
    approach:
      'Cache Aside：先写库再删缓存；短 TTL 兜底；列表 key 带筛选条件/版本。',
    codeLabel: 'Cache Aside 示意',
    code: `async updateArticle(id, dto) {
  const saved = await this.articlesRepo.save({ id, ...dto })
  await redis.del(\`article:\${id}\`)
  return saved
}

async getArticle(id) {
  const cached = await redis.get(\`article:\${id}\`)
  if (cached) return JSON.parse(cached)
  const fresh = await this.articlesRepo.findOneByOrFail({ id })
  await redis.set(\`article:\${id}\`, JSON.stringify(fresh), 'EX', 60)
  return fresh
}`,
    checklist: [
      '先确认要不要缓存；正确性优先',
      '更新路径必须失效对应 key',
      '监控命中率与脏读投诉',
    ],
  },
  {
    id: 'side-effect',
    title: '主事务成功了，发邮件 / 扣积分却失败',
    tag: '副作用与最终一致',
    symptom: '订单已提交，后续发邮件抛错；或邮件已发但订单回滚，出现幽灵通知。',
    why: '外部 IO 不能可靠放进同一个本地 DB 事务。',
    wrong: '巨型事务里嵌套调 HTTP；失败策略与用户已感知状态不一致。',
    approach:
      '本地事务只提交业务事实；副作用走 Outbox / 队列，消费者幂等重试。',
    codeLabel: 'Outbox 示意',
    code: `await dataSource.transaction(async (m) => {
  const order = await m.save(Order, { ... })
  await m.save(Outbox, {
    type: 'order.created',
    payload: { orderId: order.id, email },
  })
})
// worker 扫 Outbox → 发邮件 → 标记 sent
// 邮件服务按 orderId 幂等，避免重复发送`,
    checklist: [
      '本地事务只保证库内事实',
      '外部调用异步 + 可重试 + 幂等',
      '对账任务兜住最终一致性',
    ],
  },
  {
    id: 'rate-limit',
    title: '登录 / 验证码 / 开放接口被刷爆',
    tag: '限流与防刷',
    symptom: '短时间海量请求打满 CPU/DB；撞库、刷短信费用。',
    why: '公开或半公开接口没有配额；单机也扛不住突发。',
    wrong: '只靠扩容；没有按 IP/用户/设备维度的限制与熔断。',
    approach:
      '网关或应用层令牌桶/滑动窗口；登录失败次数锁定；验证码与敏感接口单独配额。',
    codeLabel: '应用层滑动窗口示意',
    code: `// 伪代码：每 userId 每分钟最多 60 次
const key = \`rl:api:\${userId}:\${minuteBucket}\`
const n = await redis.incr(key)
if (n === 1) await redis.expire(key, 60)
if (n > 60) throw new TooManyRequestsException('请求过于频繁')

// 登录失败：连续 5 次锁定 15 分钟（按 username + IP）`,
    checklist: [
      '按接口风险分级限流',
      '登录/验证码单独策略与告警',
      '超限返回 429，并打可观测指标',
    ],
  },
]

export function scenarioById(id: string) {
  return scenarios.find((s) => s.id === id)
}
