'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Swal from 'sweetalert2'
import Loading from '@/components/Loading'

export default function ChangePasswordPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    username: '',
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: ''
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // 새 비밀번호 확인
    if (formData.newPassword !== formData.confirmNewPassword) {
      Swal.fire({
        icon: 'error',
        title: '비밀번호 불일치',
        text: '새 비밀번호와 비밀번호 확인이 일치하지 않습니다.'
      })
      return
    }

    // 현재 비밀번호와 새 비밀번호가 같은지 확인
    if (formData.currentPassword === formData.newPassword) {
      Swal.fire({
        icon: 'warning',
        title: '동일한 비밀번호',
        text: '새 비밀번호는 현재 비밀번호와 달라야 합니다.'
      })
      return
    }

    setLoading(true)

    try {
      const response = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: formData.username,
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword
        }),
      })

      const data = await response.json()

      if (data.success) {
        await Swal.fire({
          icon: 'success',
          title: '비밀번호 변경 완료!',
          text: '새 비밀번호로 로그인해주세요.',
          timer: 2000,
          showConfirmButton: false
        })
        router.push('/login')
      } else {
        Swal.fire({
          icon: 'error',
          title: '비밀번호 변경 실패',
          text: data.error || '비밀번호 변경에 실패했습니다.'
        })
      }
    } catch (error) {
      console.error('비밀번호 변경 오류:', error)
      Swal.fire({
        icon: 'error',
        title: '오류 발생',
        text: '비밀번호 변경 중 오류가 발생했습니다.'
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {loading && <Loading message="비밀번호 변경 중..." />}
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center px-6 py-12">
        <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md border-2 border-gray-200">
          {/* 로고 및 제목 */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-600 to-pink-600 rounded-full mb-4">
              <svg
                className="w-8 h-8 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
                />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">비밀번호 변경</h1>
            <p className="text-gray-600">새로운 비밀번호를 설정하세요</p>
          </div>

          {/* 비밀번호 변경 폼 */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="username" className="block text-base font-medium text-gray-700 mb-2">
                ID (로그인 아이디)
              </label>
              <input
                type="text"
                id="username"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                className="w-full px-4 py-3 text-gray-900 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                placeholder="로그인 ID를 입력하세요"
                required
                disabled={loading}
              />
            </div>

            <div>
              <label htmlFor="currentPassword" className="block text-base font-medium text-gray-700 mb-2">
                현재 비밀번호
              </label>
              <input
                type="password"
                id="currentPassword"
                value={formData.currentPassword}
                onChange={(e) => setFormData({ ...formData, currentPassword: e.target.value })}
                className="w-full px-4 py-3 text-gray-900 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                placeholder="현재 비밀번호를 입력하세요"
                required
                disabled={loading}
              />
            </div>

            <div className="pt-2 border-t-2 border-gray-200">
              <div className="mb-4">
                <label htmlFor="newPassword" className="block text-base font-medium text-gray-700 mb-2">
                  새 비밀번호
                </label>
                <input
                  type="password"
                  id="newPassword"
                  value={formData.newPassword}
                  onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
                  className="w-full px-4 py-3 text-gray-900 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                  placeholder="4자 이상 입력하세요"
                  required
                  disabled={loading}
                  minLength={4}
                />
              </div>

              <div>
                <label htmlFor="confirmNewPassword" className="block text-base font-medium text-gray-700 mb-2">
                  새 비밀번호 확인
                </label>
                <input
                  type="password"
                  id="confirmNewPassword"
                  value={formData.confirmNewPassword}
                  onChange={(e) => setFormData({ ...formData, confirmNewPassword: e.target.value })}
                  className="w-full px-4 py-3 text-gray-900 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                  placeholder="새 비밀번호를 다시 입력하세요"
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 px-4 rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all font-medium text-base disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
            >
              {loading ? '처리 중...' : '비밀번호 변경'}
            </button>
          </form>

          {/* 로그인 링크 */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              <Link href="/login" className="text-purple-600 hover:text-purple-700 font-semibold">
                로그인 페이지로 돌아가기
              </Link>
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
