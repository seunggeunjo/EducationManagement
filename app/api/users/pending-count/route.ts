import { NextRequest, NextResponse } from 'next/server'
import { getAllUsers } from '@/lib/authModel'

export async function GET(request: NextRequest) {
  try {
    // 모든 사용자 가져오기
    const users = await getAllUsers()

    // pending 상태인 사용자만 필터링
    const pendingUsers = users.filter(user => user.status === 'pending')

    return NextResponse.json({
      success: true,
      data: {
        count: pendingUsers.length
      }
    })
  } catch (error) {
    console.error('Pending user count 조회 오류:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Pending user count 조회 중 오류가 발생했습니다.',
      },
      { status: 500 }
    )
  }
}
