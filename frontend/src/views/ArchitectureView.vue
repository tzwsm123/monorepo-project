<template>
  <section class="page">
    <header class="page-head">
      <h1>分层架构</h1>
      <p class="lede">请求从浏览器进来后，Nest 里大致这样走。</p>
    </header>

    <ol class="flow">
      <li>
        <b>Controller</b>
        <span>收 HTTP，对前端暴露路由（像 Vue Router + 事件入口）</span>
      </li>
      <li>
        <b>DTO + Pipe</b>
        <span>校验/转换 body、query（像表单 rules，但服务端强制）</span>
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

    <el-card>
      <template #header>本仓库目录对照</template>
      <pre class="code-block">backend/src/modules/articles/
  articles.controller.ts   ← 路由
  articles.service.ts      ← 业务
  article.entity.ts        ← 表结构
  dto/article.dto.ts       ← 入参校验</pre>
    </el-card>
  </section>
</template>
