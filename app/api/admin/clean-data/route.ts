import { NextResponse } from 'next/server'
import { getRedisClient } from '@/lib/redis'

export async function POST() {
  const redis = getRedisClient()

  try {
    console.log('데이터 정리 시작...')

    // 1. 모든 Todo 삭제 (admin 포함)
    const todoKeys = await redis.keys('todo:*')
    const todoUserKeys = await redis.keys('todos:user:*')

    for (const key of todoKeys) {
      await redis.del(key)
    }
    for (const key of todoUserKeys) {
      await redis.del(key)
    }
    console.log(`Todo ${todoKeys.length}개 삭제`)

    // 2. auth:users에서 admin이 아닌 유저 삭제
    const allUsers = await redis.hgetall('auth:users')
    let deletedUsers = 0

    for (const username in allUsers) {
      if (username !== 'admin') {
        await redis.hdel('auth:users', username)
        deletedUsers++
        console.log(`유저 삭제: ${username}`)
      }
    }

    // 3. 모든 세션 삭제 (admin 제외)
    const sessionKeys = await redis.keys('session:*')
    for (const sessionKey of sessionKeys) {
      await redis.del(sessionKey)
    }
    console.log(`세션 ${sessionKeys.length}개 삭제`)

    // 4. 학부모 및 학생 데이터 삭제
    const parentKeys = await redis.keys('afterschool:parent:*')
    const studentKeys = await redis.keys('afterschool:student:*')

    for (const key of parentKeys) {
      await redis.del(key)
    }
    for (const key of studentKeys) {
      await redis.del(key)
    }
    await redis.del('afterschool:parents')
    await redis.del('afterschool:students')

    console.log(`학부모 ${parentKeys.length}개, 학생 ${studentKeys.length}개 삭제`)

    // 5. 교사 데이터 삭제
    const teacherKeys = await redis.keys('afterschool:teacher:*')
    for (const key of teacherKeys) {
      await redis.del(key)
    }
    await redis.del('afterschool:teachers')
    console.log(`교사 ${teacherKeys.length}개 삭제`)

    // 6. 과목 데이터 삭제
    const courseKeys = await redis.keys('afterschool:course:*')
    for (const key of courseKeys) {
      await redis.del(key)
    }
    await redis.del('afterschool:courses')
    console.log(`과목 ${courseKeys.length}개 삭제`)

    // 7. 수강신청 데이터 삭제
    const enrollmentKeys = await redis.keys('afterschool:enrollment:*')
    for (const key of enrollmentKeys) {
      await redis.del(key)
    }
    await redis.del('afterschool:enrollments')
    console.log(`수강신청 ${enrollmentKeys.length}개 삭제`)

    const summary = {
      deletedTodos: todoKeys.length,
      deletedUsers,
      deletedParents: parentKeys.length,
      deletedStudents: studentKeys.length,
      deletedTeachers: teacherKeys.length,
      deletedCourses: courseKeys.length,
      deletedEnrollments: enrollmentKeys.length,
    }

    console.log('\n=== 데이터 정리 완료 ===')
    console.log(summary)

    return NextResponse.json({
      success: true,
      message: '데이터 정리가 완료되었습니다. admin 계정만 유지됩니다.',
      data: summary
    })
  } catch (error) {
    console.error('데이터 정리 실패:', error)
    return NextResponse.json(
      {
        success: false,
        error: '데이터 정리에 실패했습니다.',
      },
      { status: 500 }
    )
  }
}
