import { NextRequest, NextResponse } from 'next/server'
import { updateCourse, deleteCourse } from '@/lib/courseModel'
import { UpdateCourseInput } from '@/types/afterschool'

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body: UpdateCourseInput = await request.json()
    const course = await updateCourse(params.id, body)

    if (!course) {
      return NextResponse.json({ success: false, error: '과목을 찾을 수 없습니다.' }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: course })
  } catch (error) {
    console.error('과목 수정 오류:', error)
    return NextResponse.json({ success: false, error: '수정에 실패했습니다.' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const success = await deleteCourse(params.id)
    if (!success) {
      return NextResponse.json({ success: false, error: '과목을 찾을 수 없습니다.' }, { status: 404 })
    }
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('과목 삭제 오류:', error)
    return NextResponse.json({ success: false, error: '삭제에 실패했습니다.' }, { status: 500 })
  }
}
