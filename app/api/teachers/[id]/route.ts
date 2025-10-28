import { NextRequest, NextResponse } from 'next/server'
import { getTeacherById, updateTeacher, deleteTeacher } from '@/lib/teacherModel'
import { UpdateTeacherInput } from '@/types/afterschool'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const teacher = await getTeacherById(params.id)

    if (!teacher) {
      return NextResponse.json(
        { success: false, error: '교사를 찾을 수 없습니다.' },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true, data: teacher })
  } catch (error) {
    console.error('교사 조회 오류:', error)
    return NextResponse.json(
      { success: false, error: '교사 조회에 실패했습니다.' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body: UpdateTeacherInput = await request.json()
    const teacher = await updateTeacher(params.id, body)

    return NextResponse.json({ success: true, data: teacher })
  } catch (error) {
    console.error('교사 수정 오류:', error)
    return NextResponse.json(
      { success: false, error: '교사 수정에 실패했습니다.' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await deleteTeacher(params.id)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('교사 삭제 오류:', error)
    return NextResponse.json(
      { success: false, error: '교사 삭제에 실패했습니다.' },
      { status: 500 }
    )
  }
}
