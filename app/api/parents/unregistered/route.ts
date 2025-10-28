import { NextRequest, NextResponse } from 'next/server'
import { getAllUsers } from '@/lib/authModel'
import { getAllParents } from '@/lib/parentModel'

export async function GET(request: NextRequest) {
  try {
    // 모든 사용자 조회
    const allUsers = await getAllUsers()

    // "parent" 역할의 승인된 사용자만 필터링
    const parentUsers = allUsers.filter(user => user.role === 'parent' && user.status === 'approved')

    // 이미 등록된 학부모 조회
    const registeredParents = await getAllParents()
    const registeredUsernames = new Set(
      registeredParents
        .map(p => p.username)
        .filter(username => username !== undefined)
    )

    // 미등록 학부모 사용자 필터링
    const unregisteredUsers = parentUsers.filter(user => !registeredUsernames.has(user.username))

    // 비밀번호 제외하고 반환
    const safeUsers = unregisteredUsers.map(({ password, ...user }) => user)

    return NextResponse.json({
      success: true,
      data: safeUsers
    })
  } catch (error) {
    console.error('미등록 학부모 사용자 조회 오류:', error)
    return NextResponse.json(
      { success: false, error: '미등록 학부모 사용자 조회에 실패했습니다.' },
      { status: 500 }
    )
  }
}
