import { NextRequest, NextResponse } from 'next/server'
import { getRedisClient } from '@/lib/redis'

const REDIS_USERS_KEY = 'auth:users'

// 사용자 삭제 (관리자 전용)
export async function DELETE(
  request: NextRequest,
  { params }: { params: { username: string } }
) {
  try {
    const redis = getRedisClient()

    // 사용자 존재 확인
    const userData = await redis.hget(REDIS_USERS_KEY, params.username)
    if (!userData) {
      return NextResponse.json(
        { success: false, error: '사용자를 찾을 수 없습니다.' },
        { status: 404 }
      )
    }

    // 사용자 삭제
    await redis.hdel(REDIS_USERS_KEY, params.username)

    return NextResponse.json({
      success: true,
      message: '사용자가 성공적으로 삭제되었습니다.',
    })
  } catch (error) {
    console.error('사용자 삭제 오류:', error)
    return NextResponse.json(
      {
        success: false,
        error: '사용자 삭제 중 오류가 발생했습니다.',
      },
      { status: 500 }
    )
  }
}
