import { NextRequest, NextResponse } from 'next/server'
import { deleteSession } from '@/lib/authModel'
import { cookies } from 'next/headers'

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const sessionId = cookieStore.get('sessionId')?.value

    if (sessionId) {
      await deleteSession(sessionId)
    }

    // 쿠키 삭제
    cookieStore.delete('sessionId')

    return NextResponse.json({
      success: true,
    })
  } catch (error) {
    console.error('로그아웃 오류:', error)
    return NextResponse.json(
      {
        success: false,
        error: '로그아웃 중 오류가 발생했습니다.',
      },
      { status: 500 }
    )
  }
}
