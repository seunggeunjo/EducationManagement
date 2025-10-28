import { NextRequest, NextResponse } from 'next/server'
import { authenticateUser, createSession } from '@/lib/authModel'
import { cookies } from 'next/headers'

export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json()

    if (!username || !password) {
      return NextResponse.json(
        {
          success: false,
          error: '아이디와 비밀번호를 입력해주세요.',
        },
        { status: 400 }
      )
    }

    const { user, status } = await authenticateUser(username, password)

    if (status === 'pending') {
      return NextResponse.json(
        {
          success: false,
          error: '관리자 승인 대기 중입니다.',
        },
        { status: 403 }
      )
    }

    if (status === 'rejected') {
      return NextResponse.json(
        {
          success: false,
          error: '승인 거절된 계정입니다.',
        },
        { status: 403 }
      )
    }

    if (status === 'invalid' || !user) {
      return NextResponse.json(
        {
          success: false,
          error: '아이디 또는 비밀번호가 올바르지 않습니다.',
        },
        { status: 401 }
      )
    }

    // 세션 생성
    const sessionId = await createSession(username)

    // 쿠키 설정
    const cookieStore = await cookies()
    cookieStore.set('sessionId', sessionId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 86400, // 24시간
      path: '/',
    })

    return NextResponse.json({
      success: true,
      data: {
        username: user.username,
        name: user.name,
        role: user.role,
        permissions: user.permissions,
      },
    })
  } catch (error) {
    console.error('로그인 오류:', error)
    return NextResponse.json(
      {
        success: false,
        error: '로그인 중 오류가 발생했습니다.',
      },
      { status: 500 }
    )
  }
}
