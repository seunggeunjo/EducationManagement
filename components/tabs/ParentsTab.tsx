'use client'

import { useState, useEffect } from 'react'
import { ParentWithStudents, CreateParentInput } from '@/types/afterschool'
import Swal from 'sweetalert2'

export default function ParentsTab() {
  const [parents, setParents] = useState<ParentWithStudents[]>([])
  const [loading, setLoading] = useState(true)
  const [formData, setFormData] = useState<CreateParentInput>({
    parentName: '',
    phone: '',
    email: '',
    students: [{ studentName: '', grade: 1, age: 7 }]
  })
  const [emailLocalPart, setEmailLocalPart] = useState('')
  const [emailDomain, setEmailDomain] = useState('gmail.com')
  const [showCustomDomain, setShowCustomDomain] = useState(false)

  useEffect(() => {
    fetchParents()
  }, [])

  const fetchParents = async () => {
    try {
      const response = await fetch('/api/parents')
      const data = await response.json()
      if (data.success) {
        setParents(data.data)
      }
    } catch (error) {
      console.error('학부모 목록 조회 실패:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatPhoneNumber = (value: string) => {
    // Remove all non-numeric characters
    const numbers = value.replace(/\D/g, '')

    // Format as 010-1234-5678
    if (numbers.length <= 3) {
      return numbers
    } else if (numbers.length <= 7) {
      return `${numbers.slice(0, 3)}-${numbers.slice(3)}`
    } else {
      return `${numbers.slice(0, 3)}-${numbers.slice(3, 7)}-${numbers.slice(7, 11)}`
    }
  }

  const handlePhoneChange = (value: string) => {
    const formatted = formatPhoneNumber(value)
    setFormData({ ...formData, phone: formatted })
  }

  const handleEmailLocalPartChange = (value: string) => {
    setEmailLocalPart(value)
    setFormData({ ...formData, email: `${value}@${emailDomain}` })
  }

  const handleEmailDomainChange = (value: string) => {
    if (value === 'custom') {
      setShowCustomDomain(true)
      setEmailDomain('')
    } else {
      setShowCustomDomain(false)
      setEmailDomain(value)
      setFormData({ ...formData, email: `${emailLocalPart}@${value}` })
    }
  }

  const handleCustomDomainChange = (value: string) => {
    setEmailDomain(value)
    setFormData({ ...formData, email: `${emailLocalPart}@${value}` })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const response = await fetch('/api/parents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      const data = await response.json()

      if (data.success) {
        await fetchParents()
        setFormData({
          parentName: '',
          phone: '',
          email: '',
          students: [{ studentName: '', grade: 1, age: 7 }]
        })
        setEmailLocalPart('')
        setEmailDomain('gmail.com')
        setShowCustomDomain(false)
        Swal.fire({
          icon: 'success',
          title: '등록 완료!',
          text: '학부모 정보가 성공적으로 등록되었습니다.',
          timer: 1500,
          showConfirmButton: false
        })
      } else {
        Swal.fire({
          icon: 'error',
          title: '등록 실패',
          text: data.error || '등록에 실패했습니다.'
        })
      }
    } catch (error) {
      console.error('등록 실패:', error)
      Swal.fire({
        icon: 'error',
        title: '오류 발생',
        text: '등록 중 오류가 발생했습니다.'
      })
    }
  }

  const addStudent = () => {
    setFormData({
      ...formData,
      students: [...formData.students, { studentName: '', grade: 1, age: 7 }]
    })
  }

  const removeStudent = (index: number) => {
    setFormData({
      ...formData,
      students: formData.students.filter((_, i) => i !== index)
    })
  }

  const updateStudent = (index: number, field: string, value: any) => {
    const newStudents = [...formData.students]
    newStudents[index] = { ...newStudents[index], [field]: value }
    setFormData({ ...formData, students: newStudents })
  }

  if (loading) {
    return <div className="text-center py-12 text-gray-600">로딩 중...</div>
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* 등록 폼 */}
      <div className="lg:col-span-1">
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 border-2 border-gray-200">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">학부모 등록</h2>

          <div className="space-y-5">
            <div>
              <label className="block text-base font-medium text-gray-700 mb-2">
                학부모명 *
              </label>
              <input
                type="text"
                value={formData.parentName}
                onChange={(e) => setFormData({ ...formData, parentName: e.target.value })}
                className="w-full px-4 py-3 text-gray-900 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-base font-medium text-gray-700 mb-2">
                휴대폰번호 *
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => handlePhoneChange(e.target.value)}
                className="w-full px-4 py-3 text-gray-900 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                placeholder="010-1234-5678"
                maxLength={13}
                required
              />
            </div>

            <div>
              <label className="block text-base font-medium text-gray-700 mb-2">
                이메일 *
              </label>
              <div className="space-y-2">
                <input
                  type="text"
                  value={emailLocalPart}
                  onChange={(e) => handleEmailLocalPartChange(e.target.value)}
                  className="w-full px-4 py-3 text-gray-900 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="이메일 아이디"
                  required
                />
                <div className="flex items-center gap-2">
                  <span className="text-gray-700 font-bold text-lg">@</span>
                  <div className="relative flex-1">
                    <select
                      value={showCustomDomain ? 'custom' : emailDomain}
                      onChange={(e) => handleEmailDomainChange(e.target.value)}
                      className="w-full appearance-none px-4 py-2.5 pr-10 text-gray-900 text-base bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none cursor-pointer hover:border-blue-300 transition-colors font-medium shadow-sm"
                    >
                      <option value="gmail.com">gmail.com</option>
                      <option value="naver.com">naver.com</option>
                      <option value="daum.net">daum.net</option>
                      <option value="kakao.com">kakao.com</option>
                      <option value="hanmail.net">hanmail.net</option>
                      <option value="nate.com">nate.com</option>
                      <option value="custom">직접입력</option>
                    </select>
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                      <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </div>
                {showCustomDomain && (
                  <input
                    type="text"
                    value={emailDomain}
                    onChange={(e) => handleCustomDomainChange(e.target.value)}
                    className="w-full px-4 py-3 text-gray-900 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    placeholder="도메인 입력 (예: example.com)"
                    required
                  />
                )}
              </div>
            </div>

            <div className="border-t pt-4">
              <div className="flex justify-between items-center mb-3">
                <label className="block text-base font-medium text-gray-700">
                  자녀 정보 *
                </label>
                <button
                  type="button"
                  onClick={addStudent}
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  + 자녀 추가
                </button>
              </div>

              {formData.students.map((student, index) => (
                <div key={index} className="mb-4 p-4 bg-gray-50 rounded-lg">
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-sm font-medium text-gray-700">자녀 {index + 1}</span>
                    {formData.students.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeStudent(index)}
                        className="text-sm text-red-600 hover:text-red-700"
                      >
                        삭제
                      </button>
                    )}
                  </div>

                  <div className="space-y-3">
                    <input
                      type="text"
                      value={student.studentName}
                      onChange={(e) => updateStudent(index, 'studentName', e.target.value)}
                      className="w-full px-3 py-2 text-sm text-gray-900 border border-gray-300 rounded-lg"
                      placeholder="이름"
                      required
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={student.grade}
                        onChange={(e) => updateStudent(index, 'grade', parseInt(e.target.value))}
                        className="px-3 py-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white"
                        required
                      >
                        {[1, 2, 3, 4, 5, 6].map(g => (
                          <option key={g} value={g} className="text-gray-900">{g}학년</option>
                        ))}
                      </select>
                      <input
                        type="number"
                        value={student.age}
                        onChange={(e) => updateStudent(index, 'age', parseInt(e.target.value))}
                        className="px-3 py-2 text-sm text-gray-900 border border-gray-300 rounded-lg"
                        placeholder="나이"
                        min="6"
                        max="13"
                        required
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium text-base"
            >
              등록하기
            </button>
          </div>
        </form>
      </div>

      {/* 학부모 목록 */}
      <div className="lg:col-span-2">
        <div className="bg-white rounded-xl shadow-sm p-6 border-2 border-gray-200">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">등록된 학부모</h2>

          <div className="space-y-4">
            {parents.length === 0 ? (
              <div className="text-center py-16 text-gray-400">
                <p className="text-xl">등록된 학부모가 없습니다</p>
                <p className="text-base mt-3">새로운 학부모를 등록해보세요!</p>
              </div>
            ) : (
              parents.map(parent => (
                <div key={parent.id} className="bg-white rounded-xl shadow-sm p-5 border border-gray-200 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-800">{parent.parentName}</h3>
                      <p className="text-sm text-gray-600 mt-1 flex items-center gap-3">
                        <span className="flex items-center gap-1">
                          <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                          </svg>
                          {parent.phone}
                        </span>
                        <span className="flex items-center gap-1">
                          <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                          {parent.email}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <p className="text-sm font-medium text-gray-700 mb-2">자녀 정보</p>
                    <div className="flex flex-wrap gap-2">
                      {parent.students.map(student => (
                        <span key={student.id} className="px-3 py-1 bg-blue-50 text-blue-800 rounded-full text-sm">
                          {student.studentName} ({student.grade}학년, {student.age}세)
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
