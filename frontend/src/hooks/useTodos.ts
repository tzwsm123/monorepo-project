import { useCallback, useEffect, useState } from 'react'
import { todoApi } from '../api/todo'
import type { Todo, TodoRequest } from '../types/todo'

export function useTodos() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [backendStatus, setBackendStatus] = useState<'unknown' | 'up' | 'down'>('unknown')

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [healthRes, listRes] = await Promise.all([
        todoApi.health(),
        todoApi.list(),
      ])
      setBackendStatus(healthRes.data.data.status === 'UP' ? 'up' : 'down')
      setTodos(listRes.data.data)
    } catch (err) {
      setBackendStatus('down')
      setError(err instanceof Error ? err.message : '加载失败')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const createTodo = async (payload: TodoRequest) => {
    await todoApi.create(payload)
    await refresh()
  }

  const toggleTodo = async (todo: Todo) => {
    await todoApi.update(todo.id, {
      title: todo.title,
      description: todo.description ?? undefined,
      completed: !todo.completed,
    })
    await refresh()
  }

  const deleteTodo = async (id: number) => {
    await todoApi.remove(id)
    await refresh()
  }

  return {
    todos,
    loading,
    error,
    backendStatus,
    refresh,
    createTodo,
    toggleTodo,
    deleteTodo,
  }
}
