import { NextRequest, NextResponse } from 'next/server'
import { getAllTeachers, createTeacher } from '@/lib/teacherModel'
import { CreateTeacherInput } from '@/types/afterschool'

export async function GET(request: NextRequest) {
  try {
    const teachers = await getAllTeachers()
    return NextResponse.json({ success: true, data: teachers })
  } catch (error) {
    console.error('교사 목록 조회 오류:', error)
    return NextResponse.json(
      { success: false, error: '교사 목록을 불러오는데 실패했습니다.' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: CreateTeacherInput = await request.json()
    const teacher = await createTeacher(body)

    return NextResponse.json({ success: true, data: teacher })
  } catch (error) {
    console.error('교사 생성 오류:', error)
    return NextResponse.json(
      { success: false, error: '교사 생성에 실패했습니다.' },
      { status: 500 }
    )
  }
}
