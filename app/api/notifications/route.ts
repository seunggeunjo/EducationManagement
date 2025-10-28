import { NextRequest, NextResponse } from 'next/server'
import { validateSession, getUser } from '@/lib/authModel'
import { createNotification, getUserNotifications } from '@/lib/notificationModel'
import { NotificationType, NotificationTarget } from '@/types/notification'

// 알림 전송
export async function POST(request: NextRequest) {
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

    const sender = await getUser(username)
    if (!sender) {
      return NextResponse.json(
        {
          success: false,
          error: '사용자를 찾을 수 없습니다.',
        },
        { status: 404 }
      )
    }

    const { title, message, type, targetType, targetUsername, expiresInHours } = await request.json()

    if (!title || !message || !type || !targetType) {
      return NextResponse.json(
        {
          success: false,
          error: '모든 필드를 입력해주세요.',
        },
        { status: 400 }
      )
    }

    // targetType이 'user'인 경우 targetUsername 필수
    if (targetType === 'user' && !targetUsername) {
      return NextResponse.json(
        {
          success: false,
          error: '특정 사용자에게 보낼 경우 사용자명을 입력해주세요.',
        },
        { status: 400 }
      )
    }

    const notification = await createNotification(
      title,
      message,
      type as NotificationType,
      targetType as NotificationTarget,
      username,
      sender.name,
      targetUsername,
      expiresInHours
    )

    return NextResponse.json({
      success: true,
      data: notification,
    })
  } catch (error) {
    console.error('알림 전송 오류:', error)
    return NextResponse.json(
      {
        success: false,
        error: '알림 전송 중 오류가 발생했습니다.',
      },
      { status: 500 }
    )
  }
}

// 내 알림 조회
export async function GET(request: NextRequest) {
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

    const notifications = await getUserNotifications(username, user.role)

    return NextResponse.json({
      success: true,
      data: notifications,
    })
  } catch (error) {
    console.error('알림 조회 오류:', error)
    return NextResponse.json(
      {
        success: false,
        error: '알림 조회 중 오류가 발생했습니다.',
      },
      { status: 500 }
    )
  }
}
