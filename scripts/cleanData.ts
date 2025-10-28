import { getRedisClient } from '../lib/redis'

async function cleanData() {
  const redis = getRedisClient()

  try {
    console.log('데이터 정리 시작...')

    // 1. 모든 유저 조회
    const userKeys = await redis.keys('user:*')
    console.log(`총 ${userKeys.length}개의 유저 발견`)

    let deletedUsers = 0
    for (const key of userKeys) {
      const userData = await redis.get(key)
      if (userData) {
        const user = JSON.parse(userData)
        if (user.username !== 'admin') {
          // admin이 아닌 유저 삭제
          await redis.del(key)

          // 해당 유저의 세션 삭제
          const sessionKeys = await redis.keys(`session:*`)
          for (const sessionKey of sessionKeys) {
            const sessionData = await redis.get(sessionKey)
            if (sessionData) {
              const session = JSON.parse(sessionData)
              if (session.username === user.username) {
                await redis.del(sessionKey)
              }
            }
          }

          // 해당 유저의 Todo 삭제
          const userTodoKey = `todos:user:${user.username}`
          const todoIds = await redis.smembers(userTodoKey)
          for (const todoId of todoIds) {
            await redis.del(`todo:${todoId}`)
          }
          await redis.del(userTodoKey)

          deletedUsers++
          console.log(`유저 삭제: ${user.username}`)
        }
      }
    }

    // 2. 학부모 및 학생 데이터 삭제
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

    // 3. 교사 데이터 삭제
    const teacherKeys = await redis.keys('afterschool:teacher:*')
    for (const key of teacherKeys) {
      await redis.del(key)
    }
    await redis.del('afterschool:teachers')
    console.log(`교사 ${teacherKeys.length}개 삭제`)

    // 4. 과목 데이터 삭제
    const courseKeys = await redis.keys('afterschool:course:*')
    for (const key of courseKeys) {
      await redis.del(key)
    }
    await redis.del('afterschool:courses')
    console.log(`과목 ${courseKeys.length}개 삭제`)

    // 5. 수강신청 데이터 삭제
    const enrollmentKeys = await redis.keys('afterschool:enrollment:*')
    for (const key of enrollmentKeys) {
      await redis.del(key)
    }
    await redis.del('afterschool:enrollments')
    console.log(`수강신청 ${enrollmentKeys.length}개 삭제`)

    console.log('\n=== 데이터 정리 완료 ===')
    console.log(`삭제된 유저: ${deletedUsers}개`)
    console.log(`학부모/학생 데이터 삭제 완료`)
    console.log(`교사/과목/수강신청 데이터 삭제 완료`)
    console.log('admin 계정만 유지됨')

    process.exit(0)
  } catch (error) {
    console.error('데이터 정리 실패:', error)
    process.exit(1)
  }
}

cleanData()
