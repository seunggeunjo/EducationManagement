import { NextRequest, NextResponse } from 'next/server'
import { updateEnrollmentStatus, deleteEnrollment } from '@/lib/enrollmentModel'

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { status } = body

    if (!status || !['pending', 'approved', 'rejected', 'cancelled'].includes(status)) {
      return NextResponse.json(
        { success: false, error: '유효하지 않은 상태값입니다.' },
        { status: 400 }
      )
    }

    const enrollment = await updateEnrollmentStatus(params.id, status)

    if (!enrollment) {
      return NextResponse.json(
        { success: false, error: '수강신청을 찾을 수 없습니다.' },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true, data: enrollment })
  } catch (error) {
    console.error('수강신청 상태 업데이트 오류:', error)
    return NextResponse.json(
      { success: false, error: '수강신청 상태 업데이트에 실패했습니다.' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const deleted = await deleteEnrollment(params.id)

    if (!deleted) {
      return NextResponse.json(
        { success: false, error: '수강신청을 찾을 수 없습니다.' },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('수강신청 삭제 오류:', error)
    return NextResponse.json(
      { success: false, error: '수강신청 삭제에 실패했습니다.' },
      { status: 500 }
    )
  }
}
