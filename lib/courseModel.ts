import { getRedisClient } from './redis'
import { Course, CreateCourseInput, UpdateCourseInput } from '@/types/afterschool'
import { v4 as uuidv4 } from 'uuid'

const REDIS_COURSES_KEY = 'afterschool:courses'
const REDIS_COURSE_PREFIX = 'afterschool:course:'

export async function getAllCourses(): Promise<Course[]> {
  const redis = getRedisClient()
  try {
    const courseIds = await redis.smembers(REDIS_COURSES_KEY)
    const courses: Course[] = []

    for (const id of courseIds) {
      const courseData = await redis.get(`${REDIS_COURSE_PREFIX}${id}`)
      if (courseData) {
        const course = JSON.parse(courseData)
        course.createdAt = new Date(course.createdAt)
        course.updatedAt = new Date(course.updatedAt)
        courses.push(course)
      }
    }

    return courses.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  } catch (error) {
    console.error('과목 조회 오류:', error)
    throw error
  }
}

export async function getCourseById(id: string): Promise<Course | null> {
  const redis = getRedisClient()
  try {
    const courseData = await redis.get(`${REDIS_COURSE_PREFIX}${id}`)
    if (!courseData) return null

    const course = JSON.parse(courseData)
    course.createdAt = new Date(course.createdAt)
    course.updatedAt = new Date(course.updatedAt)
    return course
  } catch (error) {
    console.error('과목 조회 오류:', error)
    throw error
  }
}

export async function createCourse(input: CreateCourseInput): Promise<Course> {
  const redis = getRedisClient()
  try {
    const id = uuidv4()
    const now = new Date()

    const course: Course = {
      id,
      teacherId: input.teacherId,
      subject: input.subject,
      grades: input.grades,
      daysOfWeek: input.daysOfWeek,
      startTime: input.startTime,
      endTime: input.endTime,
      maxStudents: input.maxStudents,
      currentStudents: 0,
      monthlyFee: input.monthlyFee,
      createdAt: now,
      updatedAt: now,
    }

    await redis.set(`${REDIS_COURSE_PREFIX}${id}`, JSON.stringify(course))
    await redis.sadd(REDIS_COURSES_KEY, id)

    return course
  } catch (error) {
    console.error('과목 생성 오류:', error)
    throw error
  }
}

export async function updateCourse(id: string, input: UpdateCourseInput): Promise<Course | null> {
  const redis = getRedisClient()
  try {
    const existingCourse = await getCourseById(id)
    if (!existingCourse) return null

    const updatedCourse: Course = {
      ...existingCourse,
      teacherId: input.teacherId !== undefined ? input.teacherId : existingCourse.teacherId,
      subject: input.subject !== undefined ? input.subject : existingCourse.subject,
      grades: input.grades !== undefined ? input.grades : existingCourse.grades,
      daysOfWeek: input.daysOfWeek !== undefined ? input.daysOfWeek : existingCourse.daysOfWeek,
      startTime: input.startTime !== undefined ? input.startTime : existingCourse.startTime,
      endTime: input.endTime !== undefined ? input.endTime : existingCourse.endTime,
      maxStudents: input.maxStudents !== undefined ? input.maxStudents : existingCourse.maxStudents,
      monthlyFee: input.monthlyFee !== undefined ? input.monthlyFee : existingCourse.monthlyFee,
      updatedAt: new Date(),
    }

    await redis.set(`${REDIS_COURSE_PREFIX}${id}`, JSON.stringify(updatedCourse))
    return updatedCourse
  } catch (error) {
    console.error('과목 수정 오류:', error)
    throw error
  }
}

export async function deleteCourse(id: string): Promise<boolean> {
  const redis = getRedisClient()
  try {
    const deleted = await redis.del(`${REDIS_COURSE_PREFIX}${id}`)
    await redis.srem(REDIS_COURSES_KEY, id)
    return deleted > 0
  } catch (error) {
    console.error('과목 삭제 오류:', error)
    throw error
  }
}
