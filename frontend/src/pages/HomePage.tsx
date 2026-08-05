import { TodoForm } from '../components/TodoForm'
import { TodoList } from '../components/TodoList'
import { useTodos } from '../hooks/useTodos'

export function HomePage() {
  const {
    todos,
    loading,
    error,
    backendStatus,
    refresh,
    createTodo,
    toggleTodo,
    deleteTodo,
  } = useTodos()

  return (
    <main className="page">
      <header className="hero">
        <p className="brand">Learning Stack</p>
        <h1>React + Spring Boot</h1>
        <p className="subtitle">
          前端 Vite / React / TypeScript，后端 Spring Boot / JPA / H2，联调一套 Todo CRUD。
        </p>
        <div className="status-row">
          <span className={`badge ${backendStatus}`}>
            后端：
            {backendStatus === 'up'
              ? '已连接'
              : backendStatus === 'down'
                ? '未连接'
                : '检测中'}
          </span>
          <button type="button" className="ghost" onClick={() => void refresh()}>
            刷新
          </button>
        </div>
      </header>

      <section className="panel">
        <h2>新建待办</h2>
        <TodoForm onSubmit={createTodo} />
      </section>

      <section className="panel">
        <h2>待办列表</h2>
        {loading ? <p className="muted">加载中…</p> : null}
        {error ? <p className="error">{error}（请先启动后端 :8080）</p> : null}
        {!loading && !error ? (
          <TodoList todos={todos} onToggle={toggleTodo} onDelete={deleteTodo} />
        ) : null}
      </section>
    </main>
  )
}
