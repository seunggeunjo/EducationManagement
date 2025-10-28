'use client'

import { useState, useEffect } from 'react'
import ImageCarousel from '@/components/ImageCarousel'

interface Enrollment {
  id: string
  studentId: string
  courseId: string
  month: string
  status: string
  createdAt: Date
  updatedAt: Date
}

interface Student {
  id: string
  studentName: string
  parentId: string
  grade: number
  age: number
}

interface Course {
  id: string
  subject: string
  teacherId: string
  grades: string[]
  daysOfWeek: string[]
  startTime: string
  endTime: string
  monthlyFee: number
  maxStudents: number
  currentStudents: number
}

interface Teacher {
  id: string
  name: string
  subject: string
}

interface EnrollmentWithDetails {
  id: string
  studentName: string
  courseName: string
  teacherName: string
  fee: number
  schedule: string
  status: string
}

interface User {
  username: string
  name: string
  role: 'admin' | 'teacher' | 'parent'
}

export default function MainTab() {
  const [enrollments, setEnrollments] = useState<EnrollmentWithDetails[]>([])
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      // 현재 사용자 정보 가져오기
      const userResponse = await fetch('/api/auth/me')
      const userData = await userResponse.json()
      if (userData.success) {
        setUser(userData.data)
      }

      // 수강 신청, 학생, 과목, 교사 정보 가져오기
      const [enrollResponse, studentsResponse, coursesResponse, teachersResponse] = await Promise.all([
        fetch('/api/enrollments'),
        fetch('/api/students'),
        fetch('/api/courses'),
        fetch('/api/teachers')
      ])

      const enrollData = await enrollResponse.json()
      const studentsData = await studentsResponse.json()
      const coursesData = await coursesResponse.json()
      const teachersData = await teachersResponse.json()

      console.log('Enrollment Data:', enrollData)
      console.log('Students Data:', studentsData)
      console.log('Courses Data:', coursesData)
      console.log('Teachers Data:', teachersData)

      if (enrollData.success && studentsData.success && coursesData.success) {
        const students: Student[] = studentsData.data || []
        const courses: Course[] = coursesData.data || []
        const teachers: Teacher[] = teachersData.data || []
        const rawEnrollments: Enrollment[] = enrollData.data || []

        console.log('Raw enrollments count:', rawEnrollments.length)

        // 수강 신청에 상세 정보 추가
        const enrollmentsWithDetails: EnrollmentWithDetails[] = rawEnrollments.map(enrollment => {
          const student = students.find(s => s.id === enrollment.studentId)
          const course = courses.find(c => c.id === enrollment.courseId)
          const teacher = teachers.find(t => t.id === course?.teacherId)

          console.log('Enrollment:', enrollment.id, 'Student:', student?.studentName, 'Course:', course?.subject, 'Teacher:', teacher?.name)

          return {
            id: enrollment.id,
            studentName: student?.studentName || '알 수 없음',
            courseName: course?.subject || '알 수 없음',
            teacherName: teacher?.name || '알 수 없음',
            fee: course?.monthlyFee || 0,
            schedule: course ? `${course.daysOfWeek.join('/')}요일 ${course.startTime}-${course.endTime}` : '-',
            status: enrollment.status
          }
        })

        console.log('Enrollments with details:', enrollmentsWithDetails)
        setEnrollments(enrollmentsWithDetails)
      }
    } catch (error) {
      console.error('데이터 조회 오류:', error)
    } finally {
      setLoading(false)
    }
  }

  // 월별 납부 금액 계산
  const calculateMonthlyPayment = () => {
    if (!user) return 0

    if (user.role === 'parent') {
      // 학부모는 본인 자녀의 수강료만
      return enrollments
        .filter(e => e.status === 'approved')
        .reduce((sum, e) => sum + e.fee, 0)
    } else {
      // 관리자/교사는 전체 수강료
      return enrollments
        .filter(e => e.status === 'approved')
        .reduce((sum, e) => sum + e.fee, 0)
    }
  }

  const monthlyPayment = calculateMonthlyPayment()

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-gray-500">데이터를 불러오는 중...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* 이미지 캐러셀 */}
      <ImageCarousel />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 수강 신청 요약 */}
        <div className="bg-white rounded-xl shadow-sm p-6 border-2 border-gray-200">
          <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
            <span>수강 신청 현황</span>
            <span className="text-lg font-normal text-gray-400 ml-auto">총 {enrollments.length}건</span>
          </h2>

          <div className="space-y-3 max-h-[400px] overflow-y-auto">
            {enrollments.length === 0 ? (
              <p className="text-gray-500 text-center py-8">수강 신청 내역이 없습니다.</p>
            ) : (
              enrollments.slice(0, 10).map((enrollment) => (
                <div
                  key={enrollment.id}
                  className="border-2 border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-bold text-lg text-gray-900">{enrollment.courseName}</h3>
                      <p className="text-sm text-gray-600">학생: {enrollment.studentName}</p>
                      <p className="text-sm text-gray-600">교사: {enrollment.teacherName}</p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        enrollment.status === 'approved'
                          ? 'bg-green-100 text-green-700 border border-green-300'
                          : enrollment.status === 'pending'
                          ? 'bg-yellow-100 text-yellow-700 border border-yellow-300'
                          : 'bg-red-100 text-red-700 border border-red-300'
                      }`}
                    >
                      {enrollment.status === 'approved'
                        ? '승인'
                        : enrollment.status === 'pending'
                        ? '대기'
                        : '거절'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center mt-3 pt-3 border-t border-gray-200">
                    <span className="text-sm text-gray-600">{enrollment.schedule || '-'}</span>
                    <span className="text-lg font-bold text-blue-600">
                      {(enrollment.fee || 0).toLocaleString()}원
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* 월별 납부 금액 */}
        <div className="bg-white rounded-xl shadow-sm p-6 border-2 border-gray-200">
          <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>이달의 수강료</span>
          </h2>

          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-8 border-2 border-blue-200">
            <div className="text-center">
              <p className="text-gray-600 mb-2">
                {user?.role === 'parent' ? '내 자녀 수강료' : '전체 수강료'}
              </p>
              <p className="text-5xl font-bold text-blue-600 mb-4">
                {monthlyPayment.toLocaleString()}
                <span className="text-2xl ml-2">원</span>
              </p>
              <div className="flex justify-center gap-4 mt-6">
                <div className="text-center">
                  <p className="text-sm text-gray-600">승인된 수강</p>
                  <p className="text-2xl font-bold text-green-600">
                    {enrollments.filter(e => e.status === 'approved').length}건
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600">대기 중</p>
                  <p className="text-2xl font-bold text-yellow-600">
                    {enrollments.filter(e => e.status === 'pending').length}건
                  </p>
                </div>
              </div>
            </div>
          </div>

          {user?.role !== 'parent' && (
            <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <h3 className="font-semibold text-gray-800 mb-3">수강생별 현황</h3>
              <div className="space-y-2">
                {Array.from(new Set(enrollments.map(e => e.studentName)))
                  .slice(0, 5)
                  .map((studentName) => {
                    const studentEnrollments = enrollments.filter(e => e.studentName === studentName && e.status === 'approved')
                    const studentTotal = studentEnrollments.reduce((sum, e) => sum + e.fee, 0)
                    return (
                      <div key={studentName} className="flex justify-between items-center">
                        <span className="text-sm text-gray-700">{studentName}</span>
                        <span className="text-sm font-semibold text-blue-600">
                          {studentTotal.toLocaleString()}원
                        </span>
                      </div>
                    )
                  })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
