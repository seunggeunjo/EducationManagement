import { NextRequest, NextResponse } from 'next/server'
import { updateUserStatus } from '@/lib/authModel'

// PATCH /api/users/approval - 사용자 승인 상태 변경
export async function PATCH(request: NextRequest) {
  try {
    const { username, status } = await request.json()

    // 유효성 검사
    if (!username || !status) {
      return NextResponse.json(
        {
          success: false,
          error: '사용자명과 상태를 입력해주세요.',
        },
        { status: 400 }
      )
    }

    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return NextResponse.json(
        {
          success: false,
          error: '유효하지 않은 상태값입니다.',
        },
        { status: 400 }
      )
    }

    // 상태 업데이트
    const result = await updateUserStatus(username, status)

    if (status === 'rejected') {
      // 거절된 경우 사용자 삭제됨
      return NextResponse.json({
        success: true,
        message: '회원가입이 거절되었습니다. 사용자 정보가 삭제되었습니다.',
        deleted: true,
      })
    }

    if (!result) {
      return NextResponse.json(
        {
          success: false,
          error: '사용자를 찾을 수 없습니다.',
        },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: status === 'approved' ? '회원가입이 승인되었습니다.' : '상태가 변경되었습니다.',
      data: result,
    })
  } catch (error) {
    console.error('사용자 승인 상태 변경 오류:', error)
    return NextResponse.json(
      {
        success: false,
        error: '상태 변경 중 오류가 발생했습니다.',
      },
      { status: 500 }
    )
  }
}
