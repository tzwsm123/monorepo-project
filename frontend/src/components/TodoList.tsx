import type { Todo } from '../types/todo'

interface TodoListProps {
  todos: Todo[]
  onToggle: (todo: Todo) => Promise<void>
  onDelete: (id: number) => Promise<void>
}

export function TodoList({ todos, onToggle, onDelete }: TodoListProps) {
  if (todos.length === 0) {
    return <p className="empty">暂无待办，添加一条试试吧。</p>
  }

  return (
    <ul className="todo-list">
      {todos.map((todo) => (
        <li key={todo.id} className={todo.completed ? 'done' : ''}>
          <label>
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => void onToggle(todo)}
            />
            <span className="content">
              <strong>{todo.title}</strong>
              {todo.description ? <small>{todo.description}</small> : null}
            </span>
          </label>
          <button
            type="button"
            className="danger"
            onClick={() => void onDelete(todo.id)}
          >
            删除
          </button>
        </li>
      ))}
    </ul>
  )
}
