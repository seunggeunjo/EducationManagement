import { NextRequest, NextResponse } from 'next/server'
import { getAllUsers } from '@/lib/authModel'

export async function GET(request: NextRequest) {
  try {
    const users = await getAllUsers()
    return NextResponse.json({ success: true, data: users })
  } catch (error) {
    console.error('사용자 목록 조회 오류:', error)
    return NextResponse.json(
      { success: false, error: '사용자 목록을 불러오는데 실패했습니다.' },
      { status: 500 }
    )
  }
}
