import { NextRequest, NextResponse } from 'next/server'
import { getAllParents, createParent } from '@/lib/parentModel'
import { CreateParentInput } from '@/types/afterschool'
import { validateSession, getUser } from '@/lib/authModel'
import { cookies } from 'next/headers'

export async function GET(request: NextRequest) {
  try {
    const parents = await getAllParents()
    return NextResponse.json({ success: true, data: parents })
  } catch (error) {
    console.error('학부모 목록 조회 오류:', error)
    return NextResponse.json(
      { success: false, error: '학부모 목록을 불러오는데 실패했습니다.' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const sessionId = cookieStore.get('sessionId')?.value

    if (!sessionId) {
      return NextResponse.json(
        { success: false, error: '인증되지 않았습니다.' },
        { status: 401 }
      )
    }

    const username = await validateSession(sessionId)
    if (!username) {
      return NextResponse.json(
        { success: false, error: '유효하지 않은 세션입니다.' },
        { status: 401 }
      )
    }

    const body: CreateParentInput & { targetUsername?: string } = await request.json()

    // targetUsername이 있으면 해당 사용자로 등록 (관리자용)
    // 없으면 현재 로그인한 사용자로 등록 (학부모용)
    const targetUser = body.targetUsername || username

    const parent = await createParent(body, targetUser)

    return NextResponse.json({ success: true, data: parent })
  } catch (error) {
    console.error('학부모 생성 오류:', error)
    return NextResponse.json(
      { success: false, error: '학부모 생성에 실패했습니다.' },
      { status: 500 }
    )
  }
}
