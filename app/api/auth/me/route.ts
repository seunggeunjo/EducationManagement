import { NextRequest, NextResponse } from 'next/server'
import { validateSession, getUser } from '@/lib/authModel'
import { cookies } from 'next/headers'

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const sessionId = cookieStore.get('sessionId')?.value

    if (!sessionId) {
      return NextResponse.json(
        {
          success: false,
          error: '인증되지 않았습니다.',
        },
        { status: 401 }
      )
    }

    const username = await validateSession(sessionId)

    if (!username) {
      return NextResponse.json(
        {
          success: false,
          error: '세션이 만료되었습니다.',
        },
        { status: 401 }
      )
    }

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

    // 기존 사용자를 위한 기본값 설정 (role, permissions가 없는 경우)
    const role = user.role || (user.username === 'admin' ? 'admin' : 'parent')
    const permissions = user.permissions || (user.username === 'admin'
      ? ['todo', 'parents', 'parent-management', 'teachers', 'courses', 'enrollments', 'user-management']
      : ['todo', 'parents', 'enrollments'])

    return NextResponse.json({
      success: true,
      data: {
        username: user.username,
        name: user.name,
        role: role,
        permissions: permissions,
      },
    })
  } catch (error) {
    console.error('사용자 정보 조회 오류:', error)
    return NextResponse.json(
      {
        success: false,
        error: '사용자 정보 조회 중 오류가 발생했습니다.',
      },
      { status: 500 }
    )
  }
}
