import { NextRequest, NextResponse } from 'next/server'
import { getUser, addUser, getDefaultPermissions, hashPassword, UserRole } from '@/lib/authModel'

export async function POST(request: NextRequest) {
  try {
    const { username, password, name, role } = await request.json()

    if (!username || !password || !name || !role) {
      return NextResponse.json(
        {
          success: false,
          error: '모든 필드를 입력해주세요.',
        },
        { status: 400 }
      )
    }

    // 역할 유효성 검사
    if (!['admin', 'teacher', 'parent'].includes(role)) {
      return NextResponse.json(
        {
          success: false,
          error: '유효하지 않은 역할입니다.',
        },
        { status: 400 }
      )
    }

    // 중복 아이디 확인
    const existingUser = await getUser(username)
    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          error: '이미 존재하는 아이디입니다.',
        },
        { status: 409 }
      )
    }

    // 비밀번호 해싱
    const hashedPassword = await hashPassword(password)

    // 새 사용자 생성 (pending 상태로 시작)
    const newUser = {
      username,
      password: hashedPassword, // 해시된 비밀번호 저장
      name,
      role: role as UserRole,
      status: 'pending' as const,
      permissions: getDefaultPermissions(role as UserRole),
      createdAt: new Date().toISOString(),
    }

    await addUser(newUser)

    return NextResponse.json({
      success: true,
      data: {
        username: newUser.username,
        name: newUser.name,
        role: newUser.role,
        status: newUser.status,
      },
    })
  } catch (error) {
    console.error('회원가입 오류:', error)
    return NextResponse.json(
      {
        success: false,
        error: '회원가입 중 오류가 발생했습니다.',
      },
      { status: 500 }
    )
  }
}
