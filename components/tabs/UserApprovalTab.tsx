'use client'

import { useState, useEffect } from 'react'
import Swal from 'sweetalert2'

interface User {
  username: string
  name: string
  role: 'admin' | 'teacher' | 'parent'
  status: 'pending' | 'approved' | 'rejected'
  createdAt: string
  permissions: string[]
}

export default function UserApprovalTab() {
  const [users, setUsers] = useState<User[]>([])
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved'>('pending')

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/users')
      const data = await response.json()
      if (data.success) {
        setUsers(data.data)
      }
    } catch (error) {
      console.error('사용자 목록 조회 오류:', error)
    }
  }

  const handleApprove = async (user: User) => {
    const result = await Swal.fire({
      title: '회원가입 승인',
      html: `<p><strong>${user.name}</strong> (@${user.username})님의 회원가입을 승인하시겠습니까?</p>`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#10b981',
      cancelButtonColor: '#6b7280',
      confirmButtonText: '승인',
      cancelButtonText: '취소'
    })

    if (!result.isConfirmed) return

    try {
      const response = await fetch('/api/users/approval', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: user.username,
          status: 'approved'
        }),
      })
      const data = await response.json()

      if (data.success) {
        await Swal.fire({
          icon: 'success',
          title: '승인 완료',
          text: `${user.name}님의 회원가입이 승인되었습니다.`,
          timer: 1500,
          showConfirmButton: false,
        })
        await fetchUsers()
      } else {
        await Swal.fire({
          icon: 'error',
          title: '승인 실패',
          text: data.error || '승인에 실패했습니다.',
        })
      }
    } catch (error) {
      await Swal.fire({
        icon: 'error',
        title: '오류',
        text: '승인 중 오류가 발생했습니다.',
      })
    }
  }

  const handleReject = async (user: User) => {
    const result = await Swal.fire({
      title: '회원가입 거절',
      html: `<p><strong>${user.name}</strong> (@${user.username})님의 회원가입을 거절하시겠습니까?</p><p class="text-red-600 text-sm mt-2">거절 시 사용자 정보가 삭제됩니다.</p>`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#6b7280',
      confirmButtonText: '거절',
      cancelButtonText: '취소'
    })

    if (!result.isConfirmed) return

    try {
      const response = await fetch('/api/users/approval', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: user.username,
          status: 'rejected'
        }),
      })
      const data = await response.json()

      if (data.success) {
        await Swal.fire({
          icon: 'success',
          title: '거절 완료',
          text: `${user.name}님의 회원가입이 거절되었습니다.`,
          timer: 1500,
          showConfirmButton: false,
        })
        await fetchUsers()
      } else {
        await Swal.fire({
          icon: 'error',
          title: '거절 실패',
          text: data.error || '거절에 실패했습니다.',
        })
      }
    } catch (error) {
      await Swal.fire({
        icon: 'error',
        title: '오류',
        text: '거절 중 오류가 발생했습니다.',
      })
    }
  }

  const getRoleName = (role: string) => {
    switch (role) {
      case 'admin': return '관리자'
      case 'teacher': return '교사'
      case 'parent': return '학부모'
      default: return role
    }
  }

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-purple-100 text-purple-700 border-purple-300'
      case 'teacher': return 'bg-blue-100 text-blue-700 border-blue-300'
      case 'parent': return 'bg-green-100 text-green-700 border-green-300'
      default: return 'bg-gray-100 text-gray-700 border-gray-300'
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-700 border border-yellow-300 flex items-center gap-1">
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          승인 대기
        </span>
      case 'approved':
        return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700 border border-green-300 flex items-center gap-1">
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          승인됨
        </span>
      case 'rejected':
        return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700 border border-red-300 flex items-center gap-1">
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
          거절됨
        </span>
      default:
        return null
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const filteredUsers = users.filter(user => {
    if (filter === 'all') return true
    return user.status === filter
  })

  const pendingCount = users.filter(u => u.status === 'pending').length
  const approvedCount = users.filter(u => u.status === 'approved').length

  return (
    <div className="space-y-6">
      {/* 상단 통계 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-xl shadow-sm p-6 border-2 border-yellow-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-yellow-700 text-sm font-semibold mb-1">승인 대기</p>
              <p className="text-3xl font-bold text-yellow-900">{pendingCount}</p>
            </div>
            <svg className="w-12 h-12 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl shadow-sm p-6 border-2 border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-700 text-sm font-semibold mb-1">승인 완료</p>
              <p className="text-3xl font-bold text-green-900">{approvedCount}</p>
            </div>
            <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl shadow-sm p-6 border-2 border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-700 text-sm font-semibold mb-1">전체 사용자</p>
              <p className="text-3xl font-bold text-blue-900">{users.length}</p>
            </div>
            <svg className="w-12 h-12 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
        </div>
      </div>

      {/* 필터 버튼 */}
      <div className="flex gap-3">
        <button
          onClick={() => setFilter('pending')}
          className={`px-6 py-2 rounded-lg font-semibold transition-all ${
            filter === 'pending'
              ? 'bg-yellow-600 text-white shadow-md'
              : 'bg-white text-gray-700 border-2 border-gray-300 hover:border-yellow-600'
          }`}
        >
          승인 대기 ({pendingCount})
        </button>
        <button
          onClick={() => setFilter('approved')}
          className={`px-6 py-2 rounded-lg font-semibold transition-all ${
            filter === 'approved'
              ? 'bg-green-600 text-white shadow-md'
              : 'bg-white text-gray-700 border-2 border-gray-300 hover:border-green-600'
          }`}
        >
          승인됨 ({approvedCount})
        </button>
        <button
          onClick={() => setFilter('all')}
          className={`px-6 py-2 rounded-lg font-semibold transition-all ${
            filter === 'all'
              ? 'bg-blue-600 text-white shadow-md'
              : 'bg-white text-gray-700 border-2 border-gray-300 hover:border-blue-600'
          }`}
        >
          전체 ({users.length})
        </button>
      </div>

      {/* 사용자 목록 */}
      <div className="bg-white rounded-xl shadow-sm p-6 border-2 border-gray-200">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">회원가입 승인 관리</h2>

        <div className="space-y-3 max-h-[600px] overflow-y-auto">
          {filteredUsers.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              {filter === 'pending' && '승인 대기 중인 사용자가 없습니다.'}
              {filter === 'approved' && '승인된 사용자가 없습니다.'}
              {filter === 'all' && '등록된 사용자가 없습니다.'}
            </p>
          ) : (
            filteredUsers.map((user) => (
              <div
                key={user.username}
                className="border-2 border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-bold text-lg text-gray-900">{user.name}</h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getRoleBadgeColor(user.role)}`}>
                        {getRoleName(user.role)}
                      </span>
                      {getStatusBadge(user.status)}
                    </div>
                    <p className="text-sm text-gray-600 mb-1">@{user.username}</p>
                    {user.createdAt && (
                      <p className="text-xs text-gray-500">가입일: {formatDate(user.createdAt)}</p>
                    )}
                  </div>

                  {/* 승인 대기 중인 사용자만 버튼 표시 */}
                  {user.status === 'pending' && (
                    <div className="flex gap-2 ml-4">
                      <button
                        onClick={() => handleApprove(user)}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-semibold flex items-center gap-1"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        승인
                      </button>
                      <button
                        onClick={() => handleReject(user)}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-semibold flex items-center gap-1"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                        거절
                      </button>
                    </div>
                  )}
                </div>

                {/* 권한 정보 */}
                {user.permissions && user.permissions.length > 0 && (
                  <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
                    <p className="text-xs font-semibold text-gray-700 mb-2">기본 권한:</p>
                    <div className="flex flex-wrap gap-1">
                      {user.permissions.map((perm) => (
                        <span
                          key={perm}
                          className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium"
                        >
                          {perm}
                        </span>
                      ))}
                    </div>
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
