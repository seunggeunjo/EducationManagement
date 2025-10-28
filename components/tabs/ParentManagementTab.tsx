'use client'

import { useState, useEffect } from 'react'
import { Parent, Student, UpdateParentInput } from '@/types/afterschool'
import Swal from 'sweetalert2'

interface ParentWithStudents extends Parent {
  students: Student[]
}

interface UnregisteredUser {
  username: string
  name: string
  role: string
  status: string
  createdAt: string
}

export default function ParentManagementTab() {
  const [parents, setParents] = useState<ParentWithStudents[]>([])
  const [unregisteredUsers, setUnregisteredUsers] = useState<UnregisteredUser[]>([])
  const [editingParent, setEditingParent] = useState<ParentWithStudents | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchParents()
    fetchUnregisteredUsers()
  }, [])

  const fetchParents = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/parents')

      // 서버 오류만 처리 (404, 500 등)
      if (!response.ok) {
        throw new Error(`서버 오류: ${response.status}`)
      }

      const data = await response.json()
      if (data.success) {
        setParents(data.data || [])
      } else {
        // API 응답은 정상이지만 success가 false인 경우
        console.error('학부모 조회 실패:', data.error)
        setParents([])
      }
    } catch (error) {
      console.error('학부모 조회 오류:', error)
      await Swal.fire({
        icon: 'error',
        title: '조회 실패',
        text: '학부모 정보를 불러오는데 실패했습니다.',
      })
      setParents([])
    } finally {
      setLoading(false)
    }
  }

  const fetchUnregisteredUsers = async () => {
    try {
      const response = await fetch('/api/parents/unregistered')
      const data = await response.json()
      if (data.success) {
        setUnregisteredUsers(data.data || [])
      } else {
        console.error('미등록 사용자 조회 실패:', data.error)
        setUnregisteredUsers([])
      }
    } catch (error) {
      console.error('미등록 사용자 조회 오류:', error)
      setUnregisteredUsers([])
    }
  }

  const handleRegisterParent = async (user: UnregisteredUser) => {
    const { value: formValues } = await Swal.fire({
      title: `${user.name}님 학부모 등록`,
      html: `
        <div style="text-align: left;">
          <div style="margin-bottom: 15px; padding: 10px; background-color: #f3f4f6; border-radius: 8px;">
            <p style="margin: 0; font-size: 14px;"><strong>계정 ID:</strong> ${user.username}</p>
            <p style="margin: 5px 0 0 0; font-size: 14px;"><strong>이름:</strong> ${user.name}</p>
          </div>
          <div style="margin-bottom: 15px;">
            <label style="display: block; font-weight: bold; margin-bottom: 5px;">전화번호</label>
            <input id="swal-phone" class="swal2-input" placeholder="010-1234-5678" style="width: 90%; margin: 0;">
          </div>
          <div style="margin-bottom: 15px;">
            <label style="display: block; font-weight: bold; margin-bottom: 5px;">이메일</label>
            <input id="swal-email" class="swal2-input" type="email" placeholder="example@email.com" style="width: 90%; margin: 0;">
          </div>
          <div style="margin-bottom: 15px;">
            <label style="display: block; font-weight: bold; margin-bottom: 10px;">자녀 정보</label>
            <div id="students-container"></div>
            <button type="button" id="add-student-btn" class="swal2-confirm swal2-styled" style="margin-top: 10px; background-color: #10b981;">+ 자녀 추가</button>
          </div>
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: '등록',
      cancelButtonText: '취소',
      width: '600px',
      didOpen: () => {
        let studentCount = 0
        const container = document.getElementById('students-container')
        const addBtn = document.getElementById('add-student-btn')

        const addStudentField = () => {
          studentCount++
          const studentDiv = document.createElement('div')
          studentDiv.id = `student-${studentCount}`
          studentDiv.style.cssText = 'margin-bottom: 10px; padding: 10px; background-color: #f9fafb; border-radius: 8px; border: 1px solid #e5e7eb;'
          studentDiv.innerHTML = `
            <div style="display: flex; justify-content: between; align-items: center; margin-bottom: 8px;">
              <span style="font-weight: bold; font-size: 14px;">자녀 ${studentCount}</span>
              <button type="button" class="remove-student-btn" data-id="${studentCount}" style="background-color: #ef4444; color: white; border: none; padding: 4px 12px; border-radius: 4px; cursor: pointer; font-size: 12px;">삭제</button>
            </div>
            <input type="text" class="student-name" placeholder="이름" style="width: 100%; padding: 8px; margin-bottom: 8px; border: 1px solid #d1d5db; border-radius: 4px;">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
              <input type="number" class="student-grade" placeholder="학년 (1-6)" min="1" max="6" value="1" style="width: 100%; padding: 8px; border: 1px solid #d1d5db; border-radius: 4px;">
              <input type="number" class="student-age" placeholder="나이" min="6" max="13" value="7" style="width: 100%; padding: 8px; border: 1px solid #d1d5db; border-radius: 4px;">
            </div>
          `
          container?.appendChild(studentDiv)

          // 삭제 버튼 이벤트
          const removeBtn = studentDiv.querySelector('.remove-student-btn')
          removeBtn?.addEventListener('click', () => {
            studentDiv.remove()
          })
        }

        addBtn?.addEventListener('click', addStudentField)
        addStudentField() // 초기 1명 추가
      },
      preConfirm: () => {
        const phone = (document.getElementById('swal-phone') as HTMLInputElement).value
        const email = (document.getElementById('swal-email') as HTMLInputElement).value

        if (!phone || !email) {
          Swal.showValidationMessage('전화번호와 이메일을 입력해주세요.')
          return null
        }

        const students: any[] = []
        const studentNames = document.querySelectorAll('.student-name')
        const studentGrades = document.querySelectorAll('.student-grade')
        const studentAges = document.querySelectorAll('.student-age')

        for (let i = 0; i < studentNames.length; i++) {
          const name = (studentNames[i] as HTMLInputElement).value
          const grade = parseInt((studentGrades[i] as HTMLInputElement).value)
          const age = parseInt((studentAges[i] as HTMLInputElement).value)

          if (!name || !grade || !age) {
            Swal.showValidationMessage('모든 자녀 정보를 입력해주세요.')
            return null
          }

          students.push({ studentName: name, grade, age })
        }

        if (students.length === 0) {
          Swal.showValidationMessage('최소 1명의 자녀 정보를 입력해주세요.')
          return null
        }

        return { phone, email, students }
      }
    })

    if (formValues) {
      try {
        const response = await fetch('/api/parents', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            parentName: user.name,
            phone: formValues.phone,
            email: formValues.email,
            students: formValues.students,
            targetUsername: user.username, // 관리자가 지정한 사용자로 등록
          }),
        })
        const data = await response.json()

        if (data.success) {
          await Swal.fire({
            icon: 'success',
            title: '등록 완료',
            text: `${user.name}님의 학부모 정보가 등록되었습니다.`,
            timer: 1500,
            showConfirmButton: false,
          })
          await fetchParents()
          await fetchUnregisteredUsers()
        } else {
          await Swal.fire({
            icon: 'error',
            title: '등록 실패',
            text: data.error || '등록에 실패했습니다.',
          })
        }
      } catch (error) {
        await Swal.fire({
          icon: 'error',
          title: '오류',
          text: '등록 중 오류가 발생했습니다.',
        })
      }
    }
  }

  const handleEdit = async (parent: ParentWithStudents) => {
    const { value: formValues } = await Swal.fire({
      title: '학부모 정보 수정',
      html: `
        <div style="text-align: left;">
          <div style="margin-bottom: 15px;">
            <label style="display: block; font-weight: bold; margin-bottom: 5px;">학부모 이름</label>
            <input id="swal-parent-name" class="swal2-input" value="${parent.parentName}" style="width: 90%; margin: 0;">
          </div>
          <div style="margin-bottom: 15px;">
            <label style="display: block; font-weight: bold; margin-bottom: 5px;">전화번호</label>
            <input id="swal-parent-phone" class="swal2-input" value="${parent.phone}" style="width: 90%; margin: 0;">
          </div>
          <div style="margin-bottom: 15px;">
            <label style="display: block; font-weight: bold; margin-bottom: 5px;">이메일</label>
            <input id="swal-parent-email" class="swal2-input" type="email" value="${parent.email}" style="width: 90%; margin: 0;">
          </div>
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: '수정',
      cancelButtonText: '취소',
      preConfirm: () => {
        const parentName = (document.getElementById('swal-parent-name') as HTMLInputElement).value
        const phone = (document.getElementById('swal-parent-phone') as HTMLInputElement).value
        const email = (document.getElementById('swal-parent-email') as HTMLInputElement).value

        if (!parentName || !phone || !email) {
          Swal.showValidationMessage('모든 필드를 입력해주세요.')
          return null
        }

        return { parentName, phone, email }
      }
    })

    if (formValues) {
      try {
        const response = await fetch(`/api/parents/${parent.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formValues),
        })
        const data = await response.json()

        if (data.success) {
          await Swal.fire({
            icon: 'success',
            title: '수정 완료',
            text: '학부모 정보가 성공적으로 수정되었습니다.',
            timer: 1500,
            showConfirmButton: false,
          })
          await fetchParents()
        } else {
          await Swal.fire({
            icon: 'error',
            title: '수정 실패',
            text: data.error || '수정에 실패했습니다.',
          })
        }
      } catch (error) {
        await Swal.fire({
          icon: 'error',
          title: '오류',
          text: '수정 중 오류가 발생했습니다.',
        })
      }
    }
  }

  const handleAddStudent = async (parent: ParentWithStudents) => {
    const { value: formValues } = await Swal.fire({
      title: '학생 추가',
      html: `
        <div style="text-align: left;">
          <div style="margin-bottom: 15px;">
            <label style="display: block; font-weight: bold; margin-bottom: 5px;">학생 이름</label>
            <input id="swal-student-name" class="swal2-input" placeholder="학생 이름" style="width: 90%; margin: 0;">
          </div>
          <div style="margin-bottom: 15px;">
            <label style="display: block; font-weight: bold; margin-bottom: 5px;">학년 (1-6)</label>
            <input id="swal-student-grade" class="swal2-input" type="number" min="1" max="6" placeholder="1" style="width: 90%; margin: 0;">
          </div>
          <div style="margin-bottom: 15px;">
            <label style="display: block; font-weight: bold; margin-bottom: 5px;">나이</label>
            <input id="swal-student-age" class="swal2-input" type="number" min="1" max="20" placeholder="7" style="width: 90%; margin: 0;">
          </div>
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: '추가',
      cancelButtonText: '취소',
      preConfirm: () => {
        const studentName = (document.getElementById('swal-student-name') as HTMLInputElement).value
        const grade = parseInt((document.getElementById('swal-student-grade') as HTMLInputElement).value)
        const age = parseInt((document.getElementById('swal-student-age') as HTMLInputElement).value)

        if (!studentName || !grade || !age) {
          Swal.showValidationMessage('모든 필드를 입력해주세요.')
          return null
        }

        if (grade < 1 || grade > 6) {
          Swal.showValidationMessage('학년은 1-6 사이여야 합니다.')
          return null
        }

        return { studentName, grade, age }
      }
    })

    if (formValues) {
      try {
        const response = await fetch(`/api/parents/${parent.id}/students`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formValues),
        })
        const data = await response.json()

        if (data.success) {
          await Swal.fire({
            icon: 'success',
            title: '추가 완료',
            text: '학생이 성공적으로 추가되었습니다.',
            timer: 1500,
            showConfirmButton: false,
          })
          await fetchParents()
        } else {
          await Swal.fire({
            icon: 'error',
            title: '추가 실패',
            text: data.error || '추가에 실패했습니다.',
          })
        }
      } catch (error) {
        await Swal.fire({
          icon: 'error',
          title: '오류',
          text: '추가 중 오류가 발생했습니다.',
        })
      }
    }
  }

  const handleEditStudent = async (parent: ParentWithStudents, student: Student) => {
    const { value: formValues } = await Swal.fire({
      title: '학생 정보 수정',
      html: `
        <div style="text-align: left;">
          <div style="margin-bottom: 15px;">
            <label style="display: block; font-weight: bold; margin-bottom: 5px;">학생 이름</label>
            <input id="swal-student-name" class="swal2-input" value="${student.studentName}" style="width: 90%; margin: 0;">
          </div>
          <div style="margin-bottom: 15px;">
            <label style="display: block; font-weight: bold; margin-bottom: 5px;">학년 (1-6)</label>
            <input id="swal-student-grade" class="swal2-input" type="number" min="1" max="6" value="${student.grade}" style="width: 90%; margin: 0;">
          </div>
          <div style="margin-bottom: 15px;">
            <label style="display: block; font-weight: bold; margin-bottom: 5px;">나이</label>
            <input id="swal-student-age" class="swal2-input" type="number" min="1" max="20" value="${student.age}" style="width: 90%; margin: 0;">
          </div>
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: '수정',
      cancelButtonText: '취소',
      preConfirm: () => {
        const studentName = (document.getElementById('swal-student-name') as HTMLInputElement).value
        const grade = parseInt((document.getElementById('swal-student-grade') as HTMLInputElement).value)
        const age = parseInt((document.getElementById('swal-student-age') as HTMLInputElement).value)

        if (!studentName || !grade || !age) {
          Swal.showValidationMessage('모든 필드를 입력해주세요.')
          return null
        }

        if (grade < 1 || grade > 6) {
          Swal.showValidationMessage('학년은 1-6 사이여야 합니다.')
          return null
        }

        return { studentName, grade, age }
      }
    })

    if (formValues) {
      try {
        const response = await fetch(`/api/parents/${parent.id}/students/${student.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formValues),
        })
        const data = await response.json()

        if (data.success) {
          await Swal.fire({
            icon: 'success',
            title: '수정 완료',
            text: '학생 정보가 성공적으로 수정되었습니다.',
            timer: 1500,
            showConfirmButton: false,
          })
          await fetchParents()
        } else {
          await Swal.fire({
            icon: 'error',
            title: '수정 실패',
            text: data.error || '수정에 실패했습니다.',
          })
        }
      } catch (error) {
        await Swal.fire({
          icon: 'error',
          title: '오류',
          text: '수정 중 오류가 발생했습니다.',
        })
      }
    }
  }

  const handleDeleteStudent = async (parent: ParentWithStudents, student: Student) => {
    const result = await Swal.fire({
      title: '학생 삭제',
      text: `${student.studentName} 학생을 삭제하시겠습니까?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: '삭제',
      cancelButtonText: '취소',
    })

    if (result.isConfirmed) {
      try {
        const response = await fetch(`/api/parents/${parent.id}/students/${student.id}`, {
          method: 'DELETE',
        })
        const data = await response.json()

        if (data.success) {
          await Swal.fire({
            icon: 'success',
            title: '삭제 완료',
            text: '학생이 성공적으로 삭제되었습니다.',
            timer: 1500,
            showConfirmButton: false,
          })
          await fetchParents()
        } else {
          await Swal.fire({
            icon: 'error',
            title: '삭제 실패',
            text: data.error || '삭제에 실패했습니다.',
          })
        }
      } catch (error) {
        await Swal.fire({
          icon: 'error',
          title: '오류',
          text: '삭제 중 오류가 발생했습니다.',
        })
      }
    }
  }

  const handleDeleteParent = async (parent: ParentWithStudents) => {
    const hasStudents = parent.students.length > 0

    const result = await Swal.fire({
      title: '학부모 삭제',
      html: hasStudents
        ? `<p>${parent.parentName} 학부모를 삭제하시겠습니까?</p><p style="color: red; font-weight: bold;">등록된 학생 ${parent.students.length}명도 함께 삭제됩니다.</p>`
        : `${parent.parentName} 학부모를 삭제하시겠습니까?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: '삭제',
      cancelButtonText: '취소',
    })

    if (result.isConfirmed) {
      try {
        const response = await fetch(`/api/parents/${parent.id}`, {
          method: 'DELETE',
        })
        const data = await response.json()

        if (data.success) {
          await Swal.fire({
            icon: 'success',
            title: '삭제 완료',
            text: '학부모가 성공적으로 삭제되었습니다.',
            timer: 1500,
            showConfirmButton: false,
          })
          await fetchParents()
        } else {
          await Swal.fire({
            icon: 'error',
            title: '삭제 실패',
            text: data.error || '삭제에 실패했습니다.',
          })
        }
      } catch (error) {
        await Swal.fire({
          icon: 'error',
          title: '오류',
          text: '삭제 중 오류가 발생했습니다.',
        })
      }
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6 border-2 border-gray-200">
        <p className="text-gray-500 text-center py-8">로딩 중...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* 미등록 학부모 사용자 섹션 */}
      {unregisteredUsers.length > 0 && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl shadow-sm p-6 border-2 border-blue-200">
          <div className="mb-4 flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                </svg>
                학부모 등록 대기 중인 사용자
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                승인된 학부모 계정이지만 아직 학부모 정보가 등록되지 않은 사용자입니다.
              </p>
            </div>
            <div className="px-4 py-2 bg-blue-600 text-white rounded-lg font-bold text-lg">
              {unregisteredUsers.length}명
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {unregisteredUsers.map((user) => (
              <div
                key={user.username}
                className="bg-white rounded-lg p-4 border-2 border-blue-300 hover:border-blue-500 hover:shadow-lg transition-all"
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">{user.name}</h3>
                    <p className="text-sm text-gray-600">@{user.username}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      가입일: {new Date(user.createdAt).toLocaleDateString('ko-KR')}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleRegisterParent(user)}
                  className="w-full mt-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all font-semibold text-sm shadow-md hover:shadow-lg"
                >
                  학부모 정보 등록
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 등록된 학부모 목록 */}
      <div className="bg-white rounded-xl shadow-sm p-6 border-2 border-gray-200">
        <div className="mb-6 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-800">등록된 학부모</h2>
          <div className="text-sm text-gray-600">
            총 {parents.length}명 | 학생 {parents.reduce((sum, p) => sum + p.students.length, 0)}명
          </div>
        </div>

        <div className="space-y-4 max-h-[700px] overflow-y-auto">
        {parents.length === 0 ? (
          <p className="text-gray-500 text-center py-8">등록된 학부모가 없습니다.</p>
        ) : (
          parents.map((parent) => (
            <div
              key={parent.id}
              className="border-2 border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow"
            >
              {/* 학부모 정보 */}
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{parent.parentName}</h3>
                  <div className="space-y-1">
                    <p className="text-sm text-gray-600">
                      <span className="font-semibold">전화:</span> {parent.phone}
                    </p>
                    <p className="text-sm text-gray-600">
                      <span className="font-semibold">이메일:</span> {parent.email}
                    </p>
                    <p className="text-xs text-gray-500">
                      등록일: {new Date(parent.createdAt).toLocaleDateString('ko-KR')}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(parent)}
                    className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors text-sm font-semibold"
                  >
                    정보 수정
                  </button>
                  <button
                    onClick={() => handleDeleteParent(parent)}
                    className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors text-sm font-semibold"
                  >
                    삭제
                  </button>
                </div>
              </div>

              {/* 학생 목록 */}
              <div className="border-t border-gray-200 pt-4">
                <div className="flex justify-between items-center mb-3">
                  <h4 className="text-sm font-bold text-gray-700">
                    등록된 학생 ({parent.students.length}명)
                  </h4>
                  <button
                    onClick={() => handleAddStudent(parent)}
                    className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 transition-colors text-xs font-semibold"
                  >
                    + 자녀 추가
                  </button>
                </div>
                {parent.students.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {parent.students.map((student) => (
                      <div
                        key={student.id}
                        className="bg-gray-50 rounded-lg p-3 border border-gray-200"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <p className="font-semibold text-gray-900">{student.studentName}</p>
                            <p className="text-sm text-gray-600">
                              {student.grade}학년 | {student.age}세
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2 mt-2">
                          <button
                            onClick={() => handleEditStudent(parent, student)}
                            className="flex-1 px-3 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600 transition-colors text-xs font-semibold"
                          >
                            수정
                          </button>
                          <button
                            onClick={() => handleDeleteStudent(parent, student)}
                            className="flex-1 px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 transition-colors text-xs font-semibold"
                          >
                            삭제
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm py-4">등록된 학생이 없습니다. 자녀를 추가해주세요.</p>
                )}
              </div>
            </div>
          )))}
        </div>
      </div>
    </div>
  )
}

