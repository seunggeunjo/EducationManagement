import { NextRequest, NextResponse } from 'next/server'
import { updateUserPermissions, TabPermission } from '@/lib/authModel'

export async function PATCH(
  request: NextRequest,
  { params }: { params: { username: string } }
) {
  try {
    const body = await request.json()
    const { permissions, role } = body

    if (!Array.isArray(permissions)) {
      return NextResponse.json(
        { success: false, error: '권한은 배열 형식이어야 합니다.' },
        { status: 400 }
      )
    }

    const validPermissions: TabPermission[] = ['todo', 'parents', 'parent-management', 'teachers', 'courses', 'enrollments', 'user-management']
    const invalidPermissions = permissions.filter(p => !validPermissions.includes(p))

    if (invalidPermissions.length > 0) {
      return NextResponse.json(
        { success: false, error: `유효하지 않은 권한: ${invalidPermissions.join(', ')}` },
        { status: 400 }
      )
    }

    // role이 제공된 경우 유효성 검사
    if (role && !['admin', 'teacher', 'parent'].includes(role)) {
      return NextResponse.json(
        { success: false, error: '유효하지 않은 역할입니다.' },
        { status: 400 }
      )
    }

    const user = await updateUserPermissions(params.username, permissions, role)

    if (!user) {
      return NextResponse.json(
        { success: false, error: '사용자를 찾을 수 없습니다.' },
        { status: 404 }
      )
    }

    const { password, ...safeUser } = user

    return NextResponse.json({
      success: true,
      data: safeUser,
    })
  } catch (error) {
    console.error('권한 업데이트 오류:', error)
    return NextResponse.json(
      {
        success: false,
        error: '권한 업데이트 중 오류가 발생했습니다.',
      },
      { status: 500 }
    )
  }
}
