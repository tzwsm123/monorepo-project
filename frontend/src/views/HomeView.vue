<template>
  <section class="page">
    <header class="page-head">
      <p class="eyebrow">给前端同学的后端说明书</p>
      <h1>把「点按钮 → 数据进库」整条线讲明白</h1>
      <p class="lede">
        假设你只会前端：会点按钮、会写
        <code>axios.get</code>。本项目不假设你会 Nest 或 SQL。
        每一章都有「人话 + 示例代码」，最后你能自己跟完一次完整请求。
      </p>
    </header>

    <DocCallout title="你会被带去做什么" tone="dumb">
      <p>
        1）看清请求走哪几站；2）前端怎么发；3）Nest 怎么接；4）接口怎么写；5）怎么变成
        SQL；6）亲手点一次；7）再看后端资深常踩的业务坑与处理方案。
      </p>
    </DocCallout>

    <div class="doc-section">
      <h2>一句话版全链路</h2>
      <PathMap :nodes="nodes" />
    </div>

    <div class="doc-section">
      <h2>按这个顺序读（别跳）</h2>
      <div class="chapter-list">
        <RouterLink
          v-for="c in guideChapters"
          :key="c.path"
          :to="c.path"
        >
          <span class="n">
            {{ c.step === 0 ? '★' : String(c.step).padStart(2, '0') }}
          </span>
          <div>
            <strong>{{ c.title }}</strong>
            <span>{{ blurbs[c.path] }}</span>
          </div>
        </RouterLink>
      </div>
    </div>

    <div class="doc-section">
      <h2>读完说明书再进实验室</h2>
      <p class="muted">
        左侧「动手实验室」是真实可点的功能（注册、写文章、批量、上传）。先把说明书读通，再去点，才知道自己在点什么。
      </p>
    </div>

    <DocPager />
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import DocCallout from '../components/doc/DocCallout.vue'
import DocPager from '../components/doc/DocPager.vue'
import PathMap from '../components/doc/PathMap.vue'
import { chapters } from '../content/chapters'

const guideChapters = computed(() =>
  chapters.filter((c) => c.group === 'guide' && c.path !== '/'),
)

const blurbs: Record<string, string> = {
  '/guide/big-picture': '先建立地图，后面每章只是放大其中一站。',
  '/guide/frontend': '从 Vue 按钮到 /api，代理是什么鬼。',
  '/guide/backend-gate': 'CORS、前缀、Guard、Pipe 在门口干了啥。',
  '/guide/write-api': 'Controller / DTO / Service 各写什么。',
  '/guide/mysql': 'Entity、Repository、最终 SQL 长什么样。',
  '/guide/end-to-end': '用「创建文章」把六站串起来，还能现场试。',
  '/guide/senior-scenarios':
    '只谈后端：幂等、并发、越权、超卖、缓存、限流……现象 + 方案 + 示例代码。',
}

const nodes = [
  {
    id: 'ui',
    title: '浏览器里的 Vue 页面',
    desc: '你点按钮 → 跑 JS 函数',
  },
  {
    id: 'http',
    title: 'HTTP 请求飞出去',
    desc: 'Axios 组好 URL、Header、Body',
  },
  {
    id: 'nest',
    title: 'NestJS 接到请求',
    desc: 'Guard 查通行证 → Controller 找对路由',
  },
  {
    id: 'biz',
    title: 'Service 写业务',
    desc: '校验过的数据在这里变成「要干什么」',
  },
  {
    id: 'db',
    title: 'TypeORM ↔ MySQL',
    desc: 'Repository 生成 SQL，读写表',
  },
  {
    id: 'res',
    title: 'JSON 返回前端',
    desc: '拦截器统一包一层 { code, data }',
  },
]
</script>
