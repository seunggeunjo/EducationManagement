import { getRedisClient } from './redis'
import bcrypt from 'bcrypt'

const REDIS_USERS_KEY = 'auth:users'
const REDIS_SESSION_PREFIX = 'session:'
const SALT_ROUNDS = 10 // bcrypt salt rounds (10은 보안과 성능의 균형)

export type UserRole = 'admin' | 'teacher' | 'parent'
export type UserStatus = 'pending' | 'approved' | 'rejected'
export type TabPermission = 'main' | 'todo' | 'parents' | 'parent-management' | 'teachers' | 'courses' | 'enrollments' | 'user-approval' | 'user-management' | 'notifications'

export interface User {
  username: string
  password: string
  name: string
  role: UserRole
  status: UserStatus // 승인 상태
  permissions: TabPermission[]
  createdAt: string
}

// 비밀번호 해싱
export async function hashPassword(password: string): Promise<string> {
  return await bcrypt.hash(password, SALT_ROUNDS)
}

// 비밀번호 검증
export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return await bcrypt.compare(password, hashedPassword)
}

// 사용자 인증
export async function authenticateUser(username: string, password: string): Promise<{ user: User | null; status: 'success' | 'pending' | 'rejected' | 'invalid' }> {
  const redis = getRedisClient()

  try {
    const userData = await redis.hget(REDIS_USERS_KEY, username)

    if (!userData) {
      return { user: null, status: 'invalid' }
    }

    const user: User = JSON.parse(userData)

    // 비밀번호 확인 (bcrypt 해시 검증)
    const isPasswordValid = await verifyPassword(password, user.password)
    if (!isPasswordValid) {
      return { user: null, status: 'invalid' }
    }

    // 승인 상태 확인
    if (user.status === 'pending') {
      return { user, status: 'pending' }
    }

    if (user.status === 'rejected') {
      return { user, status: 'rejected' }
    }

    // 승인된 사용자만 로그인 가능
    if (user.status === 'approved' || user.role === 'admin') {
      return { user, status: 'success' }
    }

    return { user: null, status: 'invalid' }
  } catch (error) {
    console.error('인증 오류:', error)
    throw error
  }
}

// 세션 생성
export async function createSession(username: string): Promise<string> {
  const redis = getRedisClient()

  try {
    const sessionId = `${Date.now()}-${Math.random().toString(36).substring(7)}`

    // 세션을 Redis에 저장 (24시간 유효)
    await redis.setex(`${REDIS_SESSION_PREFIX}${sessionId}`, 86400, username)

    return sessionId
  } catch (error) {
    console.error('세션 생성 오류:', error)
    throw error
  }
}

// 세션 검증
export async function validateSession(sessionId: string): Promise<string | null> {
  const redis = getRedisClient()

  try {
    const username = await redis.get(`${REDIS_SESSION_PREFIX}${sessionId}`)
    return username
  } catch (error) {
    console.error('세션 검증 오류:', error)
    throw error
  }
}

// 세션 삭제 (로그아웃)
export async function deleteSession(sessionId: string): Promise<void> {
  const redis = getRedisClient()

  try {
    await redis.del(`${REDIS_SESSION_PREFIX}${sessionId}`)
  } catch (error) {
    console.error('세션 삭제 오류:', error)
    throw error
  }
}

// 사용자 추가 (관리용)
export async function addUser(user: User): Promise<void> {
  const redis = getRedisClient()

  try {
    await redis.hset(REDIS_USERS_KEY, user.username, JSON.stringify(user))
  } catch (error) {
    console.error('사용자 추가 오류:', error)
    throw error
  }
}

// 사용자 정보 가져오기
export async function getUser(username: string): Promise<User | null> {
  const redis = getRedisClient()

  try {
    const userData = await redis.hget(REDIS_USERS_KEY, username)

    if (!userData) {
      return null
    }

    return JSON.parse(userData)
  } catch (error) {
    console.error('사용자 조회 오류:', error)
    throw error
  }
}

// 모든 사용자 조회
export async function getAllUsers(): Promise<User[]> {
  const redis = getRedisClient()

  try {
    const usersData = await redis.hgetall(REDIS_USERS_KEY)
    const users: User[] = []

    for (const username in usersData) {
      users.push(JSON.parse(usersData[username]))
    }

    return users
  } catch (error) {
    console.error('사용자 목록 조회 오류:', error)
    throw error
  }
}

// 사용자 권한 업데이트
export async function updateUserPermissions(username: string, permissions: TabPermission[], role?: UserRole): Promise<User | null> {
  const redis = getRedisClient()

  try {
    const user = await getUser(username)
    if (!user) return null

    user.permissions = permissions
    if (role) {
      user.role = role
    }
    await redis.hset(REDIS_USERS_KEY, username, JSON.stringify(user))

    return user
  } catch (error) {
    console.error('권한 업데이트 오류:', error)
    throw error
  }
}

// 사용자 역할 업데이트
export async function updateUserRole(username: string, role: UserRole): Promise<User | null> {
  const redis = getRedisClient()

  try {
    const user = await getUser(username)
    if (!user) return null

    user.role = role
    await redis.hset(REDIS_USERS_KEY, username, JSON.stringify(user))

    return user
  } catch (error) {
    console.error('역할 업데이트 오류:', error)
    throw error
  }
}

// 사용자 삭제 (거절된 사용자 삭제용)
export async function deleteUser(username: string): Promise<boolean> {
  const redis = getRedisClient()

  try {
    const deleted = await redis.hdel(REDIS_USERS_KEY, username)
    return deleted > 0
  } catch (error) {
    console.error('사용자 삭제 오류:', error)
    throw error
  }
}

// 사용자 승인 상태 업데이트
export async function updateUserStatus(username: string, status: UserStatus): Promise<User | null> {
  const redis = getRedisClient()

  try {
    const user = await getUser(username)
    if (!user) return null

    // 거절 시 사용자 삭제
    if (status === 'rejected') {
      await deleteUser(username)
      return null
    }

    user.status = status
    await redis.hset(REDIS_USERS_KEY, username, JSON.stringify(user))

    return user
  } catch (error) {
    console.error('상태 업데이트 오류:', error)
    throw error
  }
}

// 기본 권한 설정
export function getDefaultPermissions(role: UserRole): TabPermission[] {
  switch (role) {
    case 'admin':
      return ['main', 'todo', 'parents', 'parent-management', 'teachers', 'courses', 'enrollments', 'user-approval', 'user-management', 'notifications']
    case 'teacher':
      return ['main', 'todo', 'courses', 'enrollments']
    case 'parent':
      return ['main', 'todo', 'enrollments'] // #3: 학부모는 main, todo, enrollments만
    default:
      return ['main', 'todo']
  }
}
