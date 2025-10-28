import { NextRequest, NextResponse } from 'next/server'
import { validateSession, getUser } from '@/lib/authModel'
import { markAllNotificationsAsRead } from '@/lib/notificationModel'

export async function PATCH(request: NextRequest) {
  try {
    const sessionId = request.cookies.get('sessionId')?.value

    if (!sessionId) {
      return NextResponse.json(
        {
          success: false,
          error: '로그인이 필요합니다.',
        },
        { status: 401 }
      )
    }

    const username = await validateSession(sessionId)
    if (!username) {
      return NextResponse.json(
        {
          success: false,
          error: '유효하지 않은 세션입니다.',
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

    await markAllNotificationsAsRead(username, user.role)

    return NextResponse.json({
      success: true,
      message: '모든 알림을 읽음 처리했습니다.',
    })
  } catch (error) {
    console.error('알림 읽음 처리 오류:', error)
    return NextResponse.json(
      {
        success: false,
        error: '알림 읽음 처리 중 오류가 발생했습니다.',
      },
      { status: 500 }
    )
  }
}
