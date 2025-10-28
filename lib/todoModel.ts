import { getRedisClient } from './redis'
import { Todo, CreateTodoInput, UpdateTodoInput } from '@/types/todo'
import { v4 as uuidv4 } from 'uuid'

const REDIS_TODO_PREFIX = 'todo:'

// 사용자별 Todo 목록 키 생성
function getUserTodosKey(userId: string): string {
  return `todos:user:${userId}`
}

// 특정 사용자의 모든 Todo 가져오기
export async function getAllTodos(userId: string): Promise<Todo[]> {
  const redis = getRedisClient()

  try {
    console.log('[TODO GET] userId:', userId)
    const userTodosKey = getUserTodosKey(userId)
    console.log('[TODO GET] userTodosKey:', userTodosKey)

    // Redis에서 해당 사용자의 todo ID 목록 가져오기
    const todoIds = await redis.smembers(userTodosKey)
    console.log('[TODO GET] todoIds:', todoIds)

    if (todoIds.length === 0) {
      console.log('[TODO GET] 저장된 todo가 없음')
      return []
    }

    // 각 todo의 상세 정보 가져오기
    const todos: Todo[] = []
    for (const id of todoIds) {
      const todoData = await redis.get(`${REDIS_TODO_PREFIX}${id}`)
      if (todoData) {
        const todo = JSON.parse(todoData)
        // Date 객체로 변환
        todo.createdAt = new Date(todo.createdAt)
        todo.updatedAt = new Date(todo.updatedAt)
        todos.push(todo)
      }
    }

    console.log('[TODO GET] 조회된 todos 개수:', todos.length)

    // 생성일 기준 내림차순 정렬
    todos.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())

    return todos
  } catch (error) {
    console.error('Redis 조회 오류:', error)
    throw error
  }
}

// ID로 특정 Todo 가져오기
export async function getTodoById(id: string): Promise<Todo | null> {
  const redis = getRedisClient()

  try {
    const todoData = await redis.get(`${REDIS_TODO_PREFIX}${id}`)

    if (!todoData) {
      return null
    }

    const todo = JSON.parse(todoData)
    // Date 객체로 변환
    todo.createdAt = new Date(todo.createdAt)
    todo.updatedAt = new Date(todo.updatedAt)

    return todo
  } catch (error) {
    console.error('Redis 조회 오류:', error)
    throw error
  }
}

// Todo 생성
export async function createTodo(input: CreateTodoInput, userId: string): Promise<Todo> {
  const redis = getRedisClient()

  try {
    console.log('[TODO CREATE] userId:', userId)
    console.log('[TODO CREATE] input:', input)

    const id = uuidv4()
    const now = new Date()

    const todo: Todo = {
      id,
      userId,
      title: input.title,
      description: input.description || '',
      completed: false,
      priority: input.priority || 'medium',
      createdAt: now,
      updatedAt: now,
    }

    console.log('[TODO CREATE] 생성할 todo:', todo)

    // Redis에 todo 저장
    const todoKey = `${REDIS_TODO_PREFIX}${id}`
    await redis.set(todoKey, JSON.stringify(todo))
    console.log('[TODO CREATE] Redis 저장 완료:', todoKey)

    // todo ID를 사용자별 목록에 추가
    const userTodosKey = getUserTodosKey(userId)
    await redis.sadd(userTodosKey, id)
    console.log('[TODO CREATE] 사용자 목록에 추가 완료:', userTodosKey)

    return todo
  } catch (error) {
    console.error('Redis 저장 오류:', error)
    throw error
  }
}

// Todo 수정
export async function updateTodo(id: string, input: UpdateTodoInput): Promise<Todo | null> {
  const redis = getRedisClient()

  try {
    const existingTodo = await getTodoById(id)

    if (!existingTodo) {
      return null
    }

    const updatedTodo: Todo = {
      ...existingTodo,
      title: input.title !== undefined ? input.title : existingTodo.title,
      description: input.description !== undefined ? input.description : existingTodo.description,
      completed: input.completed !== undefined ? input.completed : existingTodo.completed,
      priority: input.priority !== undefined ? input.priority : existingTodo.priority,
      updatedAt: new Date(),
    }

    // Redis에 업데이트된 todo 저장
    await redis.set(`${REDIS_TODO_PREFIX}${id}`, JSON.stringify(updatedTodo))

    return updatedTodo
  } catch (error) {
    console.error('Redis 업데이트 오류:', error)
    throw error
  }
}

// Todo 삭제
export async function deleteTodo(id: string, userId: string): Promise<boolean> {
  const redis = getRedisClient()

  try {
    // todo 데이터 삭제
    const deleted = await redis.del(`${REDIS_TODO_PREFIX}${id}`)

    // todo ID를 사용자별 목록에서 제거
    await redis.srem(getUserTodosKey(userId), id)

    return deleted > 0
  } catch (error) {
    console.error('Redis 삭제 오류:', error)
    throw error
  }
}
