import { NextRequest, NextResponse } from 'next/server'
import { getParentById, updateParent, deleteParent } from '@/lib/parentModel'
import { UpdateParentInput } from '@/types/afterschool'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const parent = await getParentById(params.id)

    if (!parent) {
      return NextResponse.json(
        { success: false, error: '학부모를 찾을 수 없습니다.' },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true, data: parent })
  } catch (error) {
    console.error('학부모 조회 오류:', error)
    return NextResponse.json(
      { success: false, error: '학부모 조회에 실패했습니다.' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body: UpdateParentInput = await request.json()
    const parent = await updateParent(params.id, body)

    return NextResponse.json({ success: true, data: parent })
  } catch (error) {
    console.error('학부모 수정 오류:', error)
    return NextResponse.json(
      { success: false, error: '학부모 수정에 실패했습니다.' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await deleteParent(params.id)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('학부모 삭제 오류:', error)
    return NextResponse.json(
      { success: false, error: '학부모 삭제에 실패했습니다.' },
      { status: 500 }
    )
  }
}
