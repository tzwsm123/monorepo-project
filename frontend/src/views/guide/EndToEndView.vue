<template>
  <section class="page">
    <header class="page-head">
      <p class="eyebrow">第 06 章</p>
      <h1>从头跟到尾：创建一篇文章</h1>
      <p class="lede">
        把前五章串成一条线。下面每一步都对应真实代码；文末可以登录后现场创建，对照返回结果。
      </p>
    </header>

    <DocCallout title="跟着念一遍" tone="dumb">
      <p>
        点按钮 → Axios 带 JWT 发 POST /api/articles → Nest Guard 验票 → DTO 验表格 →
        Service 找/建标签 → Repository.save → MySQL INSERT → 拦截器包 JSON → 前端拿到文章对象。
      </p>
    </DocCallout>

    <PathMap :nodes="nodes" :active="activeStep" />

    <div class="doc-section">
      <h2>① 前端发出</h2>
      <CodeBlock label="页面调用" :code="step1" />
    </div>

    <div class="doc-section">
      <h2>② Vite 代理到 Nest</h2>
      <CodeBlock label="路径" :code="step2" />
    </div>

    <div class="doc-section">
      <h2>③ Guard + DTO</h2>
      <CodeBlock label="安检" :code="step3" />
    </div>

    <div class="doc-section">
      <h2>④ Controller → Service</h2>
      <CodeBlock label="门牌把活交给厨房" :code="step4" />
    </div>

    <div class="doc-section">
      <h2>⑤ TypeORM → MySQL</h2>
      <CodeBlock label="落库（概念）" :code="step5" />
    </div>

    <div class="doc-section">
      <h2>⑥ 响应回前端</h2>
      <CodeBlock label="包装后的 JSON" :code="step6" />
    </div>

    <div class="live-panel">
      <h3>现场实操</h3>
      <p class="muted">
        需要先登录（实验室 → 鉴权）。未登录会 401，正好验证 Guard。
      </p>
      <div class="toolbar mt">
        <el-input v-model="form.title" placeholder="标题" style="max-width: 200px" />
        <el-input v-model="form.content" placeholder="正文" style="max-width: 260px" />
        <el-input
          v-model="form.tags"
          placeholder="标签，逗号分隔"
          style="max-width: 180px"
        />
        <el-button type="primary" :loading="loading" @click="createOne">
          POST /articles
        </el-button>
        <el-button :loading="loadingList" @click="listPublic">
          GET /articles（公开）
        </el-button>
        <RouterLink to="/lab/auth">去登录</RouterLink>
      </div>
      <p class="muted mt">
        登录状态：
        <strong>{{ auth.isLogin ? auth.user?.username : '未登录' }}</strong>
      </p>
      <pre class="code-block">{{ log }}</pre>
    </div>

    <DocCallout title="基础链路过关之后" tone="ok">
      <p>
        先去左侧实验室把鉴权、CRUD、事务、上传点一遍；再读
        <RouterLink to="/guide/senior-scenarios">第 7 章后端资深场景</RouterLink>
        ——线上事故多半出在幂等、越权、并发，而不是「不会写 Controller」。
      </p>
    </DocCallout>

    <DocPager />
  </section>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import CodeBlock from '../../components/doc/CodeBlock.vue'
import DocCallout from '../../components/doc/DocCallout.vue'
import DocPager from '../../components/doc/DocPager.vue'
import PathMap from '../../components/doc/PathMap.vue'
import { http } from '../../api/http'
import { useAuthStore } from '../../stores/auth'

const auth = useAuthStore()
const loading = ref(false)
const loadingList = ref(false)
const log = ref('操作结果会出现在这里')
const activeStep = ref('1')

/** 第 6 章实操表单 */
type EndToEndForm = {
  /** 文章标题 */
  title: string
  /** 文章正文 */
  content: string
  /** 标签输入，逗号分隔；提交时拆成 tagNames[] */
  tags: string
}

const form = reactive<EndToEndForm>({
  title: '线路图实操文章',
  content: '我跟着第 6 章点了一下',
  tags: 'demo,nestjs',
})

const nodes = [
  { id: '1', title: 'Vue + Axios', desc: '组 body、带 Bearer' },
  { id: '2', title: '代理', desc: '5173/api → 3000/api' },
  { id: '3', title: 'Guard + DTO', desc: '验票 + 验表' },
  { id: '4', title: 'Controller → Service', desc: '路由进业务' },
  { id: '5', title: 'TypeORM → MySQL', desc: 'INSERT / 中间表' },
  { id: '6', title: 'JSON 返回', desc: '拦截器包装' },
]

async function createOne() {
  activeStep.value = '1'
  loading.value = true
  try {
    const tagNames = form.tags
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    const data = await http.post('/articles', {
      title: form.title,
      content: form.content,
      tagNames,
    })
    activeStep.value = '6'
    log.value = JSON.stringify(data, null, 2)
  } catch (e: unknown) {
    log.value = e instanceof Error ? e.message : JSON.stringify(e, null, 2)
  } finally {
    loading.value = false
  }
}

async function listPublic() {
  loadingList.value = true
  try {
    const data = await http.get('/articles', { params: { page: 1, pageSize: 5 } })
    log.value = JSON.stringify(data, null, 2)
  } catch (e: unknown) {
    log.value = e instanceof Error ? e.message : JSON.stringify(e, null, 2)
  } finally {
    loadingList.value = false
  }
}

const step1 = `await http.post('/articles', {
  title: '线路图实操文章',
  content: '我跟着第 6 章点了一下',
  tagNames: ['demo', 'nestjs'],
})
// http.ts 自动加 Authorization: Bearer <token>`

const step2 = `浏览器:  POST http://localhost:5173/api/articles
Vite代理: POST http://localhost:3000/api/articles`

const step3 = `JwtAuthGuard：没 token / token 假 → 401
ValidationPipe + CreateArticleDto：
  title 太短、缺 content、乱传字段 → 400`

const step4 = `ArticlesController.create(dto, user)
  → ArticlesService.create(dto, user.userId)
      → tagsService.findOrCreateMany(...)
      → articlesRepo.create(...) + save(...)`

const step5 = `-- 概念上会发生：
INSERT INTO articles (title, content, authorId, ...) VALUES (...);
-- 标签可能 INSERT tags / 复用已有
INSERT INTO article_tags (articlesId, tagsId) VALUES (...);`

const step6 = `{
  "code": 0,
  "message": "ok",
  "data": { "id": 12, "title": "...", "author": {...}, "tags": [...] }
}
// 前端拦截器返回的是里面的 data`
</script>
