import { getRedisClient } from './redis'
import { Teacher, CreateTeacherInput, UpdateTeacherInput } from '@/types/afterschool'
import { v4 as uuidv4 } from 'uuid'

const REDIS_TEACHERS_KEY = 'afterschool:teachers'
const REDIS_TEACHER_PREFIX = 'afterschool:teacher:'

export async function getAllTeachers(): Promise<Teacher[]> {
  const redis = getRedisClient()
  try {
    const teacherIds = await redis.smembers(REDIS_TEACHERS_KEY)
    const teachers: Teacher[] = []

    for (const id of teacherIds) {
      const teacherData = await redis.get(`${REDIS_TEACHER_PREFIX}${id}`)
      if (teacherData) {
        const teacher = JSON.parse(teacherData)
        teacher.createdAt = new Date(teacher.createdAt)
        teacher.updatedAt = new Date(teacher.updatedAt)
        teachers.push(teacher)
      }
    }

    return teachers.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  } catch (error) {
    console.error('교사 조회 오류:', error)
    throw error
  }
}

export async function createTeacher(input: CreateTeacherInput): Promise<Teacher> {
  const redis = getRedisClient()
  try {
    const id = uuidv4()
    const now = new Date()

    const teacher: Teacher = {
      id,
      name: input.name,
      subject: input.subject,
      phone: input.phone,
      email: input.email,
      hourlyRate: input.hourlyRate,
      createdAt: now,
      updatedAt: now,
    }

    await redis.set(`${REDIS_TEACHER_PREFIX}${id}`, JSON.stringify(teacher))
    await redis.sadd(REDIS_TEACHERS_KEY, id)

    return teacher
  } catch (error) {
    console.error('교사 생성 오류:', error)
    throw error
  }
}

export async function getTeacherById(id: string): Promise<Teacher | null> {
  const redis = getRedisClient()
  try {
    const teacherData = await redis.get(`${REDIS_TEACHER_PREFIX}${id}`)
    if (!teacherData) return null

    const teacher = JSON.parse(teacherData)
    teacher.createdAt = new Date(teacher.createdAt)
    teacher.updatedAt = new Date(teacher.updatedAt)
    return teacher
  } catch (error) {
    console.error('교사 조회 오류:', error)
    throw error
  }
}

export async function updateTeacher(id: string, input: UpdateTeacherInput): Promise<Teacher | null> {
  const redis = getRedisClient()
  try {
    const existingTeacher = await getTeacherById(id)
    if (!existingTeacher) return null

    const updatedTeacher: Teacher = {
      ...existingTeacher,
      name: input.name !== undefined ? input.name : existingTeacher.name,
      subject: input.subject !== undefined ? input.subject : existingTeacher.subject,
      phone: input.phone !== undefined ? input.phone : existingTeacher.phone,
      email: input.email !== undefined ? input.email : existingTeacher.email,
      hourlyRate: input.hourlyRate !== undefined ? input.hourlyRate : existingTeacher.hourlyRate,
      updatedAt: new Date(),
    }

    await redis.set(`${REDIS_TEACHER_PREFIX}${id}`, JSON.stringify(updatedTeacher))
    return updatedTeacher
  } catch (error) {
    console.error('교사 수정 오류:', error)
    throw error
  }
}

export async function deleteTeacher(id: string): Promise<boolean> {
  const redis = getRedisClient()
  try {
    const deleted = await redis.del(`${REDIS_TEACHER_PREFIX}${id}`)
    await redis.srem(REDIS_TEACHERS_KEY, id)
    return deleted > 0
  } catch (error) {
    console.error('교사 삭제 오류:', error)
    throw error
  }
}
