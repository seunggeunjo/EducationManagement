import { NextRequest, NextResponse } from 'next/server'
import { getTodoById, updateTodo, deleteTodo } from '@/lib/todoModel'
import { validateSession } from '@/lib/authModel'
import { cookies } from 'next/headers'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const todo = await getTodoById(params.id)

    if (!todo) {
      return NextResponse.json(
        { success: false, error: 'Todo를 찾을 수 없습니다.' },
        { status: 404 }
      )
    }

    // 자신의 todo만 조회 가능
    if (todo.userId !== username) {
      return NextResponse.json(
        { success: false, error: '권한이 없습니다.' },
        { status: 403 }
      )
    }

    return NextResponse.json({ success: true, data: todo })
  } catch (error) {
    console.error('Todo 조회 오류:', error)
    return NextResponse.json(
      { success: false, error: 'Todo 조회에 실패했습니다.' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    // 기존 todo 확인
    const existingTodo = await getTodoById(params.id)
    if (!existingTodo) {
      return NextResponse.json(
        { success: false, error: 'Todo를 찾을 수 없습니다.' },
        { status: 404 }
      )
    }

    // 자신의 todo만 수정 가능
    if (existingTodo.userId !== username) {
      return NextResponse.json(
        { success: false, error: '권한이 없습니다.' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const todo = await updateTodo(params.id, body)

    return NextResponse.json({ success: true, data: todo })
  } catch (error) {
    console.error('Todo 수정 오류:', error)
    return NextResponse.json(
      { success: false, error: 'Todo 수정에 실패했습니다.' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    // 기존 todo 확인
    const existingTodo = await getTodoById(params.id)
    if (!existingTodo) {
      return NextResponse.json(
        { success: false, error: 'Todo를 찾을 수 없습니다.' },
        { status: 404 }
      )
    }

    // 자신의 todo만 삭제 가능
    if (existingTodo.userId !== username) {
      return NextResponse.json(
        { success: false, error: '권한이 없습니다.' },
        { status: 403 }
      )
    }

    await deleteTodo(params.id, username)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Todo 삭제 오류:', error)
    return NextResponse.json(
      { success: false, error: 'Todo 삭제에 실패했습니다.' },
      { status: 500 }
    )
  }
}
