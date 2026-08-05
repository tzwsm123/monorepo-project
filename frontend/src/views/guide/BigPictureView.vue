<template>
  <section class="page">
    <header class="page-head">
      <p class="eyebrow">第 01 章</p>
      <h1>一张图看懂全链路</h1>
      <p class="lede">
        先别急着看代码。你只要先记住：前端从不直接碰数据库。中间永远隔着一层「后端接口」。
      </p>
    </header>

    <DocCallout title="傻子版比喻" tone="dumb">
      <p>
        前端 = 餐厅服务员（收客人点单）。后端 = 厨房（决定怎么做）。MySQL =
        冰箱和仓库（真正存食材/成品）。服务员不会自己钻进冰箱乱翻——必须通过厨房。
      </p>
    </DocCallout>

    <div class="doc-section">
      <h2>六站路线（后面每章放大一站）</h2>
      <PathMap :nodes="nodes" />
    </div>

    <div class="doc-section">
      <h2>本仓库目录对照（别背，用时再查）</h2>
      <CodeBlock
        label="项目结构（精简）"
        :code="treeCode"
      />
    </div>

    <div class="doc-section">
      <h2>一次真实请求会长什么样</h2>
      <p>用户点「创建文章」时，浏览器发出的 HTTP 大致是：</p>
      <CodeBlock
        label="HTTP 请求示意"
        :code="httpSample"
      />
      <p>后端成功后，前端最终拿到的通常是被包装过的 JSON：</p>
      <CodeBlock
        label="HTTP 响应示意"
        :code="resSample"
      />
      <DocCallout title="为什么要包一层 code / data？" tone="info">
        <p>
          方便前端统一判断：成功看 <code>code === 0</code>，失败看
          <code>message</code>。本项目用拦截器自动拆开
          <code>data</code>，所以业务代码里直接拿到文章对象。
        </p>
      </DocCallout>
    </div>

    <div class="doc-section">
      <h2>Nest 里请求怎么一层层走</h2>
      <ol class="flow">
        <li>
          <b>Controller</b>
          <span>收 HTTP，对前端暴露路由（像 Vue Router + 事件入口）</span>
        </li>
        <li>
          <b>DTO + Pipe</b>
          <span>校验 / 转换 body、query（像表单 rules，但服务端强制）</span>
        </li>
        <li>
          <b>Service</b>
          <span>业务逻辑：算权限、调仓储、开事务</span>
        </li>
        <li>
          <b>Entity + TypeORM</b>
          <span>类 ↔ 表映射，最终变成 SQL 打到 MySQL</span>
        </li>
        <li>
          <b>Interceptor / Filter</b>
          <span>统一包装成功响应 / 错误响应格式</span>
        </li>
      </ol>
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
  { id: '1', title: 'Vue 页面', desc: 'frontend/src/views/*.vue' },
  { id: '2', title: 'Axios 封装', desc: 'frontend/src/api/http.ts' },
  { id: '3', title: 'Vite 代理', desc: 'frontend/vite.config.ts → localhost:3000' },
  { id: '4', title: 'Nest 入口', desc: 'backend/src/main.ts（前缀 /api、校验、Swagger）' },
  { id: '5', title: 'Controller → Service', desc: 'backend/src/modules/articles/*' },
  { id: '6', title: 'MySQL 表', desc: 'articles / users / tags / article_tags' },
]

const treeCode = `learning project/
├── frontend/                 ← 你看到的页面（Vue）
│   ├── src/api/http.ts       ← 发请求的统一入口
│   ├── src/views/guide/      ← 本说明书章节
│   └── vite.config.ts        ← /api 代理到后端
└── backend/                  ← NestJS 接口
    ├── src/main.ts           ← 应用启动、全局配置
    └── src/modules/
        └── articles/         ← 一篇文章相关的「接口模块」
            ├── articles.controller.ts  ← 路由（对外门牌）
            ├── articles.service.ts     ← 业务（厨房）
            ├── article.entity.ts       ← 表结构映射
            └── dto/article.dto.ts      ← 入参校验规则`

const httpSample = `POST /api/articles HTTP/1.1
Host: localhost:5173
Authorization: Bearer eyJhbGciOi...
Content-Type: application/json

{
  "title": "我的第一篇文章",
  "content": "你好 Nest",
  "tagNames": ["nestjs", "mysql"]
}`

const resSample = `{
  "code": 0,
  "message": "ok",
  "data": {
    "id": 1,
    "title": "我的第一篇文章",
    "content": "你好 Nest",
    "author": { "id": 1, "username": "alice" },
    "tags": [{ "id": 1, "name": "nestjs" }]
  },
  "timestamp": "2026-08-05T09:00:00.000Z"
}`
</script>
