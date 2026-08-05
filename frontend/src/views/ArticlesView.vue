<template>
  <section class="page">
    <header class="page-head">
      <h1>CRUD · 关联 · 软删除</h1>
      <p class="lede">
        文章属于用户（1-N），文章与标签多对多。删除是软删除：列表里消失，库里留
        deletedAt。
      </p>
    </header>

    <el-card>
      <template #header>筛选 / 分页 / 排序</template>
      <div class="toolbar">
        <el-input v-model="query.keyword" placeholder="关键词" clearable style="width: 180px" />
        <el-select v-model="query.sortBy" style="width: 140px">
          <el-option label="创建时间" value="createdAt" />
          <el-option label="标题" value="title" />
          <el-option label="ID" value="id" />
        </el-select>
        <el-select v-model="query.sortOrder" style="width: 110px">
          <el-option label="降序" value="DESC" />
          <el-option label="升序" value="ASC" />
        </el-select>
        <el-button type="primary" @click="load">查询</el-button>
      </div>
    </el-card>

    <el-card class="mt">
      <template #header>
        <div class="card-title">
          <span>新建文章（需登录）</span>
          <el-tag v-if="!auth.isLogin" type="warning">请先去鉴权页登录</el-tag>
        </div>
      </template>
      <el-form label-position="top" @submit.prevent="createOne">
        <el-form-item label="标题">
          <el-input v-model="form.title" />
        </el-form-item>
        <el-form-item label="正文">
          <el-input v-model="form.content" type="textarea" :rows="3" />
        </el-form-item>
        <el-form-item label="标签（逗号分隔）">
          <el-input v-model="tagInput" placeholder="nestjs,mysql" />
        </el-form-item>
        <el-button type="primary" native-type="submit" :disabled="!auth.isLogin">
          创建
        </el-button>
      </el-form>
    </el-card>

    <el-card class="mt">
      <template #header>列表</template>
      <el-table :data="page.items" stripe>
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="title" label="标题" />
        <el-table-column label="作者" width="120">
          <template #default="{ row }">{{ row.author?.username }}</template>
        </el-table-column>
        <el-table-column label="标签">
          <template #default="{ row }">
            <el-tag v-for="t in row.tags || []" :key="t.id" size="small" class="tag">
              {{ t.name }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120">
          <template #default="{ row }">
            <el-button
              link
              type="danger"
              :disabled="!auth.isLogin"
              @click="remove(row.id)"
            >
              软删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="pager">
        <el-pagination
          background
          layout="prev, pager, next, total"
          :total="page.total"
          :page-size="query.pageSize"
          :current-page="query.page"
          @current-change="onPage"
        />
      </div>
    </el-card>
  </section>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { http } from '../api/http'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()

const query = reactive({
  page: 1,
  pageSize: 5,
  keyword: '',
  sortBy: 'createdAt',
  sortOrder: 'DESC' as 'ASC' | 'DESC',
})

const form = reactive({
  title: '我的第一篇 Nest 文章',
  content: '前端同学写的后端练习内容',
})
const tagInput = ref('nestjs,mysql')

const page = ref({
  items: [] as Array<Record<string, unknown>>,
  total: 0,
})

async function load() {
  const data = (await http.get('/articles', { params: query })) as {
    items: Array<Record<string, unknown>>
    total: number
  }
  page.value = { items: data.items, total: data.total }
}

function onPage(p: number) {
  query.page = p
  void load()
}

async function createOne() {
  const tagNames = tagInput.value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  await http.post('/articles', { ...form, tagNames })
  ElMessage.success('已创建')
  await load()
}

async function remove(id: number) {
  await http.delete(`/articles/${id}`)
  ElMessage.success('已软删除')
  await load()
}

onMounted(() => {
  void load()
})
</script>
