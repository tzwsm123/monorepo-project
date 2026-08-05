import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { http } from '../api/http'

type AuthUser = { id: number; username: string }

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('token') || '')
  const user = ref<AuthUser | null>(
    localStorage.getItem('user')
      ? JSON.parse(localStorage.getItem('user') as string)
      : null,
  )

  const isLogin = computed(() => Boolean(token.value))

  function persist(nextToken: string, nextUser: AuthUser) {
    token.value = nextToken
    user.value = nextUser
    localStorage.setItem('token', nextToken)
    localStorage.setItem('user', JSON.stringify(nextUser))
  }

  async function register(payload: {
    username: string
    email: string
    password: string
  }) {
    const data = (await http.post('/auth/register', payload)) as {
      accessToken: string
      user: AuthUser
    }
    persist(data.accessToken, data.user)
    return data
  }

  async function login(payload: { username: string; password: string }) {
    const data = (await http.post('/auth/login', payload)) as {
      accessToken: string
      user: AuthUser
    }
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
