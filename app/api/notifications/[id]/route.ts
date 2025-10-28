import { NextRequest, NextResponse } from 'next/server'
import { validateSession } from '@/lib/authModel'
import { markNotificationAsRead } from '@/lib/notificationModel'

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const notificationId = params.id

    await markNotificationAsRead(notificationId, username)

    return NextResponse.json({
      success: true,
      message: '알림을 읽음 처리했습니다.',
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
