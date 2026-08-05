<template>
  <div class="shell">
    <aside class="sider">
      <div class="brand">
        <strong>Nest 学习台</strong>
        <span>Vue3 × NestJS × MySQL</span>
      </div>
      <nav>
        <RouterLink v-for="item in menus" :key="item.to" :to="item.to">
          {{ item.label }}
        </RouterLink>
      </nav>
      <div class="sider-foot">
        <template v-if="auth.isLogin">
          <p>{{ auth.user?.username }}</p>
          <el-button size="small" @click="auth.logout()">退出</el-button>
        </template>
        <RouterLink v-else to="/auth">去登录</RouterLink>
        <a href="http://localhost:3000/docs" target="_blank" rel="noreferrer">
          Swagger 文档
        </a>
      </div>
    </aside>
    <main class="main">
      <RouterView />
    </main>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()

const menus = [
  { to: '/', label: '能做什么' },
  { to: '/architecture', label: '分层架构' },
  { to: '/auth', label: '鉴权 JWT' },
  { to: '/articles', label: 'CRUD / 关联 / 软删' },
  { to: '/transaction', label: '事务批量' },
  { to: '/upload', label: '文件上传' },
]
</script>
