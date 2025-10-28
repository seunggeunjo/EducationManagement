// Todo 아이템의 타입 정의
export interface Todo {
  id: string
  userId: string // 사용자별 Todo 분리
  title: string
  description?: string
  completed: boolean
  priority: 'low' | 'medium' | 'high'
  createdAt: Date
  updatedAt: Date
}

// Todo 생성시 필요한 데이터 (id, createdAt, updatedAt 제외)
export interface CreateTodoInput {
  title: string
  description?: string
  priority?: 'low' | 'medium' | 'high'
  userId?: string // API에서 자동으로 설정됨
}

// Todo 수정시 필요한 데이터 (모든 필드 선택적)
export interface UpdateTodoInput {
  title?: string
  description?: string
  completed?: boolean
  priority?: 'low' | 'medium' | 'high'
}

// API 응답 타입
export interface TodoResponse {
  success: boolean
  data?: Todo | Todo[]
  error?: string
}
