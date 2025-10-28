import { getRedisClient } from './redis'
import { Enrollment, EnrollmentWithDetails, CreateEnrollmentInput } from '@/types/afterschool'
import { getCourseById } from './courseModel'
import { v4 as uuidv4 } from 'uuid'

const REDIS_ENROLLMENTS_KEY = 'afterschool:enrollments'
const REDIS_ENROLLMENT_PREFIX = 'afterschool:enrollment:'

export async function getAllEnrollments(): Promise<Enrollment[]> {
  const redis = getRedisClient()
  try {
    const enrollmentIds = await redis.smembers(REDIS_ENROLLMENTS_KEY)
    const enrollments: Enrollment[] = []

    for (const id of enrollmentIds) {
      const enrollmentData = await redis.get(`${REDIS_ENROLLMENT_PREFIX}${id}`)
      if (enrollmentData) {
        const enrollment = JSON.parse(enrollmentData)
        enrollment.createdAt = new Date(enrollment.createdAt)
        enrollment.updatedAt = new Date(enrollment.updatedAt)
        enrollments.push(enrollment)
      }
    }

    return enrollments.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  } catch (error) {
    console.error('수강 신청 조회 오류:', error)
    throw error
  }
}

export async function createEnrollment(input: CreateEnrollmentInput): Promise<Enrollment> {
  const redis = getRedisClient()
  try {
    // 과목 정원 확인
    const course = await getCourseById(input.courseId)
    if (!course) {
      throw new Error('과목을 찾을 수 없습니다.')
    }

    if (course.currentStudents >= course.maxStudents) {
      throw new Error('수강 인원이 마감되었습니다.')
    }

    const id = uuidv4()
    const now = new Date()

    const enrollment: Enrollment = {
      id,
      studentId: input.studentId,
      courseId: input.courseId,
      month: input.month,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    }

    await redis.set(`${REDIS_ENROLLMENT_PREFIX}${id}`, JSON.stringify(enrollment))
    await redis.sadd(REDIS_ENROLLMENTS_KEY, id)

    return enrollment
  } catch (error) {
    console.error('수강 신청 생성 오류:', error)
    throw error
  }
}

export async function updateEnrollmentStatus(id: string, status: 'pending' | 'approved' | 'rejected' | 'cancelled'): Promise<Enrollment | null> {
  const redis = getRedisClient()
  try {
    const enrollmentData = await redis.get(`${REDIS_ENROLLMENT_PREFIX}${id}`)
    if (!enrollmentData) return null

    const enrollment: Enrollment = JSON.parse(enrollmentData)
    const previousStatus = enrollment.status

    // 상태 업데이트
    enrollment.status = status
    enrollment.updatedAt = new Date()

    // 과목 정원 관리
    const course = await getCourseById(enrollment.courseId)
    if (course) {
      const REDIS_COURSE_PREFIX = 'afterschool:course:'

      // 승인 시 정원 증가
      if (status === 'approved' && previousStatus !== 'approved') {
        if (course.currentStudents >= course.maxStudents) {
          throw new Error('수강 인원이 마감되었습니다.')
        }
        course.currentStudents += 1
        await redis.set(`${REDIS_COURSE_PREFIX}${course.id}`, JSON.stringify(course))
      }
      // 거절/취소 시 정원 감소 (이전에 승인 상태였던 경우)
      else if ((status === 'rejected' || status === 'cancelled') && previousStatus === 'approved') {
        if (course.currentStudents > 0) {
          course.currentStudents -= 1
          await redis.set(`${REDIS_COURSE_PREFIX}${course.id}`, JSON.stringify(course))
        }
      }
    }

    await redis.set(`${REDIS_ENROLLMENT_PREFIX}${id}`, JSON.stringify(enrollment))
    return enrollment
  } catch (error) {
    console.error('수강 신청 상태 업데이트 오류:', error)
    throw error
  }
}

export async function deleteEnrollment(id: string): Promise<boolean> {
  const redis = getRedisClient()
  try {
    const enrollmentData = await redis.get(`${REDIS_ENROLLMENT_PREFIX}${id}`)
    if (!enrollmentData) return false

    const enrollment = JSON.parse(enrollmentData)

    // 과목 수강 인원 감소 (승인된 상태였던 경우만)
    if (enrollment.status === 'approved') {
      const course = await getCourseById(enrollment.courseId)
      if (course && course.currentStudents > 0) {
        course.currentStudents -= 1
        const REDIS_COURSE_PREFIX = 'afterschool:course:'
        await redis.set(`${REDIS_COURSE_PREFIX}${course.id}`, JSON.stringify(course))
      }
    }

    const deleted = await redis.del(`${REDIS_ENROLLMENT_PREFIX}${id}`)
    await redis.srem(REDIS_ENROLLMENTS_KEY, id)
    return deleted > 0
  } catch (error) {
    console.error('수강 신청 삭제 오류:', error)
    throw error
  }
}
