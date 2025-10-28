import { NextRequest, NextResponse } from 'next/server'
import { getAllTodos, createTodo } from '@/lib/todoModel'
import { validateSession } from '@/lib/authModel'
import { cookies } from 'next/headers'

export async function GET(request: NextRequest) {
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

    const todos = await getAllTodos(username)
    return NextResponse.json({ success: true, data: todos })
  } catch (error) {
    console.error('Todo 목록 조회 오류:', error)
    return NextResponse.json(
      { success: false, error: 'Todo 목록을 불러오는데 실패했습니다.' },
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

    const body = await request.json()
    const todo = await createTodo(body, username)

    return NextResponse.json({ success: true, data: todo })
  } catch (error) {
    console.error('Todo 생성 오류:', error)
    return NextResponse.json(
      { success: false, error: 'Todo 생성에 실패했습니다.' },
      { status: 500 }
    )
  }
}
