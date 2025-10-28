import { getRedisClient } from '../lib/redis'
import { hashPassword } from '../lib/authModel'

async function seed() {
  const redis = getRedisClient()

  try {
    console.log('🌱 시드 데이터 생성 시작...')

    // Admin 계정 생성
    console.log('🔐 Admin 비밀번호 해싱 중...')
    const adminHashedPassword = await hashPassword('admin123')
    const adminUser = {
      username: 'admin',
      password: adminHashedPassword,
      name: '관리자',
      role: 'admin',
      status: 'approved',
      permissions: ['main', 'todo', 'parents', 'parent-management', 'teachers', 'courses', 'enrollments', 'user-approval', 'user-management', 'notifications'],
      createdAt: new Date().toISOString()
    }

    await redis.hset('auth:users', 'admin', JSON.stringify(adminUser))
    console.log('✅ Admin 계정 생성 완료: admin / admin123')

    // Teacher 계정 생성
    console.log('🔐 Teacher 비밀번호 해싱 중...')
    const teacherHashedPassword = await hashPassword('teacher123')
    const teacherUser = {
      username: 'teacher1',
      password: teacherHashedPassword,
      name: '김선생',
      role: 'teacher',
      status: 'approved',
      permissions: ['main', 'todo', 'courses', 'enrollments'],
      createdAt: new Date().toISOString()
    }

    await redis.hset('auth:users', 'teacher1', JSON.stringify(teacherUser))
    console.log('✅ Teacher 계정 생성 완료: teacher1 / teacher123')

    // Parent 계정 생성
    console.log('🔐 Parent 비밀번호 해싱 중...')
    const parentHashedPassword = await hashPassword('parent123')
    const parentUser = {
      username: 'parent1',
      password: parentHashedPassword,
      name: '이학부모',
      role: 'parent',
      status: 'approved',
      permissions: ['main', 'todo', 'enrollments'],
      createdAt: new Date().toISOString()
    }

    await redis.hset('auth:users', 'parent1', JSON.stringify(parentUser))
    console.log('✅ Parent 계정 생성 완료: parent1 / parent123')

    console.log('🎉 시드 데이터 생성 완료!')
    console.log('\n📝 생성된 계정:')
    console.log('   - admin / admin123 (관리자)')
    console.log('   - teacher1 / teacher123 (교사)')
    console.log('   - parent1 / parent123 (학부모)')

    process.exit(0)
  } catch (error) {
    console.error('❌ 시드 데이터 생성 오류:', error)
    process.exit(1)
  }
}

seed()
