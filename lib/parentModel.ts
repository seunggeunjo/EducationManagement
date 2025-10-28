import { getRedisClient } from './redis'
import { Parent, Student, ParentWithStudents, CreateParentInput, UpdateParentInput, UpdateStudentInput } from '@/types/afterschool'
import { v4 as uuidv4 } from 'uuid'

const REDIS_PARENTS_KEY = 'afterschool:parents'
const REDIS_STUDENTS_KEY = 'afterschool:students'
const REDIS_PARENT_PREFIX = 'afterschool:parent:'
const REDIS_STUDENT_PREFIX = 'afterschool:student:'

export async function getAllParents(): Promise<ParentWithStudents[]> {
  const redis = getRedisClient()
  try {
    const parentIds = await redis.smembers(REDIS_PARENTS_KEY)
    const parents: ParentWithStudents[] = []

    for (const id of parentIds) {
      const parentData = await redis.get(`${REDIS_PARENT_PREFIX}${id}`)
      if (parentData) {
        const parent = JSON.parse(parentData)
        parent.createdAt = new Date(parent.createdAt)
        parent.updatedAt = new Date(parent.updatedAt)

        const studentIds = await redis.smembers(`${REDIS_PARENT_PREFIX}${id}:students`)
        const students: Student[] = []

        for (const studentId of studentIds) {
          const studentData = await redis.get(`${REDIS_STUDENT_PREFIX}${studentId}`)
          if (studentData) {
            const student = JSON.parse(studentData)
            student.createdAt = new Date(student.createdAt)
            student.updatedAt = new Date(student.updatedAt)
            students.push(student)
          }
        }

        parents.push({ ...parent, students })
      }
    }

    return parents.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  } catch (error) {
    console.error('학부모 조회 오류:', error)
    throw error
  }
}

export async function getParentByUsername(username: string): Promise<ParentWithStudents | null> {
  const redis = getRedisClient()
  try {
    const parentIds = await redis.smembers(REDIS_PARENTS_KEY)

    for (const id of parentIds) {
      const parentData = await redis.get(`${REDIS_PARENT_PREFIX}${id}`)
      if (parentData) {
        const parent = JSON.parse(parentData)
        if (parent.username === username) {
          parent.createdAt = new Date(parent.createdAt)
          parent.updatedAt = new Date(parent.updatedAt)

          const studentIds = await redis.smembers(`${REDIS_PARENT_PREFIX}${id}:students`)
          const students: Student[] = []

          for (const studentId of studentIds) {
            const studentData = await redis.get(`${REDIS_STUDENT_PREFIX}${studentId}`)
            if (studentData) {
              const student = JSON.parse(studentData)
              student.createdAt = new Date(student.createdAt)
              student.updatedAt = new Date(student.updatedAt)
              students.push(student)
            }
          }

          return { ...parent, students }
        }
      }
    }

    return null
  } catch (error) {
    console.error('학부모 조회 오류 (username):', error)
    throw error
  }
}

export async function getAllStudents(): Promise<Student[]> {
  const redis = getRedisClient()
  try {
    const studentIds = await redis.smembers(REDIS_STUDENTS_KEY)
    const students: Student[] = []

    for (const id of studentIds) {
      const studentData = await redis.get(`${REDIS_STUDENT_PREFIX}${id}`)
      if (studentData) {
        const student = JSON.parse(studentData)
        student.createdAt = new Date(student.createdAt)
        student.updatedAt = new Date(student.updatedAt)
        students.push(student)
      }
    }

    return students.sort((a, b) => a.studentName.localeCompare(b.studentName))
  } catch (error) {
    console.error('학생 조회 오류:', error)
    throw error
  }
}

export async function createParent(input: CreateParentInput, username?: string): Promise<ParentWithStudents> {
  const redis = getRedisClient()
  try {
    const parentId = uuidv4()
    const now = new Date()

    const parent: Parent = {
      id: parentId,
      username, // 로그인 계정과 연동
      parentName: input.parentName,
      phone: input.phone,
      email: input.email,
      createdAt: now,
      updatedAt: now,
    }

    console.log('[PARENT CREATE] 학부모 생성:', { parentId, username, parentName: input.parentName })

    await redis.set(`${REDIS_PARENT_PREFIX}${parentId}`, JSON.stringify(parent))
    await redis.sadd(REDIS_PARENTS_KEY, parentId)

    const students: Student[] = []
    for (const studentInput of input.students) {
      const studentId = uuidv4()
      const student: Student = {
        id: studentId,
        parentId,
        studentName: studentInput.studentName,
        grade: studentInput.grade,
        age: studentInput.age,
        createdAt: now,
        updatedAt: now,
      }

      await redis.set(`${REDIS_STUDENT_PREFIX}${studentId}`, JSON.stringify(student))
      await redis.sadd(`${REDIS_PARENT_PREFIX}${parentId}:students`, studentId)
      await redis.sadd(REDIS_STUDENTS_KEY, studentId)
      students.push(student)
    }

    return { ...parent, students }
  } catch (error) {
    console.error('학부모 생성 오류:', error)
    throw error
  }
}

