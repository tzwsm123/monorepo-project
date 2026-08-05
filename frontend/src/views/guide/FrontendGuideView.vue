<template>
  <section class="page">
    <header class="page-head">
      <p class="eyebrow">第 02 章</p>
      <h1>前端怎么发出请求</h1>
      <p class="lede">
        从「按钮被点」到「HTTP 离开浏览器」，前端只干三件事：组数据、带 token、把响应拆开用。
      </p>
    </header>

    <DocCallout title="傻子版目标" tone="dumb">
      <p>
        你会写：点一下按钮 → <code>http.post('/articles', body)</code> →
        拿到返回的文章对象。中间那些拦截器是「自动帮你带身份证、拆快递盒」。
      </p>
    </DocCallout>

    <PathMap :nodes="nodes" active="http" />

    <div class="doc-section">
      <h2>步骤 A：页面里写一个函数</h2>
      <p>假设实验室「创建文章」按钮被点了，逻辑类似这样（示意）：</p>
      <CodeBlock
        label="frontend · 页面里调用（示意）"
        :code="pageCode"
      />
    </div>

    <div class="doc-section">
      <h2>步骤 B：统一用 axios 实例</h2>
      <p>
        不要每个页面自己 <code>axios.create</code>。本项目只有一个入口：
        <code>frontend/src/api/http.ts</code>。
      </p>
      <CodeBlock label="frontend/src/api/http.ts（核心）" :code="httpCode" />
      <ul class="plain-list">
        <li>
          <code>baseURL: '/api'</code>：相对路径，浏览器打到当前前端域名下的
          <code>/api/...</code>
        </li>
        <li>
          请求拦截器：有 token 就自动加
          <code>Authorization: Bearer ...</code>
        </li>
        <li>
          响应拦截器：后端包了 <code>{ code, data }</code> 时，成功直接返回
          <code>data</code>
        </li>
      </ul>
    </div>

    <div class="doc-section">
      <h2>步骤 C：Vite 代理（非常关键）</h2>
      <p>
        浏览器地址是 <code>http://localhost:5173</code>，后端在
        <code>:3000</code>。开发时前端请求 <code>/api</code>，由 Vite
        「转发」到 Nest，避免跨域头疼。
      </p>
      <CodeBlock label="frontend/vite.config.ts" :code="proxyCode" />
      <DocCallout title="路径变化" tone="info">
        <p>
          前端写 <code>http.get('/articles')</code> → 浏览器实际请求
          <code>http://localhost:5173/api/articles</code> → Vite 转到
          <code>http://localhost:3000/api/articles</code>。
        </p>
      </DocCallout>
    </div>

    <div class="doc-section">
      <h2>步骤 D：登录态存在哪</h2>
      <p>
        Token 存在 <code>localStorage</code>，Pinia store 负责读写。登录成功后，之后所有
        <code>http</code> 请求都会自动带上。
      </p>
      <CodeBlock label="frontend/src/stores/auth.ts（片段）" :code="authCode" />
    </div>

    <div class="live-panel">
      <h3>现场试：不写页面，直接打一枪</h3>
      <p class="muted">
        调用公开接口 <code>GET /api/learn/capabilities</code>（不需要登录）。点完后看返回里有没有
        <code>curriculum</code>——那就是说明书目录的后端版本。
      </p>
      <el-button type="primary" :loading="loading" @click="ping">
        发请求
      </el-button>
      <pre class="code-block">{{ result }}</pre>
    </div>

    <DocPager />
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import CodeBlock from '../../components/doc/CodeBlock.vue'
import DocCallout from '../../components/doc/DocCallout.vue'
import DocPager from '../../components/doc/DocPager.vue'
import PathMap from '../../components/doc/PathMap.vue'
import { http } from '../../api/http'

const nodes = [
  { id: 'ui', title: 'Vue 按钮 / 表单', desc: '用户操作触发函数' },
  { id: 'http', title: 'http.ts', desc: 'Axios + 拦截器（本章重点）' },
  { id: 'proxy', title: 'Vite proxy', desc: '/api → :3000' },
  { id: 'nest', title: 'Nest 收到', desc: '下一章细讲' },
]

const loading = ref(false)
const result = ref('点上面按钮后，这里显示后端返回（已被拦截器拆成 data）')

async function ping() {
  loading.value = true
  try {
    const data = await http.get('/learn/capabilities')
    result.value = JSON.stringify(data, null, 2)
  } catch (e) {
    result.value = String(e)
  } finally {
    loading.value = false
  }
}

const pageCode = `// 用户点「创建」
async function createArticle() {
  const article = await http.post('/articles', {
    title: '我的第一篇文章',
    content: '你好 Nest',
    tagNames: ['nestjs'],
  })
  console.log(article.id) // 直接是业务数据，不是 { code, data }
}`

const httpCode = `export const http = axios.create({
  baseURL: '/api',
  timeout: 15000,
})

// 出门前：自动塞身份证
http.interceptors.request.use((config) => {
  const auth = useAuthStore()
  if (auth.token) {
    config.headers.Authorization = \`Bearer \${auth.token}\`
  }
  return config
})

// 回家后：拆开快递盒，只要里面的 data
http.interceptors.response.use((res) => {
  const body = res.data
  if (body && typeof body === 'object' && 'code' in body) {
    if (body.code === 0) return body.data
    // code !== 0 → 当失败处理
  }
  return body
})`

const proxyCode = `server: {
  port: 5173,
  proxy: {
    '/api': {
      target: 'http://localhost:3000',
      changeOrigin: true,
    },
  },
}`

const authCode = `function persist(nextToken: string, nextUser: AuthUser) {
  token.value = nextToken
  user.value = nextUser
  localStorage.setItem('token', nextToken)
  localStorage.setItem('user', JSON.stringify(nextUser))
}

async function login(payload) {
  const data = await http.post('/auth/login', payload)
  persist(data.accessToken, data.user)
}`
</script>
