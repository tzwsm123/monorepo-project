<template>
  <section class="page">
    <header class="page-head">
      <p class="eyebrow">第 03 章</p>
      <h1>请求怎么进 Nest</h1>
      <p class="lede">
        请求撞到后端大门时，不会立刻跑到你的业务函数。门口有一串「安检」：跨域、全局前缀、校验、鉴权、再进 Controller。
      </p>
    </header>

    <DocCallout title="傻子版" tone="dumb">
      <p>
        把 Nest 想成写字楼：保安（Guard）看你有没有工牌；前台（ValidationPipe）检查表格有没有填错；再告诉你去几楼哪个房间（Controller 路由）。
      </p>
    </DocCallout>

    <PathMap :nodes="nodes" active="gate" />

    <div class="doc-section">
      <h2>步骤 A：应用启动时挂上全局规则</h2>
      <p>一切从 <code>backend/src/main.ts</code> 的 <code>bootstrap()</code> 开始：</p>
      <CodeBlock label="backend/src/main.ts（关键片段）" :code="mainCode" />
      <ul class="plain-list">
        <li><code>setGlobalPrefix('api')</code>：所有接口都以 <code>/api</code> 开头</li>
        <li>
          <code>ValidationPipe</code>：自动按 DTO 校验；多余字段直接拒绝（防乱传）
        </li>
        <li>
          <code>TransformInterceptor</code>：成功时统一包成
          <code>{ code: 0, data }</code>
        </li>
        <li><code>SwaggerModule</code>：生成 <code>/docs</code> 给人点着试</li>
      </ul>
    </div>

    <div class="doc-section">
      <h2>步骤 B：全局 JWT 守卫（默认要登录）</h2>
      <p>
        在 <code>AppModule</code> 里注册了全局 <code>JwtAuthGuard</code>：
        <strong>默认所有接口都要带 token</strong>。只有贴了
        <code>@Public()</code> 的才放行。
      </p>
      <CodeBlock label="backend/src/app.module.ts（片段）" :code="appModuleCode" />
      <CodeBlock
        label="backend/src/modules/auth/jwt-auth.guard.ts"
        :code="guardCode"
      />
      <DocCallout title="和前端路由守卫像不像？" tone="ok">
        <p>
          很像 Vue Router 的 <code>beforeEach</code>。区别是：这道门在服务器上，前端伪造「已登录」骗不了它——它只认合法 JWT。
        </p>
      </DocCallout>
    </div>

    <div class="doc-section">
      <h2>步骤 C：接到后如何找到「房间」</h2>
      <p>
        Nest 看 HTTP 方法和路径，匹配到某个 Controller 方法。例如：
      </p>
      <CodeBlock
        label="路由匹配示意"
        :code="routeMatch"
      />
    </div>

    <div class="doc-section">
      <h2>步骤 D：统一响应长什么样</h2>
      <CodeBlock
        label="backend/src/common/interceptors/transform.interceptor.ts"
        :code="interceptorCode"
      />
    </div>

    <DocPager />
  </section>
</template>

<script setup lang="ts">
import CodeBlock from '../../components/doc/CodeBlock.vue'
import DocCallout from '../../components/doc/DocCallout.vue'
import DocPager from '../../components/doc/DocPager.vue'
import PathMap from '../../components/doc/PathMap.vue'

const nodes = [
  { id: 'arrive', title: 'HTTP 到达 :3000', desc: 'Vite 代理或直连' },
  { id: 'gate', title: '大门安检', desc: 'CORS / prefix / Pipe / Guard（本章）' },
  { id: 'ctrl', title: 'Controller', desc: '下一章' },
  { id: 'svc', title: 'Service → DB', desc: '再往后' },
]

const mainCode = `const app = await NestFactory.create(AppModule)

app.enableCors({ origin: ['http://localhost:5173'] })
app.setGlobalPrefix('api')

app.useGlobalPipes(
  new ValidationPipe({
    whitelist: true,           // 丢掉 DTO 没声明的字段
    transform: true,           // 字符串数字等自动转换
    forbidNonWhitelisted: true // 多传字段直接 400
  }),
)
app.useGlobalInterceptors(new TransformInterceptor())
app.useGlobalFilters(new HttpExceptionFilter())

SwaggerModule.setup('docs', app, document)
await app.listen(process.env.PORT || 3000)`

const appModuleCode = `providers: [
  {
    provide: APP_GUARD,
    useClass: JwtAuthGuard, // 全局默认要登录
  },
]`

const guardCode = `canActivate(context: ExecutionContext) {
  const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
    context.getHandler(),
    context.getClass(),
  ])
  if (isPublic) return true // 贴了 @Public() 就放行
  return super.canActivate(context) // 否则验 JWT
}`

const routeMatch = `POST /api/articles
        ↓
@Controller('articles') + @Post()
        ↓
ArticlesController.create(dto, user)`

const interceptorCode = `intercept(_context, next) {
  return next.handle().pipe(
    map((data) => ({
      code: 0,
      message: 'ok',
      data,
      timestamp: new Date().toISOString(),
    })),
  )
}`
</script>
