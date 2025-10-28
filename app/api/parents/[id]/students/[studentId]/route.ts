import { NextRequest, NextResponse } from 'next/server'
import { getStudentById, updateStudent, deleteStudent } from '@/lib/parentModel'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string; studentId: string } }
) {
  try {
    const student = await getStudentById(params.studentId)

    if (!student) {
      return NextResponse.json(
        { success: false, error: '학생을 찾을 수 없습니다.' },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true, data: student })
  } catch (error) {
    console.error('학생 조회 오류:', error)
    return NextResponse.json(
      { success: false, error: '조회에 실패했습니다.' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string; studentId: string } }
) {
  try {
    const body = await request.json()
    const student = await updateStudent(params.studentId, body)
    return NextResponse.json({ success: true, data: student })
  } catch (error) {
    console.error('학생 수정 오류:', error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : '수정에 실패했습니다.' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string; studentId: string } }
) {
  try {
    await deleteStudent(params.id, params.studentId)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('학생 삭제 오류:', error)
    return NextResponse.json(
      { success: false, error: '삭제에 실패했습니다.' },
      { status: 500 }
    )
  }
}
