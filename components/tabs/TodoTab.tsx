'use client'

import { useState, useEffect } from 'react'
import { Todo, CreateTodoInput } from '@/types/todo'
import TodoCard from '@/components/TodoCard'
import TodoForm from '@/components/TodoForm'
import DashboardStats from '@/components/DashboardStats'
import Swal from 'sweetalert2'

export default function TodoTab() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [loading, setLoading] = useState(true)
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null)
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all')

  useEffect(() => {
    fetchTodos()
  }, [])

  const fetchTodos = async () => {
    try {
      const response = await fetch('/api/todos')
      const data = await response.json()
      if (data.success) {
        setTodos(data.data)
      }
    } catch (error) {
      console.error('Todo 불러오기 실패:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddTodo = async (input: CreateTodoInput) => {
    try {
      const response = await fetch('/api/todos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
      const data = await response.json()
      if (data.success) {
        await fetchTodos()
      }
    } catch (error) {
      console.error('Todo 추가 실패:', error)
    }
  }

  const handleUpdateTodo = async (input: CreateTodoInput) => {
    if (!editingTodo) return

    try {
      const response = await fetch(`/api/todos/${editingTodo.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
      const data = await response.json()
      if (data.success) {
        await fetchTodos()
        setEditingTodo(null)
        Swal.fire({
          icon: 'success',
          title: '수정 완료!',
          text: 'Todo가 성공적으로 수정되었습니다.',
          timer: 1500,
          showConfirmButton: false
        })
      }
    } catch (error) {
      console.error('Todo 수정 실패:', error)
    }
  }

  const handleToggleTodo = async (id: string, completed: boolean) => {
    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed }),
      })
      const data = await response.json()
      if (data.success) {
        await fetchTodos()
      }
    } catch (error) {
      console.error('Todo 토글 실패:', error)
    }
  }

  const handleDeleteTodo = async (id: string) => {
    const result = await Swal.fire({
      title: '정말 삭제하시겠습니까?',
      text: '이 작업은 되돌릴 수 없습니다.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: '삭제',
      cancelButtonText: '취소'
    })

    if (!result.isConfirmed) return

    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: 'DELETE',
      })
      const data = await response.json()
      if (data.success) {
        await fetchTodos()
        Swal.fire({
          icon: 'success',
          title: '삭제 완료!',
          text: 'Todo가 삭제되었습니다.',
          timer: 1500,
          showConfirmButton: false
        })
      }
    } catch (error) {
      console.error('Todo 삭제 실패:', error)
    }
  }

  const filteredTodos = todos.filter(todo => {
    if (filter === 'active') return !todo.completed
    if (filter === 'completed') return todo.completed
    return true
  })

  if (loading) {
    return <div className="text-center py-12 text-gray-600">로딩 중...</div>
  }

  return (
    <div>
      <DashboardStats todos={todos} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <TodoForm
            onSubmit={editingTodo ? handleUpdateTodo : handleAddTodo}
            editingTodo={editingTodo}
            onCancel={() => setEditingTodo(null)}
          />
        </div>

        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm p-6 border-2 border-gray-200">
            <div className="flex gap-3 mb-6">
              <button
                onClick={() => setFilter('all')}
                className={`px-6 py-3 rounded-lg font-medium text-base transition-colors ${
                  filter === 'all'
                    ? 'bg-blue-600 text-white'
                    : 'bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200'
                }`}
              >
                전체 ({todos.length})
              </button>
              <button
                onClick={() => setFilter('active')}
                className={`px-6 py-3 rounded-lg font-medium text-base transition-colors ${
                  filter === 'active'
                    ? 'bg-blue-600 text-white'
                    : 'bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200'
                }`}
              >
                진행 중 ({todos.filter(t => !t.completed).length})
              </button>
              <button
                onClick={() => setFilter('completed')}
                className={`px-6 py-3 rounded-lg font-medium text-base transition-colors ${
                  filter === 'completed'
                    ? 'bg-blue-600 text-white'
                    : 'bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200'
                }`}
              >
                완료 ({todos.filter(t => t.completed).length})
              </button>
            </div>

            <div className="space-y-4">
              {filteredTodos.length === 0 ? (
                <div className="text-center py-16 text-gray-400">
                  <p className="text-xl">표시할 할 일이 없습니다</p>
                  <p className="text-base mt-3">새로운 할 일을 추가해보세요!</p>
                </div>
              ) : (
                filteredTodos.map(todo => (
                  <TodoCard
                    key={todo.id}
                    todo={todo}
                    onToggle={handleToggleTodo}
                    onDelete={handleDeleteTodo}
                    onEdit={setEditingTodo}
                  />
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
