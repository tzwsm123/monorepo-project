<template>
  <section class="page">
    <header class="page-head">
      <p class="eyebrow">实验室 · 事务</p>
      <h1>数据库事务</h1>
      <p class="lede">
        一次提交多篇文章。服务端用 <code>dataSource.transaction</code>：中途出错则全部回滚，不会留下半截数据。
      </p>
    </header>

    <DocCallout title="人话" tone="dumb">
      <p>
        事务 = 打包下单。两篇文章要么一起进库，要么一起当没发生过。对应说明书第 5 章「步骤 E」。
      </p>
    </DocCallout>

    <CodeBlock
      label="前端 → 后端"
      :code="`await http.post('/articles/batch', {\n  items: [\n    { title: 'A', content: '...' },\n    { title: 'B', content: '...' },\n  ],\n})\n// Service: dataSource.transaction(async manager => { ... })`"
    />

    <el-card>
      <el-button type="primary" :disabled="!auth.isLogin" :loading="loading" @click="run">
        POST /articles/batch 创建 2 篇
      </el-button>
      <el-alert
        class="mt"
        type="info"
        :closable="false"
        title="请先登录。成功后可到「文章 CRUD」页查看列表是否多了两条。"
      />
      <pre class="code-block">{{ result }}</pre>
    </el-card>

    <DocPager />
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { http } from '../api/http'
import { useAuthStore } from '../stores/auth'
import CodeBlock from '../components/doc/CodeBlock.vue'
import DocCallout from '../components/doc/DocCallout.vue'
import DocPager from '../components/doc/DocPager.vue'

const auth = useAuthStore()
const loading = ref(false)
const result = ref('尚未执行')

async function run() {
  loading.value = true
  try {
    const data = await http.post('/articles/batch', {
      items: [
        {
          title: `事务文章 A ${Date.now()}`,
          content: 'batch item A',
          tagNames: ['tx'],
        },
        {
          title: `事务文章 B ${Date.now()}`,
          content: 'batch item B',
          tagNames: ['tx'],
        },
      ],
    })
    result.value = JSON.stringify(data, null, 2)
    ElMessage.success('事务提交成功')
  } finally {
    loading.value = false
  }
}
</script>
