<template>
  <section class="page">
    <header class="page-head">
      <h1>数据库事务</h1>
      <p class="lede">
        一次提交多篇文章。服务端用 <code>dataSource.transaction</code>：中途出错则全部回滚，不会留下半截数据。
      </p>
    </header>

    <el-card>
      <el-button type="primary" :disabled="!auth.isLogin" :loading="loading" @click="run">
        POST /articles/batch 创建 2 篇
      </el-button>
      <el-alert
        class="mt"
        type="info"
        :closable="false"
        title="请先登录。成功后可到「CRUD」页查看列表是否多了两条。"
      />
      <pre class="code-block">{{ result }}</pre>
    </el-card>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { http } from '../api/http'
import { useAuthStore } from '../stores/auth'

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
