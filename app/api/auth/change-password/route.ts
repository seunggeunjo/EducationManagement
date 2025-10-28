import { NextRequest, NextResponse } from 'next/server'
import { getUser, hashPassword, verifyPassword } from '@/lib/authModel'
import { getRedisClient } from '@/lib/redis'

export async function POST(request: NextRequest) {
  try {
    const { username, currentPassword, newPassword } = await request.json()

    if (!username || !currentPassword || !newPassword) {
      return NextResponse.json(
        {
          success: false,
          error: '모든 필드를 입력해주세요.',
        },
        { status: 400 }
      )
    }

    // 사용자 확인
    const user = await getUser(username)
    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: '사용자를 찾을 수 없습니다.',
        },
        { status: 404 }
      )
    }

    // 현재 비밀번호 확인
    const isPasswordValid = await verifyPassword(currentPassword, user.password)
    if (!isPasswordValid) {
      return NextResponse.json(
        {
          success: false,
          error: '현재 비밀번호가 일치하지 않습니다.',
        },
        { status: 401 }
      )
    }

    // 새 비밀번호 해싱
    const hashedNewPassword = await hashPassword(newPassword)

    // 비밀번호 업데이트
    const redis = getRedisClient()
    const updatedUser = {
      ...user,
      password: hashedNewPassword,
    }

    await redis.hset('auth:users', username, JSON.stringify(updatedUser))

    return NextResponse.json({
      success: true,
      message: '비밀번호가 성공적으로 변경되었습니다.',
    })
  } catch (error) {
    console.error('비밀번호 변경 오류:', error)
    return NextResponse.json(
      {
        success: false,
        error: '비밀번호 변경 중 오류가 발생했습니다.',
      },
      { status: 500 }
    )
  }
}
