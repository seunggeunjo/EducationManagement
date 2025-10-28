'use client'

import { useState, useEffect } from 'react'
import { Teacher, CreateTeacherInput } from '@/types/afterschool'
import Swal from 'sweetalert2'

export default function TeachersTab() {
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [loading, setLoading] = useState(true)
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null)
  const [formData, setFormData] = useState<CreateTeacherInput>({
    name: '',
    subject: '',
    phone: '',
    email: '',
    hourlyRate: 0
  })
  const [emailLocalPart, setEmailLocalPart] = useState('')
  const [emailDomain, setEmailDomain] = useState('gmail.com')
  const [showCustomDomain, setShowCustomDomain] = useState(false)

  useEffect(() => {
    fetchTeachers()
  }, [])

  const fetchTeachers = async () => {
    try {
      const response = await fetch('/api/teachers')
      const data = await response.json()
      if (data.success) {
        setTeachers(data.data)
      }
    } catch (error) {
      console.error('교사 목록 조회 실패:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatPhoneNumber = (value: string) => {
    const numbers = value.replace(/\D/g, '')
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
      if (editingTeacher) {
        // 수정
        const response = await fetch(`/api/teachers/${editingTeacher.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        })
        const data = await response.json()

        if (data.success) {
          await fetchTeachers()
          setFormData({ name: '', subject: '', phone: '', email: '', hourlyRate: 0 })
          setEditingTeacher(null)
          setEmailLocalPart('')
          setEmailDomain('gmail.com')
          setShowCustomDomain(false)
          Swal.fire({
            icon: 'success',
            title: '수정 완료!',
            timer: 1500,
            showConfirmButton: false
          })
        }
      } else {
        // 등록
        const response = await fetch('/api/teachers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        })
        const data = await response.json()

        if (data.success) {
          await fetchTeachers()
          setFormData({ name: '', subject: '', phone: '', email: '', hourlyRate: 0 })
          setEmailLocalPart('')
          setEmailDomain('gmail.com')
          setShowCustomDomain(false)
          Swal.fire({
            icon: 'success',
            title: '등록 완료!',
            timer: 1500,
            showConfirmButton: false
          })
        }
      }
    } catch (error) {
      console.error('처리 실패:', error)
    }
  }

  const handleEdit = (teacher: Teacher) => {
    setEditingTeacher(teacher)
    setFormData({
      name: teacher.name,
      subject: teacher.subject,
      phone: teacher.phone,
      email: teacher.email,
      hourlyRate: teacher.hourlyRate
    })
    // Parse email for editing
    const [local, domain] = teacher.email.split('@')
    setEmailLocalPart(local || '')
    const commonDomains = ['gmail.com', 'naver.com', 'daum.net', 'kakao.com', 'hanmail.net', 'nate.com']
    if (domain && commonDomains.includes(domain)) {
      setEmailDomain(domain)
      setShowCustomDomain(false)
    } else {
      setEmailDomain(domain || '')
      setShowCustomDomain(true)
    }
  }

  const handleCancelEdit = () => {
    setEditingTeacher(null)
    setFormData({ name: '', subject: '', phone: '', email: '', hourlyRate: 0 })
    setEmailLocalPart('')
    setEmailDomain('gmail.com')
    setShowCustomDomain(false)
  }

  const handleDelete = async (id: string) => {
    const result = await Swal.fire({
      title: '삭제하시겠습니까?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: '삭제',
      cancelButtonText: '취소'
    })

    if (!result.isConfirmed) return

    try {
      const response = await fetch(`/api/teachers/${id}`, { method: 'DELETE' })
      const data = await response.json()
      if (data.success) {
        await fetchTeachers()
        Swal.fire({ icon: 'success', title: '삭제 완료!', timer: 1500, showConfirmButton: false })
      }
    } catch (error) {
      console.error('삭제 실패:', error)
    }
  }

  if (loading) {
    return <div className="text-center py-12 text-gray-600">로딩 중...</div>
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1">
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 border-2 border-gray-200">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            {editingTeacher ? '교사 수정' : '교사 등록'}
          </h2>
          <div className="space-y-5">
            <div>
              <label className="block text-base font-medium text-gray-700 mb-2">교사명 *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3 text-gray-900 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-base font-medium text-gray-700 mb-2">과목 *</label>
              <input
                type="text"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                className="w-full px-4 py-3 text-gray-900 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="예: 피아노, 미술, 영어"
                required
              />
            </div>
            <div>
              <label className="block text-base font-medium text-gray-700 mb-2">휴대폰 *</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => handlePhoneChange(e.target.value)}
                className="w-full px-4 py-3 text-gray-900 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="010-1234-5678"
                maxLength={13}
                required
              />
            </div>
            <div>
              <label className="block text-base font-medium text-gray-700 mb-2">이메일 *</label>
              <div className="space-y-2">
                <input
                  type="text"
                  value={emailLocalPart}
                  onChange={(e) => handleEmailLocalPartChange(e.target.value)}
                  className="w-full px-4 py-3 text-gray-900 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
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
                    className="w-full px-4 py-3 text-gray-900 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="도메인 입력 (예: example.com)"
                    required
                  />
                )}
              </div>
            </div>
            <div>
              <label className="block text-base font-medium text-gray-700 mb-2">시간당 급여 *</label>
              <input
                type="number"
                value={formData.hourlyRate}
                onChange={(e) => setFormData({ ...formData, hourlyRate: parseInt(e.target.value) })}
                className="w-full px-4 py-3 text-gray-900 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                min="0"
                step="1000"
                required
              />
            </div>
            <div className="flex gap-3">
              <button
                type="submit"
                className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                {editingTeacher ? '수정하기' : '등록하기'}
              </button>
              {editingTeacher && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="flex-1 bg-gray-500 text-white py-3 px-4 rounded-lg hover:bg-gray-600 transition-colors font-medium"
                >
                  취소
                </button>
              )}
            </div>
          </div>
        </form>
      </div>

      <div className="lg:col-span-2">
        <div className="bg-white rounded-xl shadow-sm p-6 border-2 border-gray-200">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">등록된 교사</h2>
          <div className="space-y-4">
            {teachers.length === 0 ? (
              <div className="text-center py-16 text-gray-400">
                <p className="text-xl">등록된 교사가 없습니다</p>
              </div>
            ) : (
              teachers.map(teacher => (
                <div key={teacher.id} className="bg-white rounded-xl shadow-sm p-5 border border-gray-200 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-800">{teacher.name}</h3>
                      <p className="text-sm text-blue-600 font-medium mt-1">{teacher.subject}</p>
                      <p className="text-sm text-gray-600 mt-2 flex items-center gap-3">
                        <span className="flex items-center gap-1">
                          <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                          </svg>
                          {teacher.phone}
                        </span>
                        <span className="flex items-center gap-1">
                          <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                          {teacher.email}
                        </span>
                      </p>
                      <p className="text-sm text-green-600 font-semibold mt-2">
                        시간당 {teacher.hourlyRate.toLocaleString()}원
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(teacher)}
                        className="px-4 py-2 text-sm bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors font-semibold"
                      >
                        수정
                      </button>
                      <button
                        onClick={() => handleDelete(teacher.id)}
                        className="px-4 py-2 text-sm bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-semibold"
                      >
                        삭제
                      </button>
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
