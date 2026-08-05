<template>
  <section class="page">
    <header class="page-head">
      <p class="eyebrow">第 05 章</p>
      <h1>后端怎么跟 MySQL 说话</h1>
      <p class="lede">
        Service 不手写一大段 SQL（学习项目里）。它操作「Entity 类」，TypeORM
        帮你翻译成 SQL。你要搞清：类 ↔ 表、Repository ↔ 增删改查。
      </p>
    </header>

    <DocCallout title="傻子版" tone="dumb">
      <p>
        Entity = 一张表的说明书（有哪些列）。Repository =
        操作这张表的遥控器（save / find / softRemove）。你按遥控器，TypeORM 去跟 MySQL
        讲方言（SQL）。
      </p>
    </DocCallout>

    <PathMap :nodes="nodes" active="orm" />

    <div class="doc-section">
      <h2>步骤 A：先连上数据库</h2>
      <p>
        <code>AppModule</code> 里用环境变量连 MySQL。学习模式开了
        <code>synchronize: true</code>：改 Entity 会自动改表（生产别这样）。
      </p>
      <CodeBlock label="backend/src/app.module.ts · TypeORM" :code="typeormCode" />
      <CodeBlock label="backend/.env.example" :code="envCode" />
    </div>

    <div class="doc-section">
      <h2>步骤 B：Entity = 表结构</h2>
      <CodeBlock
        label="backend/src/modules/articles/article.entity.ts"
        :code="entityCode"
      />
      <ul class="plain-list">
        <li><code>@Entity('articles')</code> → 表名 articles</li>
        <li><code>@Column</code> → 普通列</li>
        <li><code>@ManyToOne</code> → 多篇文章属于一个用户（外键）</li>
        <li><code>@ManyToMany + @JoinTable</code> → 文章和标签多对多，中间表</li>
        <li><code>@DeleteDateColumn</code> → 软删除：删了只写时间，行还在</li>
      </ul>
    </div>

    <div class="doc-section">
      <h2>步骤 C：Repository 增删改查</h2>
      <p>Service 构造函数注入仓库：</p>
      <CodeBlock label="注入 Repository" :code="injectCode" />
      <p>保存 ≈ INSERT / UPDATE：</p>
      <CodeBlock label="save" :code="saveCode" />
      <p>列表查询常用 QueryBuilder（方便拼 WHERE / ORDER / 分页）：</p>
      <CodeBlock label="findPage 片段" :code="qbCode" />
      <DocCallout title="它大概会变成什么样的 SQL？" tone="info">
        <p>示意（不是精确输出）：</p>
      </DocCallout>
      <CodeBlock label="SQL 示意" :code="sqlCode" />
    </div>

    <div class="doc-section">
      <h2>步骤 D：软删除</h2>
      <CodeBlock label="softRemove" :code="softCode" />
      <p class="muted">
        之后默认 <code>find</code> 会自动排除 <code>deletedAt</code> 不为空的行——像进了回收站。
      </p>
    </div>

    <div class="doc-section">
      <h2>步骤 E：事务（要么全成，要么全败）</h2>
      <CodeBlock label="dataSource.transaction" :code="txCode" />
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
  { id: 'svc', title: 'Service 决定要干什么', desc: '上一章' },
  { id: 'orm', title: 'TypeORM', desc: 'Entity / Repository（本章）' },
  { id: 'sql', title: '生成 SQL', desc: 'INSERT / SELECT / UPDATE…' },
  { id: 'mysql', title: 'MySQL 落盘', desc: '真正存到磁盘上的表' },
]

const typeormCode = `TypeOrmModule.forRootAsync({
  inject: [ConfigService],
  useFactory: (config: ConfigService) => ({
    type: 'mysql',
    host: config.get('DB_HOST', '127.0.0.1'),
    port: Number(config.get('DB_PORT', 3306)),
    username: config.get('DB_USER'),
    password: config.get('DB_PASSWORD'),
    database: config.get('DB_NAME'),
    entities: [User, Article, Tag],
    synchronize: true, // 学习用；生产请改 migration
  }),
})`

const envCode = `DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=你的密码
DB_NAME=nest_learning`

const entityCode = `@Entity('articles')
export class Article {
  @PrimaryGeneratedColumn()
  id: number

  @Column({ length: 200 })
  title: string

  @Column({ type: 'text' })
  content: string

  @ManyToOne(() => User, (user) => user.articles, { eager: true })
  author: User

  @ManyToMany(() => Tag, (tag) => tag.articles, { eager: true, cascade: true })
  @JoinTable({ name: 'article_tags' })
  tags: Tag[]

  @DeleteDateColumn()
  deletedAt?: Date | null
}`

const injectCode = `constructor(
  @InjectRepository(Article)
  private readonly articlesRepo: Repository<Article>,
) {}`

const saveCode = `const article = this.articlesRepo.create({ title, content, author, tags })
return this.articlesRepo.save(article)`

const qbCode = `const qb = this.articlesRepo
  .createQueryBuilder('article')
  .leftJoinAndSelect('article.author', 'author')
  .leftJoinAndSelect('article.tags', 'tags')

if (query.keyword) {
  qb.andWhere('(article.title LIKE :kw OR article.content LIKE :kw)', {
    kw: \`%\${query.keyword}%\`,
  })
}
qb.orderBy('article.createdAt', 'DESC')
qb.skip((page - 1) * pageSize).take(pageSize)
const [items, total] = await qb.getManyAndCount()`

const sqlCode = `SELECT article.*, author.*, tags.*
FROM articles article
LEFT JOIN users author ON ...
LEFT JOIN article_tags ... LEFT JOIN tags ...
WHERE article.deletedAt IS NULL
  AND (article.title LIKE '%nest%' OR article.content LIKE '%nest%')
ORDER BY article.createdAt DESC
LIMIT 10 OFFSET 0;`

const softCode = `await this.articlesRepo.softRemove(article)
// 等价于 UPDATE articles SET deletedAt = NOW() WHERE id = ?`

const txCode = `return this.dataSource.transaction(async (manager) => {
  const created = []
  for (const item of items) {
    const article = manager.create(Article, { ... })
    created.push(await manager.save(article))
  }
  return created
  // 中途抛错 → 全部回滚，数据库像没发生过
})`
</script>
