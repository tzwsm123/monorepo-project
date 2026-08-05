<template>
  <section class="page">
    <header class="page-head">
      <p class="eyebrow">第 04 章</p>
      <h1>后端怎么写接口</h1>
      <p class="lede">
        写接口不是「一个函数搞定一切」。Nest 习惯拆成：门牌（Controller）→ 表格规则（DTO）→
        干活（Service）。
      </p>
    </header>

    <DocCallout title="傻子版配方" tone="dumb">
      <p>
        想新做一个「创建文章」接口？复制这三步：① Controller 声明路由；② DTO
        规定前端必须传啥；③ Service 里调用仓库保存。别把 SQL 直接写在 Controller 里。
      </p>
    </DocCallout>

    <div class="doc-section">
      <h2>第 1 刀：Controller = 门牌</h2>
      <p>
        只负责「这是哪个 URL、从哪取参数、交给谁」。尽量薄。
      </p>
      <CodeBlock
        label="backend/src/modules/articles/articles.controller.ts"
        :code="controllerCode"
      />
      <ul class="plain-list">
        <li><code>@Body()</code>：读 JSON 身体</li>
        <li><code>@CurrentUser()</code>：从 JWT 里取出当前用户（自定义装饰器）</li>
        <li><code>@Public()</code>：列表/详情允许游客看</li>
        <li>真正干活的是 <code>articlesService.xxx</code></li>
      </ul>
    </div>

    <div class="doc-section">
      <h2>第 2 刀：DTO = 表格规则</h2>
      <p>
        DTO（Data Transfer Object）= 「前端允许传给我的字段清单 + 校验」。配合全局
        ValidationPipe，写错直接 400，进不了 Service。
      </p>
      <CodeBlock
        label="backend/src/modules/articles/dto/article.dto.ts"
        :code="dtoCode"
      />
      <DocCallout title="前端类比" tone="info">
        <p>
          很像 Element Plus 表单的 <code>rules</code>。但这里是服务端强制：别人用 Postman
          乱传也过不了。
        </p>
      </DocCallout>
    </div>

    <div class="doc-section">
      <h2>第 3 刀：Service = 业务</h2>
      <p>在这里组合「找标签、拼作者、保存文章」。</p>
      <CodeBlock
        label="backend/src/modules/articles/articles.service.ts · create"
        :code="serviceCode"
      />
    </div>

    <div class="doc-section">
      <h2>新接口 checklist（照着抄）</h2>
      <ol class="plain-list">
        <li>在对应 Module 里确保 Controller / Service / Entity 已注册</li>
        <li>写 DTO（字段 + <code>class-validator</code> 装饰器）</li>
        <li>Controller 加方法：定 HTTP 动词、路径、要不要 <code>@Public()</code></li>
        <li>Service 实现逻辑，返回普通对象/实体</li>
        <li>打开 Swagger <code>/docs</code> 点一下验证</li>
        <li>前端 <code>http.xxx</code> 对接</li>
      </ol>
    </div>

    <div class="doc-section">
      <h2>常见坑</h2>
      <ul class="plain-list">
        <li>忘了 <code>@Public()</code> → 游客接口 401</li>
        <li>DTO 没写装饰器 → 校验不生效，脏数据进库</li>
        <li>在 Controller 里写复杂逻辑 → 难测、难复用</li>
        <li>返回值自己再包一层 <code>{ code, data }</code> → 会被拦截器再包一次</li>
      </ul>
    </div>

    <DocPager />
  </section>
</template>

<script setup lang="ts">
import CodeBlock from '../../components/doc/CodeBlock.vue'
import DocCallout from '../../components/doc/DocCallout.vue'
import DocPager from '../../components/doc/DocPager.vue'

const controllerCode = `@ApiTags('articles')
@ApiBearerAuth()
@Controller('articles')
export class ArticlesController {
  constructor(private readonly articlesService: ArticlesService) {}

  @Post()
  create(
    @Body() dto: CreateArticleDto,
    @CurrentUser() user: { userId: number },
  ) {
    return this.articlesService.create(dto, user.userId)
  }

  @Public()
  @Get()
  list(@Query() query: PageQueryDto) {
    return this.articlesService.findPage(query)
  }
}`

const dtoCode = `export class CreateArticleDto {
  @ApiProperty({ example: 'NestJS 入门' })
  @IsString()
  @MinLength(2)
  title: string

  @ApiProperty({ example: '这是正文…' })
  @IsString()
  @MinLength(1)
  content: string

  @ApiPropertyOptional({ example: ['nestjs', 'mysql'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tagNames?: string[]
}`

const serviceCode = `async create(dto: CreateArticleDto, authorId: number) {
  const tags = await this.tagsService.findOrCreateMany(dto.tagNames ?? [])
  const article = this.articlesRepo.create({
    title: dto.title,
    content: dto.content,
    author: { id: authorId } as User,
    tags,
  })
  return this.articlesRepo.save(article) // 这里才会真正写库
}`
</script>
