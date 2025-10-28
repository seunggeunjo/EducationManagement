'use client'

import { useState, useEffect } from 'react'
import { Course, Teacher, CreateCourseInput } from '@/types/afterschool'
import Swal from 'sweetalert2'
import TimePicker from '@/components/TimePicker'
import MultiSelect from '@/components/MultiSelect'

export default function CoursesTab() {
  const [courses, setCourses] = useState<Course[]>([])
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [editingCourse, setEditingCourse] = useState<Course | null>(null)
  const [formData, setFormData] = useState<CreateCourseInput>({
    teacherId: '',
    subject: '',
    grades: [],
    daysOfWeek: [],
    startTime: '14:00',
    endTime: '15:00',
    maxStudents: 10,
    monthlyFee: 0,
  })

  useEffect(() => {
    fetchCourses()
    fetchTeachers()
  }, [])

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

  const fetchTeachers = async () => {
    try {
      const response = await fetch('/api/teachers')
      const data = await response.json()
      if (data.success) {
        setTeachers(data.data)
      }
    } catch (error) {
      console.error('교사 조회 오류:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.teacherId || !formData.subject || formData.grades.length === 0 ||
        formData.daysOfWeek.length === 0 || !formData.startTime || !formData.endTime) {
      await Swal.fire({
        icon: 'error',
        title: '입력 오류',
        text: '모든 필수 항목을 입력해주세요.',
      })
      return
    }

    try {
      if (editingCourse) {
        // 수정
        const response = await fetch(`/api/courses/${editingCourse.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        })
        const data = await response.json()

        if (data.success) {
          await Swal.fire({
            icon: 'success',
            title: '수정 완료',
            text: '과목이 성공적으로 수정되었습니다.',
            timer: 1500,
            showConfirmButton: false,
          })
          await fetchCourses()
          setEditingCourse(null)
          resetForm()
        } else {
          await Swal.fire({
            icon: 'error',
            title: '수정 실패',
            text: data.error || '과목 수정에 실패했습니다.',
          })
        }
      } else {
        // 등록
        const response = await fetch('/api/courses', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        })
        const data = await response.json()

        if (data.success) {
          await Swal.fire({
            icon: 'success',
            title: '등록 완료',
            text: '과목이 성공적으로 등록되었습니다.',
            timer: 1500,
            showConfirmButton: false,
          })
          await fetchCourses()
          resetForm()
        } else {
          await Swal.fire({
            icon: 'error',
            title: '등록 실패',
            text: data.error || '과목 등록에 실패했습니다.',
          })
        }
      }
    } catch (error) {
      await Swal.fire({
        icon: 'error',
        title: '오류',
        text: '과목 처리 중 오류가 발생했습니다.',
      })
    }
  }

  const handleEdit = (course: Course) => {
    setEditingCourse(course)
    setFormData({
      teacherId: course.teacherId,
      subject: course.subject,
      grades: course.grades || [],
      daysOfWeek: course.daysOfWeek || [],
      startTime: course.startTime,
      endTime: course.endTime,
      maxStudents: course.maxStudents,
      monthlyFee: course.monthlyFee,
    })
  }

  const handleDelete = async (id: string) => {
    const result = await Swal.fire({
      title: '과목 삭제',
      text: '정말로 이 과목을 삭제하시겠습니까?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: '삭제',
      cancelButtonText: '취소',
    })

    if (result.isConfirmed) {
      try {
        const response = await fetch(`/api/courses/${id}`, {
          method: 'DELETE',
        })
        const data = await response.json()

        if (data.success) {
          await Swal.fire({
            icon: 'success',
            title: '삭제 완료',
            text: '과목이 성공적으로 삭제되었습니다.',
            timer: 1500,
            showConfirmButton: false,
          })
          await fetchCourses()
        } else {
          await Swal.fire({
            icon: 'error',
            title: '삭제 실패',
            text: data.error || '과목 삭제에 실패했습니다.',
          })
        }
      } catch (error) {
        await Swal.fire({
          icon: 'error',
          title: '오류',
          text: '과목 삭제 중 오류가 발생했습니다.',
        })
      }
    }
  }

  const resetForm = () => {
    setFormData({
      teacherId: '',
      subject: '',
      grades: [],
      daysOfWeek: [],
      startTime: '14:00',
      endTime: '15:00',
      maxStudents: 10,
      monthlyFee: 0,
    })
  }

  const getTeacherName = (teacherId: string) => {
    const teacher = teachers.find(t => t.id === teacherId)
    return teacher ? teacher.name : '알 수 없음'
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* 과목 등록/수정 폼 */}
      <div className="bg-white rounded-xl shadow-sm p-6 border-2 border-gray-200">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">
          {editingCourse ? '과목 수정' : '과목 등록'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 교사 선택 */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              담당 교사 *
            </label>
            <select
              value={formData.teacherId}
              onChange={(e) => {
                const selectedTeacher = teachers.find(t => t.id === e.target.value)
                setFormData({
                  ...formData,
                  teacherId: e.target.value,
                  subject: selectedTeacher ? selectedTeacher.subject : formData.subject
                })
              }}
              className="w-full px-4 py-3 text-gray-900 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              <option value="">교사를 선택하세요</option>
              {teachers.map((teacher) => (
                <option key={teacher.id} value={teacher.id}>
                  {teacher.name} - {teacher.subject}
                </option>
              ))}
            </select>
          </div>

          {/* 과목명 */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              과목명 *
            </label>
            <input
              type="text"
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              placeholder="예: 수학, 영어, 과학"
              className="w-full px-4 py-3 text-gray-900 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-gray-500"
              required
            />
          </div>

          {/* 대상 학년 */}
          <MultiSelect
            label="대상 학년"
            options={[
              { value: '1학년', label: '1학년' },
              { value: '2학년', label: '2학년' },
              { value: '3학년', label: '3학년' },
              { value: '4학년', label: '4학년' },
              { value: '5학년', label: '5학년' },
              { value: '6학년', label: '6학년' },
            ]}
            selectedValues={formData.grades}
            onChange={(values) => setFormData({ ...formData, grades: values })}
            required
          />

          {/* 요일 */}
          <MultiSelect
            label="요일"
            options={[
              { value: '월', label: '월요일' },
              { value: '화', label: '화요일' },
              { value: '수', label: '수요일' },
              { value: '목', label: '목요일' },
              { value: '금', label: '금요일' },
            ]}
            selectedValues={formData.daysOfWeek}
            onChange={(values) => setFormData({ ...formData, daysOfWeek: values })}
            required
          />

          {/* 시간 */}
          <div className="grid grid-cols-2 gap-4">
            <TimePicker
              label="시작 시간"
              value={formData.startTime}
              onChange={(value) => setFormData({ ...formData, startTime: value })}
              required
            />
            <TimePicker
              label="종료 시간"
              value={formData.endTime}
              onChange={(value) => setFormData({ ...formData, endTime: value })}
              required
            />
          </div>

          {/* 정원 */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              최대 정원 *
            </label>
            <input
              type="number"
              value={formData.maxStudents}
              onChange={(e) => setFormData({ ...formData, maxStudents: parseInt(e.target.value) || 0 })}
              min="1"
              max="30"
              className="w-full px-4 py-3 text-gray-900 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          {/* 수강료 */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              월 수강료 (원) *
            </label>
            <input
              type="number"
              value={formData.monthlyFee}
              onChange={(e) => setFormData({ ...formData, monthlyFee: parseInt(e.target.value) || 0 })}
              min="0"
              step="1000"
              className="w-full px-4 py-3 text-gray-900 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          {/* 버튼 */}
          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors text-base font-semibold"
            >
              {editingCourse ? '수정' : '등록'}
            </button>
            {editingCourse && (
              <button
                type="button"
                onClick={() => {
                  setEditingCourse(null)
                  resetForm()
                }}
                className="flex-1 bg-gray-500 text-white py-3 px-6 rounded-lg hover:bg-gray-600 transition-colors text-base font-semibold"
              >
                취소
              </button>
            )}
          </div>
        </form>
      </div>

      {/* 과목 목록 */}
      <div className="bg-white rounded-xl shadow-sm p-6 border-2 border-gray-200">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">과목 목록</h2>

        <div className="space-y-3 max-h-[600px] overflow-y-auto">
          {courses.length === 0 ? (
            <p className="text-gray-500 text-center py-8">등록된 과목이 없습니다.</p>
          ) : (
            courses.map((course) => (
              <div
                key={course.id}
                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-bold text-lg text-gray-900">{course.subject}</h3>
                    <p className="text-sm text-gray-600">
                      담당: {getTeacherName(course.teacherId)} | 대상: {course.grades?.join(', ') || ''}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(course)}
                      className="px-3 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600 transition-colors text-sm font-semibold"
                    >
                      수정
                    </button>
                    <button
                      onClick={() => handleDelete(course.id)}
                      className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 transition-colors text-sm font-semibold"
                    >
                      삭제
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="text-gray-700">
                    <span className="font-semibold">요일:</span> {course.daysOfWeek?.map(d => d + '요일').join(', ') || ''}
                  </div>
                  <div className="text-gray-700">
                    <span className="font-semibold">시간:</span> {course.startTime} - {course.endTime}
                  </div>
                  <div className="text-gray-700">
                    <span className="font-semibold">정원:</span> {course.currentStudents}/{course.maxStudents}명
                  </div>
                  <div className="text-gray-700">
                    <span className="font-semibold">수강료:</span> {course.monthlyFee.toLocaleString()}원/월
                  </div>
                </div>

                {/* 정원 마감 표시 */}
                {course.currentStudents >= course.maxStudents && (
                  <div className="mt-2 bg-red-100 text-red-700 px-3 py-1 rounded text-sm font-semibold text-center">
                    정원 마감
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
