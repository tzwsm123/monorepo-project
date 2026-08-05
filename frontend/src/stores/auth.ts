import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { http } from '../api/http'

/** 登录后缓存在前端的用户摘要 */
type AuthUser = {
  /** 用户主键 */
  id: number
  /** 用户名 */
  username: string
}

/** 注册请求体 */
type RegisterPayload = {
  /** 用户名 */
  username: string
  /** 邮箱 */
  email: string
  /** 明文密码 */
  password: string
}

/** 登录请求体 */
type LoginPayload = {
  /** 用户名 */
  username: string
  /** 明文密码 */
  password: string
}

/** 登录/注册成功后的响应 data */
type AuthResult = {
  /** JWT，后续请求放在 Authorization: Bearer … */
  accessToken: string
  /** 当前用户摘要 */
  user: AuthUser
}

export const useAuthStore = defineStore('auth', () => {
  /** JWT 字符串；空表示未登录 */
  const token = ref(localStorage.getItem('token') || '')
  /** 当前用户；未登录为 null */
  const user = ref<AuthUser | null>(
    localStorage.getItem('user')
      ? JSON.parse(localStorage.getItem('user') as string)
      : null,
  )

  /** 是否已登录（有 token） */
  const isLogin = computed(() => Boolean(token.value))

  function persist(nextToken: string, nextUser: AuthUser) {
    token.value = nextToken
    user.value = nextUser
    localStorage.setItem('token', nextToken)
    localStorage.setItem('user', JSON.stringify(nextUser))
  }

  async function register(payload: RegisterPayload) {
    const data = (await http.post('/auth/register', payload)) as AuthResult
    persist(data.accessToken, data.user)
    return data
  }

  async function login(payload: LoginPayload) {
    const data = (await http.post('/auth/login', payload)) as AuthResult
    persist(data.accessToken, data.user)
    return data
  }

  function logout() {
    token.value = ''
    user.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  return { token, user, isLogin, register, login, logout }
})
