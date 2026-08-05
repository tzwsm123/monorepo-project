<template>
  <section class="page">
    <header class="page-head">
      <p class="eyebrow">实验室 · 鉴权</p>
      <h1>注册 / 登录 / JWT</h1>
      <p class="lede">
        密码不会明文存库（bcrypt）。登录后拿到 accessToken，之后请求头带
        <code>Authorization: Bearer …</code>
      </p>
    </header>

    <DocCallout title="你在练哪一段路径？" tone="dumb">
      <p>
        前端 <code>auth.login</code> → <code>POST /api/auth/login</code> → AuthService
        查 users 表、比对 bcrypt → 签发 JWT → 前端存 localStorage → 之后每次请求自动带
        Bearer。
      </p>
    </DocCallout>

    <CodeBlock label="链路示意" :code="flowCode" />

    <div class="two-col">
      <el-card>
        <template #header>注册</template>
        <el-form label-position="top" @submit.prevent="onRegister">
          <el-form-item label="用户名">
            <el-input v-model="reg.username" />
          </el-form-item>
          <el-form-item label="邮箱">
            <el-input v-model="reg.email" />
          </el-form-item>
          <el-form-item label="密码">
            <el-input v-model="reg.password" type="password" show-password />
          </el-form-item>
          <el-button type="primary" native-type="submit" :loading="loading">
            注册并登录
          </el-button>
        </el-form>
      </el-card>

      <el-card>
        <template #header>登录</template>
        <el-form label-position="top" @submit.prevent="onLogin">
          <el-form-item label="用户名">
            <el-input v-model="loginForm.username" />
          </el-form-item>
          <el-form-item label="密码">
            <el-input v-model="loginForm.password" type="password" show-password />
          </el-form-item>
          <el-button type="primary" native-type="submit" :loading="loading">
            登录
          </el-button>
        </el-form>
      </el-card>
    </div>

    <el-card class="mt">
      <template #header>当前用户（需要 token）</template>
      <el-button @click="fetchMe" :disabled="!auth.isLogin">GET /users/me</el-button>
      <pre class="code-block">{{ meJson }}</pre>
    </el-card>

    <DocPager />
  </section>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { http } from '../api/http'
import { useAuthStore } from '../stores/auth'
import CodeBlock from '../components/doc/CodeBlock.vue'
import DocCallout from '../components/doc/DocCallout.vue'
import DocPager from '../components/doc/DocPager.vue'

const flowCode = `POST /api/auth/login { username, password }
  → AuthService.validateUser（查 MySQL users + bcrypt.compare）
  → jwt.sign → { accessToken, user }
  → 前端 persist(token) → 之后 http 拦截器自动带 Authorization`

const auth = useAuthStore()
const loading = ref(false)
const meJson = ref('尚未请求')

/** 注册表单字段 */
type RegisterForm = {
  /** 用户名 */
  username: string
  /** 邮箱 */
  email: string
  /** 明文密码 */
  password: string
}

/** 登录表单字段 */
type LoginForm = {
  /** 用户名 */
  username: string
  /** 明文密码 */
  password: string
}

const reg = reactive<RegisterForm>({
  username: 'alice',
  email: 'alice@example.com',
  password: '123456',
})
const loginForm = reactive<LoginForm>({
  username: 'alice',
  password: '123456',
})

async function onRegister() {
  loading.value = true
  try {
    await auth.register({ ...reg })
    ElMessage.success('注册成功，已写入 token')
  } finally {
    loading.value = false
  }
}

async function onLogin() {
  loading.value = true
  try {
    await auth.login({ ...loginForm })
    ElMessage.success('登录成功')
  } finally {
    loading.value = false
  }
}

async function fetchMe() {
  const data = await http.get('/users/me')
  meJson.value = JSON.stringify(data, null, 2)
}
</script>
