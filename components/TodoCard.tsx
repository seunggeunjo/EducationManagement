'use client'

import { Todo } from '@/types/todo'

interface TodoCardProps {
  todo: Todo
  onToggle: (id: string, completed: boolean) => void
  onDelete: (id: string) => void
  onEdit: (todo: Todo) => void
}

export default function TodoCard({ todo, onToggle, onDelete, onEdit }: TodoCardProps) {
  const priorityColors = {
    low: 'bg-blue-100 text-blue-800',
    medium: 'bg-yellow-100 text-yellow-800',
    high: 'bg-red-100 text-red-800',
  }

  const priorityLabels = {
    low: '낮음',
    medium: '보통',
    high: '높음',
  }

  return (
    <div className={`relative bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow p-6 border border-gray-100`}>
      {/* 높은 우선순위 뱃지 */}
      {todo.priority === 'high' && (
        <div className="absolute bottom-3 right-3">
          <div className="relative flex items-center justify-center w-12 h-12">
            {/* 빛나는 효과 */}
            <div className="absolute inset-0 bg-red-500 rounded-full opacity-20 animate-ping"></div>
            {/* 메인 뱃지 */}
            <div className="relative flex items-center justify-center w-10 h-10 bg-gradient-to-br from-red-500 to-red-600 rounded-full shadow-lg border-2 border-white">
              <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-start justify-between">
        <div className="flex items-start gap-4 flex-1">
          <input
            type="checkbox"
            checked={todo.completed}
            onChange={(e) => onToggle(todo.id, e.target.checked)}
            className="mt-1.5 w-6 h-6 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
          />
          <div className="flex-1">
            <h3 className={`text-xl font-semibold ${todo.completed ? 'line-through text-gray-400' : 'text-gray-800'}`}>
              {todo.title}
            </h3>
            {todo.description && (
              <p className={`mt-2 text-base ${todo.completed ? 'line-through text-gray-300' : 'text-gray-600'}`}>
                {todo.description}
              </p>
            )}
            <div className="flex items-center gap-3 mt-4">
              <span className={`px-4 py-1.5 rounded-full text-sm font-medium ${priorityColors[todo.priority]}`}>
                {priorityLabels[todo.priority]}
              </span>
              <span className="text-sm text-gray-400">
                {new Date(todo.createdAt).toLocaleDateString('ko-KR')}
              </span>
            </div>
          </div>
        </div>
        <div className="flex gap-2 ml-3">
          <button
            onClick={() => onEdit(todo)}
            className="px-4 py-2 text-base text-blue-600 hover:bg-blue-50 rounded-lg transition-colors font-medium"
          >
            수정
          </button>
          <button
            onClick={() => onDelete(todo.id)}
            className="px-4 py-2 text-base text-red-600 hover:bg-red-50 rounded-lg transition-colors font-medium"
          >
            삭제
          </button>
        </div>
      </div>
    </div>
  )
}
