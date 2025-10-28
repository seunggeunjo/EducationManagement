'use client'

import { useState, useEffect } from 'react'
import { Enrollment, Student, Course, CreateEnrollmentInput } from '@/types/afterschool'
import Swal from 'sweetalert2'

interface EnrollmentWithInfo extends Enrollment {
  studentName?: string
  courseName?: string
}

export default function EnrollmentsTab() {
  const [enrollments, setEnrollments] = useState<EnrollmentWithInfo[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [selectedMonth, setSelectedMonth] = useState<string>('')
  const [currentUser, setCurrentUser] = useState<{ role: string } | null>(null)
  const [formData, setFormData] = useState<CreateEnrollmentInput>({
    studentId: '',
    courseId: '',
    month: '',
    teacherId: '', // 선생님 ID 추가 
  })

  useEffect(() => {
    // 현재 월을 기본값으로 설정
    const now = new Date()
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    setSelectedMonth(currentMonth)
    setFormData({ ...formData, month: currentMonth })

    fetchCurrentUser()
    fetchEnrollments()
    fetchStudents()
    fetchCourses()
  }, [])

  const fetchCurrentUser = async () => {
    try {
      const response = await fetch('/api/auth/me')
      const data = await response.json()
      if (data.success) {
        setCurrentUser(data.data)
      }
    } catch (error) {
      console.error('사용자 정보 조회 오류:', error)
    }
  }

  const fetchEnrollments = async () => {
    try {
      const response = await fetch('/api/enrollments')
      const data = await response.json()
      if (data.success) {
        setEnrollments(data.data)
      }
    } catch (error) {
      console.error('수강 신청 조회 오류:', error)
    }
  }

  const fetchStudents = async () => {
    try {
      const response = await fetch('/api/students')
      const data = await response.json()
      if (data.success) {
        setStudents(data.data)
      }
    } catch (error) {
      console.error('학생 조회 오류:', error)
    }
  }

  const fetchCourses = async () => {
    try {
      const response = await fetch('/api/courses')
      const data = await response.json()
      if (data.success) {
        setCourses(data.data)
      }
    } catch (error) {
      console.error('과목 조회 오류:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.studentId || !formData.courseId || !formData.month) {
      await Swal.fire({
        icon: 'error',
        title: '입력 오류',
        text: '모든 필수 항목을 입력해주세요.',
      })
      return
    }

    // 중복 신청 체크
    const isDuplicate = enrollments.some(e =>
      e.studentId === formData.studentId &&
      e.courseId === formData.courseId &&
      e.month === formData.month &&
      e.status !== 'cancelled' &&
      e.status !== 'rejected'
    )

    if (isDuplicate) {
      await Swal.fire({
        icon: 'warning',
        title: '중복 신청',
        text: '이미 동일한 과목에 신청한 내역이 있습니다.',
      })
      return
    }

    try {
      const response = await fetch('/api/enrollments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      const data = await response.json()

      if (data.success) {
        await Swal.fire({
          icon: 'success',
          title: '신청 완료',
          text: '수강 신청이 성공적으로 완료되었습니다.',
          timer: 1500,
          showConfirmButton: false,
        })
        await fetchEnrollments()
        await fetchCourses() // 정원 업데이트를 위해 재조회
        resetForm()
      } else {
        await Swal.fire({
          icon: 'error',
          title: '신청 실패',
          text: data.error || '수강 신청에 실패했습니다.',
        })
      }
    } catch (error) {
      await Swal.fire({
        icon: 'error',
        title: '오류',
        text: '수강 신청 중 오류가 발생했습니다.',
      })
    }
  }

  const handleStatusUpdate = async (id: string, status: 'approved' | 'rejected') => {
    const statusText = status === 'approved' ? '승인' : '거절'
    const result = await Swal.fire({
      title: `수강 신청 ${statusText}`,
      text: `정말로 이 수강 신청을 ${statusText}하시겠습니까?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: status === 'approved' ? '#10b981' : '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: statusText,
      cancelButtonText: '취소',
    })

    if (result.isConfirmed) {
      try {
        const response = await fetch(`/api/enrollments/${id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status }),
        })
        const data = await response.json()

        if (data.success) {
          await Swal.fire({
            icon: 'success',
            title: `${statusText} 완료`,
            text: `수강 신청이 성공적으로 ${statusText}되었습니다.`,
            timer: 1500,
            showConfirmButton: false,
          })
          await fetchEnrollments()
          await fetchCourses()
        } else {
          await Swal.fire({
            icon: 'error',
            title: `${statusText} 실패`,
            text: data.error || `수강 신청 ${statusText}에 실패했습니다.`,
          })
        }
      } catch (error) {
        await Swal.fire({
          icon: 'error',
          title: '오류',
          text: `수강 신청 ${statusText} 중 오류가 발생했습니다.`,
        })
      }
    }
  }

  const handleDelete = async (id: string) => {
    const result = await Swal.fire({
      title: '수강 신청 취소',
      text: '정말로 이 수강 신청을 취소하시겠습니까?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: '취소',
      cancelButtonText: '닫기',
    })

    if (result.isConfirmed) {
      try {
        const response = await fetch(`/api/enrollments/${id}`, {
          method: 'DELETE',
        })
        const data = await response.json()

        if (data.success) {
          await Swal.fire({
            icon: 'success',
            title: '취소 완료',
            text: '수강 신청이 성공적으로 취소되었습니다.',
            timer: 1500,
            showConfirmButton: false,
          })
          await fetchEnrollments()
          await fetchCourses() // 정원 업데이트를 위해 재조회
        } else {
          await Swal.fire({
            icon: 'error',
            title: '취소 실패',
            text: data.error || '수강 신청 취소에 실패했습니다.',
          })
        }
      } catch (error) {
        await Swal.fire({
          icon: 'error',
          title: '오류',
          text: '수강 신청 취소 중 오류가 발생했습니다.',
        })
      }
    }
  }

  const resetForm = () => {
    setFormData({
      studentId: '',
      courseId: '',
      month: selectedMonth,
      teacherId: '',
    })
  }

  const getStudentName = (studentId: string) => {
    const student = students.find(s => s.id === studentId)
    return student ? `${student.studentName} (${student.grade}학년)` : '알 수 없음'
  }

  const getCourseName = (courseId: string) => {
    const course = courses.find(c => c.id === courseId)
    return course ? `${course.subject} (${course.daysOfWeek?.join('/') || ''}요일 ${course.startTime})` : '알 수 없음'
  }

  const getCourseDetails = (courseId: string) => {
    return courses.find(c => c.id === courseId)
  }

  const handleDayClick = async (day: number, dayEnrollments: EnrollmentWithInfo[]) => {
    if (dayEnrollments.length === 0) return

    const statusLabels = {
      pending: '대기중',
      approved: '승인됨',
      rejected: '거절됨',
      cancelled: '취소됨'
    }

    const enrollmentsList = dayEnrollments.map(enrollment => {
      const student = students.find(s => s.id === enrollment.studentId)
      const course = courses.find(c => c.id === enrollment.courseId)
      const statusLabel = statusLabels[enrollment.status as keyof typeof statusLabels] || enrollment.status

      return `
        <div style="text-align: left; padding: 12px; margin: 8px 0; background: #f9fafb; border-radius: 8px; border-left: 4px solid ${
          enrollment.status === 'approved' ? '#10b981' :
          enrollment.status === 'pending' ? '#f59e0b' :
          enrollment.status === 'rejected' ? '#ef4444' : '#6b7280'
        };">
          <div style="font-weight: bold; font-size: 15px; margin-bottom: 4px;">
            ${course?.subject || '알 수 없음'}
          </div>
          <div style="font-size: 13px; color: #6b7280;">
            학생: ${student?.studentName || '알 수 없음'} (${student?.grade || '?'}학년)
          </div>
          <div style="font-size: 13px; color: #6b7280;">
            시간: ${course?.startTime || ''} - ${course?.endTime || ''}
          </div>
          <div style="font-size: 13px; color: #6b7280;">
            요일: ${course?.daysOfWeek?.join(', ') || ''}
          </div>
          <div style="font-size: 13px; font-weight: 600; margin-top: 4px; color: ${
            enrollment.status === 'approved' ? '#10b981' :
            enrollment.status === 'pending' ? '#f59e0b' :
            enrollment.status === 'rejected' ? '#ef4444' : '#6b7280'
          };">
            상태: ${statusLabel}
          </div>
        </div>
      `
    }).join('')

    await Swal.fire({
      title: `${selectedMonth.split('-')[0]}년 ${selectedMonth.split('-')[1]}월 ${day}일`,
      html: `
        <div style="max-height: 400px; overflow-y: auto;">
          <p style="font-size: 14px; color: #6b7280; margin-bottom: 16px;">
            총 ${dayEnrollments.length}개의 수강 신청이 있습니다.
          </p>
          ${enrollmentsList}
        </div>
      `,
      width: '600px',
      confirmButtonText: '닫기',
      confirmButtonColor: '#3b82f6'
    })
  }

  // 월별 필터링된 수강 신청 목록
  const filteredEnrollments = enrollments.filter(e => e.month === selectedMonth)

  // 달력 생성을 위한 함수
  const generateCalendar = () => {
    if (!selectedMonth) return []

    const [year, month] = selectedMonth.split('-').map(Number)
    const firstDay = new Date(year, month - 1, 1)
    const lastDay = new Date(year, month, 0)
    const daysInMonth = lastDay.getDate()
    const startDayOfWeek = firstDay.getDay()

    const calendar = []
    let week = []

    // 빈 칸 채우기 (월의 시작 전)
    for (let i = 0; i < startDayOfWeek; i++) {
      week.push(null)
    }

    // 날짜 채우기
    for (let day = 1; day <= daysInMonth; day++) {
      week.push(day)
      if (week.length === 7) {
        calendar.push(week)
        week = []
      }
    }

    // 마지막 주 빈 칸 채우기
    if (week.length > 0) {
      while (week.length < 7) {
        week.push(null)
      }
      calendar.push(week)
    }

    return calendar
  }

  const calendar = generateCalendar()

  return (
    <div className="space-y-6">
      {/* 월 선택 헤더 */}
      <div className="bg-white rounded-xl shadow-sm p-4 border-2 border-gray-200">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <svg className="w-7 h-7 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            수강 신청 관리
          </h2>
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => {
              setSelectedMonth(e.target.value)
              setFormData({ ...formData, month: e.target.value })
            }}
            className="px-4 py-2 text-gray-900 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* 메인 레이아웃: 폼/목록과 달력을 나란히 배치 */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* 좌측: 수강 신청 폼 + 목록 */}
        <div className="xl:col-span-1 space-y-6">
          {/* 수강 신청 폼 */}
          <div className="bg-white rounded-xl shadow-sm p-6 border-2 border-blue-200">
            <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              새 수강 신청
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* 학생 선택 */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  학생 선택 *
                </label>
                <select
                  value={formData.studentId}
                  onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                  className="w-full px-4 py-3 text-gray-900 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="">학생을 선택하세요</option>
                  {students.map((student) => (
                    <option key={student.id} value={student.id}>
                      {student.studentName} ({student.grade}학년, {student.age}세)
                    </option>
                  ))}
                </select>
              </div>

              {/* 과목 선택 */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  과목 선택 *
                </label>
                <select
                  value={formData.courseId}
                  onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
                  className="w-full px-4 py-3 text-gray-900 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="">과목을 선택하세요</option>
                  {courses.map((course) => (
                    <option key={course.id} value={course.id} disabled={course.currentStudents >= course.maxStudents}>
                      {course.subject} ({course.grades?.join(',') || ''}) - {course.daysOfWeek?.join('/') || ''}요일
                      [{course.currentStudents}/{course.maxStudents}]
                      {course.currentStudents >= course.maxStudents && ' [마감]'}
                    </option>
                  ))}
                </select>
              </div>

              {/* 선택된 과목 상세 정보 */}
              {formData.courseId && (
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  {(() => {
                    const course = getCourseDetails(formData.courseId)
                    return course ? (
                      <div className="space-y-1 text-sm">
                        <div className="font-semibold text-blue-900">과목 정보</div>
                        <div className="text-blue-800">수강료: {course.monthlyFee.toLocaleString()}원/월</div>
                        <div className="text-blue-800">정원: {course.currentStudents}/{course.maxStudents}명</div>
                        <div className="text-blue-800">{course.daysOfWeek?.join('/') || ''}요일 {course.startTime}~{course.endTime}</div>
                      </div>
                    ) : null
                  })()}
                </div>
              )}

              {/* 신청 월 */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  신청 월 *
                </label>
                <input
                  type="month"
                  value={formData.month}
                  onChange={(e) => setFormData({ ...formData, month: e.target.value })}
                  className="w-full px-4 py-3 text-gray-900 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              {/* 버튼 */}
              <button
                type="submit"
                className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors text-base font-semibold shadow-md"
              >
                📝 수강 신청하기
              </button>
            </form>
          </div>

          {/* 수강 신청 목록 */}
          <div className="bg-white rounded-xl shadow-sm p-6 border-2 border-gray-200">
            <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              신청 목록 ({filteredEnrollments.length}건)
            </h3>

            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
              {filteredEnrollments.length === 0 ? (
                <p className="text-gray-500 text-center py-12 text-sm">
                  <span className="text-4xl block mb-2">📭</span>
                  이번 달 수강 신청 내역이 없습니다.
                </p>
              ) : (
                filteredEnrollments.map((enrollment) => {
                  const course = getCourseDetails(enrollment.courseId)
                  const statusConfig = {
                    pending: { bg: 'bg-yellow-50', border: 'border-yellow-300', text: 'text-yellow-700', label: '대기중' },
                    approved: { bg: 'bg-green-50', border: 'border-green-300', text: 'text-green-700', label: '승인됨' },
                    rejected: { bg: 'bg-red-50', border: 'border-red-300', text: 'text-red-700', label: '거절됨' },
                    cancelled: { bg: 'bg-gray-50', border: 'border-gray-300', text: 'text-gray-700', label: '취소됨' },
                  }
                  const statusInfo = statusConfig[enrollment.status as keyof typeof statusConfig]

                  return (
                    <div
                      key={enrollment.id}
                      className={`${statusInfo.bg} border-2 ${statusInfo.border} rounded-lg p-3 hover:shadow-md transition-all`}
                    >
                      {/* 헤더 */}
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex-1">
                          <h4 className="font-bold text-sm text-gray-900">
                            {getStudentName(enrollment.studentId)}
                          </h4>
                          <p className="text-xs text-gray-600">{course?.subject}</p>
                        </div>
                        <div className={`px-2 py-1 rounded-full text-xs font-bold ${statusInfo.text}`}>
                          {statusInfo.label}
                        </div>
                      </div>

                      {/* 과목 정보 */}
                      {course && (
                        <div className="text-xs text-gray-700 mb-2 space-y-0.5">
                          <div>{course.monthlyFee.toLocaleString()}원/월</div>
                          <div>{course.daysOfWeek?.join('/') || ''}요일 {course.startTime}~{course.endTime}</div>
                        </div>
                      )}

                      {/* 액션 버튼 */}
                      <div className="flex gap-1.5 mt-2">
                        {enrollment.status === 'pending' && (currentUser?.role === 'teacher' || currentUser?.role === 'admin') && (
                          <>
                            <button
                              onClick={() => handleStatusUpdate(enrollment.id, 'approved')}
                              className="flex-1 px-2 py-1.5 bg-green-600 text-white rounded text-xs font-semibold hover:bg-green-700 transition-colors"
                            >
                              ✓ 승인
                            </button>
                            <button
                              onClick={() => handleStatusUpdate(enrollment.id, 'rejected')}
                              className="flex-1 px-2 py-1.5 bg-red-600 text-white rounded text-xs font-semibold hover:bg-red-700 transition-colors"
                            >
                              ✗ 거절
                            </button>
                          </>
                        )}
                        {enrollment.status !== 'cancelled' && (
                          <button
                            onClick={() => handleDelete(enrollment.id)}
                            className={`${enrollment.status === 'pending' && (currentUser?.role === 'teacher' || currentUser?.role === 'admin') ? 'flex-1' : 'w-full'} px-2 py-1.5 bg-gray-600 text-white rounded text-xs font-semibold hover:bg-gray-700 transition-colors`}
                          >
                            삭제
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </div>

        {/* 우측: 달력 뷰 */}
        <div className="xl:col-span-2">
          <div className="bg-white rounded-xl shadow-sm p-6 border-2 border-gray-200 h-full">
            <div className="mb-4">
              <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                월간 일정 ({selectedMonth})
              </h3>
              <p className="text-sm text-gray-600 mt-1">날짜를 클릭하면 해당 날짜의 수강 신청 내역을 확인할 수 있습니다.</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    {['일', '월', '화', '수', '목', '금', '토'].map((day, idx) => (
                      <th
                        key={day}
                        className={`p-2 text-center font-semibold border border-gray-300 text-sm ${
                          idx === 0 ? 'text-red-600 bg-red-50' : idx === 6 ? 'text-blue-600 bg-blue-50' : 'text-gray-700 bg-gray-50'
                        }`}
                      >
                        {day}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {calendar.map((week, weekIdx) => (
                    <tr key={weekIdx}>
                      {week.map((day, dayIdx) => {
                        const dayEnrollments = day
                          ? filteredEnrollments.filter(e => {
                              const enrollDate = new Date(e.createdAt)
                              return enrollDate.getDate() === day
                            })
                          : []

                        return (
                          <td
                            key={dayIdx}
                            className={`p-2 border border-gray-300 align-top h-20 ${
                              day ? 'bg-white hover:bg-blue-50 cursor-pointer transition-colors' : 'bg-gray-100'
                            }`}
                            onClick={() => day && handleDayClick(day, dayEnrollments)}
                          >
                            {day && (
                              <div>
                                <div
                                  className={`text-xs font-semibold mb-1 ${
                                    dayIdx === 0 ? 'text-red-600' : dayIdx === 6 ? 'text-blue-600' : 'text-gray-700'
                                  }`}
                                >
                                  {day}
                                </div>
                                <div className="space-y-0.5">
                                  {dayEnrollments.slice(0, 2).map(enrollment => {
                                    const course = getCourseDetails(enrollment.courseId)
                                    const calendarStatusConfig = {
                                      pending: { bg: 'bg-yellow-100', text: 'text-yellow-800' },
                                      approved: { bg: 'bg-green-100', text: 'text-green-800' },
                                      rejected: { bg: 'bg-red-100', text: 'text-red-800' },
                                      cancelled: { bg: 'bg-gray-100', text: 'text-gray-800' },
                                    }
                                    const calendarStatus = calendarStatusConfig[enrollment.status as keyof typeof calendarStatusConfig]

                                    return (
                                      <div
                                        key={enrollment.id}
                                        className={`text-xs ${calendarStatus.bg} ${calendarStatus.text} px-1 py-0.5 rounded truncate font-medium`}
                                        title={`${getStudentName(enrollment.studentId)} - ${course?.subject} (${enrollment.status === 'pending' ? '대기중' : enrollment.status === 'approved' ? '승인됨' : enrollment.status === 'rejected' ? '거절됨' : '취소됨'})`}
                                      >
                                        {course?.subject}
                                      </div>
                                    )
                                  })}
                                  {dayEnrollments.length > 2 && (
                                    <div className="text-xs text-gray-600 font-medium">
                                      +{dayEnrollments.length - 2}
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
