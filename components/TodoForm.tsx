'use client'

import { useState, useEffect } from 'react'
import { Todo, CreateTodoInput } from '@/types/todo'

interface TodoFormProps {
  onSubmit: (data: CreateTodoInput) => void
  editingTodo?: Todo | null
  onCancel?: () => void
}

export default function TodoForm({ onSubmit, editingTodo, onCancel }: TodoFormProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium')

  useEffect(() => {
    if (editingTodo) {
      setTitle(editingTodo.title)
      setDescription(editingTodo.description || '')
      setPriority(editingTodo.priority)
    } else {
      setTitle('')
      setDescription('')
      setPriority('medium')
    }
  }, [editingTodo])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    onSubmit({ title, description, priority })

    // 수정 모드가 아닐 때만 폼 초기화
    if (!editingTodo) {
      setTitle('')
      setDescription('')
      setPriority('medium')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 border-2 border-gray-200">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">
        {editingTodo ? 'Todo 수정' : '새 Todo 추가'}
      </h2>

      <div className="space-y-5">
        <div>
          <label htmlFor="title" className="block text-base font-medium text-gray-700 mb-2">
            제목 *
          </label>
          <input
            type="text"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-4 py-3 text-gray-900 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none placeholder:text-gray-500"
            placeholder="할 일을 입력하세요"
            required
          />
        </div>

        <div>
          <label htmlFor="description" className="block text-base font-medium text-gray-700 mb-2">
            설명
          </label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-4 py-3 text-gray-900 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none placeholder:text-gray-500"
            placeholder="상세 설명 (선택사항)"
            rows={3}
          />
        </div>

        <div>
          <label htmlFor="priority" className="block text-base font-medium text-gray-700 mb-2">
            우선순위
          </label>
          <select
            id="priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as 'low' | 'medium' | 'high')}
            className="w-full px-4 py-3 text-gray-900 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white"
          >
            <option value="low" className="text-gray-900">낮음</option>
            <option value="medium" className="text-gray-900">보통</option>
            <option value="high" className="text-gray-900">높음</option>
          </select>
        </div>

        <div className="flex gap-2 pt-2">
          <button
            type="submit"
            className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium text-base"
          >
            {editingTodo ? '수정하기' : '추가하기'}
          </button>
          {editingTodo && onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-3 text-base text-gray-600 hover:bg-gray-100 rounded-lg transition-colors font-medium"
            >
              취소
            </button>
          )}
        </div>
      </div>
    </form>
  )
}
