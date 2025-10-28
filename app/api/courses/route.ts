import { NextRequest, NextResponse } from 'next/server'
import { getAllCourses, createCourse } from '@/lib/courseModel'
import { CreateCourseInput } from '@/types/afterschool'

export async function GET(request: NextRequest) {
  try {
    const courses = await getAllCourses()
    return NextResponse.json({ success: true, data: courses })
  } catch (error) {
    console.error('과목 목록 조회 오류:', error)
    return NextResponse.json(
      { success: false, error: '과목 목록을 불러오는데 실패했습니다.' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: CreateCourseInput = await request.json()
    const course = await createCourse(body)

    return NextResponse.json({ success: true, data: course })
  } catch (error) {
    console.error('과목 생성 오류:', error)
    return NextResponse.json(
      { success: false, error: '과목 생성에 실패했습니다.' },
      { status: 500 }
    )
  }
}
