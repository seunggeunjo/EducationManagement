import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { getAllStudents, getAllParents } from '@/lib/parentModel'
import { getRedisClient } from '@/lib/redis'

// 현재 로그인한 사용자 정보 가져오기
async function getCurrentUser(): Promise<{ username: string; role: string } | null> {
  const cookieStore = cookies()
  const sessionIdCookie = cookieStore.get('sessionId')

  if (!sessionIdCookie) {
    return null
  }

  try {
    const redis = getRedisClient()
    const sessionData = await redis.get(`session:${sessionIdCookie.value}`)

    if (sessionData) {
      const session = JSON.parse(sessionData)
      const username = session.username || session

      const userData = await redis.hget('auth:users', username)
      if (userData) {
        const user = JSON.parse(userData)
        return { username: user.username, role: user.role }
      }
    }
  } catch (error) {
    console.error('세션 조회 오류:', error)
  }

  return null
}

export async function GET() {
  try {
    const currentUser = await getCurrentUser()
    const students = await getAllStudents()

    // 학부모 계정인 경우 본인 자녀만 반환
    if (currentUser && currentUser.role === 'parent') {
      const parents = await getAllParents()
      const myParent = parents.find(p => p.username === currentUser.username)

      if (myParent) {
        const myStudentIds = myParent.students.map(s => s.id)
        const myStudents = students.filter(s => myStudentIds.includes(s.id))
        return NextResponse.json({ success: true, data: myStudents })
      }

      return NextResponse.json({ success: true, data: [] })
    }

    return NextResponse.json({ success: true, data: students })
  } catch (error) {
    console.error('학생 조회 오류:', error)
    return NextResponse.json({ success: false, error: '조회에 실패했습니다.' }, { status: 500 })
  }
}