export async function getParentById(id: string): Promise<ParentWithStudents | null> {
  const redis = getRedisClient()
  try {
    const parentData = await redis.get(`${REDIS_PARENT_PREFIX}${id}`)
    if (!parentData) return null

    const parent = JSON.parse(parentData)
    parent.createdAt = new Date(parent.createdAt)
    parent.updatedAt = new Date(parent.updatedAt)

    const studentIds = await redis.smembers(`${REDIS_PARENT_PREFIX}${id}:students`)
    const students: Student[] = []

    for (const studentId of studentIds) {
      const studentData = await redis.get(`${REDIS_STUDENT_PREFIX}${studentId}`)
      if (studentData) {
        const student = JSON.parse(studentData)
        student.createdAt = new Date(student.createdAt)
        student.updatedAt = new Date(student.updatedAt)
        students.push(student)
      }
    }

    return { ...parent, students }
  } catch (error) {
    console.error('학부모 조회 오류:', error)
    throw error
  }
}

export async function updateParent(id: string, input: UpdateParentInput): Promise<Parent> {
  const redis = getRedisClient()
  try {
    const existingData = await redis.get(`${REDIS_PARENT_PREFIX}${id}`)
    if (!existingData) {
      throw new Error('학부모를 찾을 수 없습니다.')
    }

    const existing = JSON.parse(existingData)
    const updated: Parent = {
      ...existing,
      ...input,
      updatedAt: new Date(),
      createdAt: new Date(existing.createdAt),
    }

    await redis.set(`${REDIS_PARENT_PREFIX}${id}`, JSON.stringify(updated))
    return updated
  } catch (error) {
    console.error('학부모 수정 오류:', error)
    throw error
  }
}

export async function deleteParent(id: string): Promise<void> {
  const redis = getRedisClient()
  try {
    // 학생들 먼저 삭제
    const studentIds = await redis.smembers(`${REDIS_PARENT_PREFIX}${id}:students`)
    for (const studentId of studentIds) {
      await redis.del(`${REDIS_STUDENT_PREFIX}${studentId}`)
      await redis.srem(REDIS_STUDENTS_KEY, studentId)
    }

    // 학생 목록 삭제
    await redis.del(`${REDIS_PARENT_PREFIX}${id}:students`)

    // 학부모 삭제
    await redis.del(`${REDIS_PARENT_PREFIX}${id}`)
    await redis.srem(REDIS_PARENTS_KEY, id)
  } catch (error) {
    console.error('학부모 삭제 오류:', error)
    throw error
  }
}

export async function getStudentById(id: string): Promise<Student | null> {
  const redis = getRedisClient()
  try {
    const studentData = await redis.get(`${REDIS_STUDENT_PREFIX}${id}`)
    if (!studentData) return null

    const student = JSON.parse(studentData)
    student.createdAt = new Date(student.createdAt)
    student.updatedAt = new Date(student.updatedAt)
    return student
  } catch (error) {
    console.error('학생 조회 오류:', error)
    throw error
  }
}

export async function updateStudent(id: string, input: UpdateStudentInput): Promise<Student> {
  const redis = getRedisClient()
  try {
    const existingData = await redis.get(`${REDIS_STUDENT_PREFIX}${id}`)
    if (!existingData) {
      throw new Error('학생을 찾을 수 없습니다.')
    }

    const existing = JSON.parse(existingData)
    const updated: Student = {
      ...existing,
      ...input,
      updatedAt: new Date(),
      createdAt: new Date(existing.createdAt),
    }

    await redis.set(`${REDIS_STUDENT_PREFIX}${id}`, JSON.stringify(updated))
    return updated
  } catch (error) {
    console.error('학생 수정 오류:', error)
    throw error
  }
}

export async function deleteStudent(parentId: string, studentId: string): Promise<void> {
  const redis = getRedisClient()
  try {
    await redis.del(`${REDIS_STUDENT_PREFIX}${studentId}`)
    await redis.srem(`${REDIS_PARENT_PREFIX}${parentId}:students`, studentId)
    await redis.srem(REDIS_STUDENTS_KEY, studentId)
  } catch (error) {
    console.error('학생 삭제 오류:', error)
    throw error
  }
}
