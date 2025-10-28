import { NextRequest, NextResponse } from 'next/server'
import { getAllEnrollments, createEnrollment } from '@/lib/enrollmentModel'
import { CreateEnrollmentInput } from '@/types/afterschool'

export async function GET(request: NextRequest) {
  try {
    const enrollments = await getAllEnrollments()
    return NextResponse.json({ success: true, data: enrollments })
  } catch (error) {
    console.error('수강신청 목록 조회 오류:', error)
    return NextResponse.json(
      { success: false, error: '수강신청 목록을 불러오는데 실패했습니다.' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: CreateEnrollmentInput = await request.json()
    const enrollment = await createEnrollment(body)

    return NextResponse.json({ success: true, data: enrollment })
  } catch (error) {
    console.error('수강신청 생성 오류:', error)
    return NextResponse.json(
      { success: false, error: '수강신청 생성에 실패했습니다.' },
      { status: 500 }
    )
  }
}
