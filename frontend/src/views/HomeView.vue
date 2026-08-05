<template>
  <section class="page">
    <header class="page-head">
      <p class="eyebrow">给前端看的后端地图</p>
      <h1>NestJS + MySQL 能实现什么</h1>
      <p class="lede">
        这个项目用 Vue3 当「遥控器」，真实请求打到 Nest 后端。目标不是学前端框架，而是把后端常见能力摸一遍。
      </p>
    </header>

    <el-alert
      v-if="!loaded"
      title="正在拉取能力清单…"
      type="info"
      :closable="false"
      show-icon
    />

    <div v-else class="card-grid">
      <el-card v-for="item in concepts" :key="item.id" shadow="hover">
        <template #header>
          <div class="card-title">
            <strong>{{ item.title }}</strong>
            <el-tag size="small">{{ item.id }}</el-tag>
          </div>
        </template>
        <p>{{ item.summary }}</p>
        <p class="muted">前端类比：{{ item.vueAnalogy }}</p>
        <ul>
          <li v-for="ep in item.endpoints" :key="ep">
            <code>{{ ep }}</code>
          </li>
        </ul>
      </el-card>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { http } from '../api/http'

type Concept = {
  id: string
  title: string
  summary: string
  vueAnalogy: string
  endpoints: string[]
}

const concepts = ref<Concept[]>([])
const loaded = ref(false)

onMounted(async () => {
  try {
    const data = (await http.get('/learn/capabilities')) as {
      concepts: Concept[]
    }
    concepts.value = data.concepts
  } finally {
    loaded.value = true
  }
})
</script>
