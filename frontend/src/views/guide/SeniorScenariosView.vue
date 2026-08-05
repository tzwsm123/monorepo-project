<template>
  <section class="page page-wide">
    <header class="page-head">
      <p class="eyebrow">第 07 章 · 后端进阶</p>
      <h1>后端资深会踩的业务场景与处理方案</h1>
      <p class="lede">
        这一章只谈<strong>服务端</strong>：幂等、并发、越权、查询性能、事务语义、缓存、库存、鉴权续期、限流等。
        不讲页面交互怎么写。每条按「现象 → 原因 → 错误做法 → 方案 → 示例代码」展开。
      </p>
    </header>

    <DocCallout title="怎么读这一章" tone="dumb">
      <p>
        当成后端评审 checklist。先扫目录标签，点开你线上真实遇到过的（下单、导入、上传、库存）。示例代码是 Nest /
        SQL 示意，本仓库未必全实现——重点是判断力与接口契约。
      </p>
    </DocCallout>

    <nav class="scenario-toc" aria-label="场景目录">
      <a v-for="s in scenarios" :key="s.id" :href="`#${s.id}`">
        <span class="toc-tag">{{ s.tag }}</span>
        {{ s.title }}
      </a>
    </nav>

    <article
      v-for="(s, i) in scenarios"
      :id="s.id"
      :key="s.id"
      class="scenario-card doc-section"
    >
      <header class="scenario-head">
        <span class="scenario-no">场景 {{ String(i + 1).padStart(2, '0') }}</span>
        <el-tag size="small" effect="plain">{{ s.tag }}</el-tag>
        <h2>{{ s.title }}</h2>
      </header>

      <div class="scenario-grid">
        <div>
          <h3>现象</h3>
          <p>{{ s.symptom }}</p>
        </div>
        <div>
          <h3>为什么会发生</h3>
          <p>{{ s.why }}</p>
        </div>
        <div>
          <h3>错误做法</h3>
          <p>{{ s.wrong }}</p>
        </div>
        <div>
          <h3>处理方案</h3>
          <p>{{ s.approach }}</p>
        </div>
      </div>

      <CodeBlock :label="s.codeLabel" :code="s.code" />

      <div class="checklist">
        <h3>落地检查清单</h3>
        <ul>
          <li v-for="(c, j) in s.checklist" :key="j">{{ c }}</li>
        </ul>
      </div>
    </article>

    <DocCallout title="和本仓库的关系" tone="ok">
      <p>
        实验室「事务批量」≈ 原子批量语义；软删除 ≈ 「软删 + 唯一约束」的起点；JWT Guard ≈
        越权场景里的「鉴权层」（授权仍要在 Service 补）。可回头改
        <code>articles.service</code> 加上所有权校验或 version。
      </p>
    </DocCallout>

    <DocPager />
  </section>
</template>

<script setup lang="ts">
import CodeBlock from '../../components/doc/CodeBlock.vue'
import DocCallout from '../../components/doc/DocCallout.vue'
import DocPager from '../../components/doc/DocPager.vue'
import { scenarios } from '../../content/scenarios'
</script>
