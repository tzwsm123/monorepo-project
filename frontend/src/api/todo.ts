import axios from 'axios'
import type { ApiResponse, Todo, TodoRequest } from '../types/todo'

const http = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

http.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message || error.message || '请求失败'
    return Promise.reject(new Error(message))
  },
)

export const todoApi = {
  health: () => http.get<ApiResponse<{ status: string; service: string }>>('/health'),

  list: () => http.get<ApiResponse<Todo[]>>('/todos'),

  get: (id: number) => http.get<ApiResponse<Todo>>(`/todos/${id}`),

  create: (payload: TodoRequest) =>
    http.post<ApiResponse<Todo>>('/todos', payload),

  update: (id: number, payload: TodoRequest) =>
    http.put<ApiResponse<Todo>>(`/todos/${id}`, payload),

  remove: (id: number) => http.delete<ApiResponse<null>>(`/todos/${id}`),
}
