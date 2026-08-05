export interface Todo {
  id: number
  title: string
  description: string | null
  completed: boolean
  createdAt: string
  updatedAt: string
}

export interface TodoRequest {
  title: string
  description?: string
  completed?: boolean
}

export interface ApiResponse<T> {
  code: number
  message: string
  data: T
  timestamp: string
}
