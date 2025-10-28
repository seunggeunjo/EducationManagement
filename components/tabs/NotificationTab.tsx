'use client'

import { useState } from 'react'
import Swal from 'sweetalert2'

type NotificationType = 'info' | 'success' | 'warning' | 'error'
type NotificationTarget = 'all' | 'admin' | 'teacher' | 'parent' | 'user'

export default function NotificationTab() {
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [type, setType] = useState<NotificationType>('info')
  const [targetType, setTargetType] = useState<NotificationTarget>('all')
  const [targetUsername, setTargetUsername] = useState('')
  const [expiresInHours, setExpiresInHours] = useState<number>(24)
  const [loading, setLoading] = useState(false)

  const handleSendNotification = async () => {
    if (!title.trim() || !message.trim()) {
      Swal.fire({
        icon: 'warning',
        title: '입력 필요',
        text: '제목과 메시지를 입력해주세요.',
      })
      return
    }

    if (targetType === 'user' && !targetUsername.trim()) {
      Swal.fire({
        icon: 'warning',
        title: '입력 필요',
        text: '특정 사용자에게 보낼 경우 사용자명을 입력해주세요.',
      })
      return
    }

    const result = await Swal.fire({
      title: '알림 전송',
      html: `
        <div class="text-left">
          <p class="mb-2"><strong>제목:</strong> ${title}</p>
          <p class="mb-2"><strong>메시지:</strong> ${message}</p>
          <p class="mb-2"><strong>타입:</strong> ${type}</p>
          <p class="mb-2"><strong>대상:</strong> ${targetType === 'all' ? '전체' : targetType === 'admin' ? '관리자' : targetType === 'teacher' ? '교사' : targetType === 'parent' ? '학부모' : `사용자 (${targetUsername})`}</p>
          <p class="mb-2"><strong>만료:</strong> ${expiresInHours}시간 후</p>
        </div>
      `,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: '전송',
      cancelButtonText: '취소',
      confirmButtonColor: '#3b82f6',
      cancelButtonColor: '#6b7280',
    })

    if (!result.isConfirmed) return

    try {
      setLoading(true)

      const response = await fetch('/api/notifications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title,
          message,
          type,
          targetType,
          targetUsername: targetType === 'user' ? targetUsername : undefined,
          expiresInHours,
        }),
      })

      const data = await response.json()

      if (data.success) {
        await Swal.fire({
          icon: 'success',
          title: '전송 완료',
          text: '알림이 성공적으로 전송되었습니다.',
          timer: 2000,
          showConfirmButton: false,
        })

        // 폼 초기화
        setTitle('')
        setMessage('')
        setType('info')
        setTargetType('all')
        setTargetUsername('')
        setExpiresInHours(24)
      } else {
        Swal.fire({
          icon: 'error',
          title: '전송 실패',
          text: data.error || '알림 전송에 실패했습니다.',
        })
      }
    } catch (error) {
      console.error('알림 전송 오류:', error)
      Swal.fire({
        icon: 'error',
        title: '오류 발생',
        text: '알림 전송 중 오류가 발생했습니다.',
      })
    } finally {
      setLoading(false)
    }
  }

  const typeOptions = [
    { value: 'info', label: '정보', icon: 'ℹ️', color: 'blue' },
    { value: 'success', label: '성공', icon: '✅', color: 'green' },
    { value: 'warning', label: '경고', icon: '⚠️', color: 'yellow' },
    { value: 'error', label: '오류', icon: '❌', color: 'red' },
  ]

  const targetOptions = [
    { value: 'all', label: '전체 사용자' },
    { value: 'admin', label: '관리자만' },
    { value: 'teacher', label: '교사만' },
    { value: 'parent', label: '학부모만' },
    { value: 'user', label: '특정 사용자' },
  ]

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">알림 전송</h2>
            <p className="text-sm text-gray-600">사용자에게 팝업 알림을 전송합니다</p>
          </div>
        </div>

        <div className="space-y-6">
          {/* 제목 */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              제목
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="알림 제목을 입력하세요"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
              maxLength={50}
            />
            <p className="text-xs text-gray-500 mt-1">{title.length}/50자</p>
          </div>

          {/* 메시지 */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              메시지
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="알림 내용을 입력하세요"
              rows={5}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all resize-none"
              maxLength={500}
            />
            <p className="text-xs text-gray-500 mt-1">{message.length}/500자</p>
          </div>

          {/* 알림 타입 */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              알림 타입
            </label>
            <div className="grid grid-cols-4 gap-3">
              {typeOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => setType(option.value as NotificationType)}
                  className={`px-4 py-3 rounded-lg border-2 transition-all font-medium ${
                    type === option.value
                      ? `border-${option.color}-500 bg-${option.color}-50 text-${option.color}-700`
                      : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <div className="text-2xl mb-1">{option.icon}</div>
                  <div className="text-sm">{option.label}</div>
                </button>
              ))}
            </div>
          </div>

          {/* 대상 선택 */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              알림 대상
            </label>
            <select
              value={targetType}
              onChange={(e) => setTargetType(e.target.value as NotificationTarget)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
            >
              {targetOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* 특정 사용자 입력 */}
          {targetType === 'user' && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                사용자명
              </label>
              <input
                type="text"
                value={targetUsername}
                onChange={(e) => setTargetUsername(e.target.value)}
                placeholder="사용자명을 입력하세요"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
              />
            </div>
          )}

          {/* 만료 시간 */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              알림 만료 시간
            </label>
            <div className="flex items-center gap-3">
              <input
                type="number"
                value={expiresInHours}
                onChange={(e) => setExpiresInHours(Number(e.target.value))}
                min={1}
                max={168}
                className="w-32 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
              />
              <span className="text-gray-700">시간 후 자동 삭제</span>
            </div>
            <p className="text-xs text-gray-500 mt-1">1시간 ~ 168시간(7일) 사이로 설정</p>
          </div>

          {/* 전송 버튼 */}
          <div className="pt-4">
            <button
              onClick={handleSendNotification}
              disabled={loading}
              className="w-full px-6 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  전송 중...
                </span>
              ) : (
                '알림 전송'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
