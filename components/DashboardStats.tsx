'use client'

import { Todo } from '@/types/todo'

interface DashboardStatsProps {
  todos: Todo[]
}

export default function DashboardStats({ todos }: DashboardStatsProps) {
  const totalTodos = todos.length
  const completedTodos = todos.filter(todo => todo.completed).length
  const pendingTodos = totalTodos - completedTodos
  const completionRate = totalTodos > 0 ? Math.round((completedTodos / totalTodos) * 100) : 0

  const stats = [
    {
      label: '전체',
      value: totalTodos,
      color: 'bg-blue-500',
      lightColor: 'bg-blue-100',
      textColor: 'text-blue-700',
    },
    {
      label: '진행 중',
      value: pendingTodos,
      color: 'bg-yellow-500',
      lightColor: 'bg-yellow-50',
      textColor: 'text-yellow-600',
    },
    {
      label: '완료',
      value: completedTodos,
      color: 'bg-green-500',
      lightColor: 'bg-green-50',
      textColor: 'text-green-600',
    },
    {
      label: '완료율',
      value: `${completionRate}%`,
      color: 'bg-purple-500',
      lightColor: 'bg-purple-50',
      textColor: 'text-purple-600',
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {stats.map((stat, index) => (
        <div
          key={index}
          className={`${stat.lightColor} rounded-xl p-6 border border-gray-100`}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-base font-medium text-gray-600 mb-2">{stat.label}</p>
              <p className={`text-4xl font-bold ${stat.textColor}`}>{stat.value}</p>
            </div>
            <div className={`w-14 h-14 ${stat.color} rounded-lg opacity-20`}></div>
          </div>
        </div>
      ))}
    </div>
  )
}
