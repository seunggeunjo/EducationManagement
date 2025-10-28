// Redis에 테스트 사용자 추가 스크립트
const Redis = require('ioredis')

const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  username: process.env.REDIS_USERNAME || undefined,
  password: process.env.REDIS_PASSWORD || undefined,
  db: parseInt(process.env.REDIS_DB || '0'),
})

const REDIS_USERS_KEY = 'auth:users'

async function addUser(username, password, name) {
  try {
    const user = {
      username,
      password, // 주의: 실제 운영 환경에서는 해시된 비밀번호를 사용해야 합니다
      name
    }

    await redis.hset(REDIS_USERS_KEY, username, JSON.stringify(user))
    console.log(`✅ 사용자 추가 완료: ${username} (${name})`)
  } catch (error) {
    console.error('❌ 사용자 추가 실패:', error)
  } finally {
    redis.quit()
  }
}

// 커맨드 라인 인자로 사용자 추가
const args = process.argv.slice(2)

if (args.length < 3) {
  console.log('사용법: node scripts/add-user.js <username> <password> <name>')
  console.log('예제: node scripts/add-user.js admin password123 "관리자"')
  process.exit(1)
}

const [username, password, name] = args

addUser(username, password, name)
