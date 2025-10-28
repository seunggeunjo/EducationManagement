import Redis from 'ioredis'

// Redis 클라이언트 생성
// 환경변수로 Redis 연결 정보를 받습니다
let redis: Redis | null = null

export function getRedisClient(): Redis {
  if (!redis) {
    redis = new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379'),
      username: process.env.REDIS_USERNAME || undefined,
      password: process.env.REDIS_PASSWORD || undefined,
      db: parseInt(process.env.REDIS_DB || '0'),
      retryStrategy: (times) => {
        // 재연결 전략: 최대 3초까지 대기
        const delay = Math.min(times * 50, 3000)
        return delay
      },
      maxRetriesPerRequest: 3,
    })

    redis.on('error', (err) => {
      console.error('Redis 연결 오류:', err)
    })

    redis.on('connect', () => {
      console.log('Redis 연결 성공')
    })
  }
  return redis
}

// Redis 연결 종료 함수 (필요시 사용)
export async function closeRedisClient(): Promise<void> {
  if (redis) {
    await redis.quit()
    redis = null
  }
}
