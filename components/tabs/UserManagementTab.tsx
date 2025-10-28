'use client'

import { useState, useEffect } from 'react'
import Swal from 'sweetalert2'
import MultiSelect from '@/components/MultiSelect'

interface User {
  username: string
  name: string
  role: 'admin' | 'teacher' | 'parent'
  permissions: string[]
}

export default function UserManagementTab() {
  const [users, setUsers] = useState<User[]>([])
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([])
  const [selectedRole, setSelectedRole] = useState<'admin' | 'teacher' | 'parent'>('parent')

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

  const handleEditPermissions = (user: User) => {
    setEditingUser(user)
    setSelectedPermissions(user.permissions)
    setSelectedRole(user.role)
  }

  const handleSavePermissions = async () => {
    if (!editingUser) return

    try {
      const response = await fetch(`/api/users/${editingUser.username}/permissions`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          permissions: selectedPermissions,
          role: selectedRole
        }),
      })
      const data = await response.json()

      if (data.success) {
        await Swal.fire({
          icon: 'success',
          title: '권한 변경 완료',
          text: `${editingUser.name}님의 권한이 성공적으로 변경되었습니다.`,
          timer: 1500,
          showConfirmButton: false,
        })
        await fetchUsers()
        setEditingUser(null)
        setSelectedPermissions([])
        setSelectedRole('parent')
      } else {
        await Swal.fire({
          icon: 'error',
          title: '권한 변경 실패',
          text: data.error || '권한 변경에 실패했습니다.',
        })
      }
    } catch (error) {
      await Swal.fire({
        icon: 'error',
        title: '오류',
        text: '권한 변경 중 오류가 발생했습니다.',
      })
    }
  }

  const handleDeleteUser = async (user: User) => {
    const result = await Swal.fire({
      title: '사용자 삭제',
      html: `<p><strong>${user.name}</strong> (@${user.username}) 계정을 삭제하시겠습니까?</p><p class="text-red-600 text-sm mt-2">이 작업은 되돌릴 수 없습니다.</p>`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#6b7280',
      confirmButtonText: '삭제',
      cancelButtonText: '취소'
    })

    if (!result.isConfirmed) return

    try {
      const response = await fetch(`/api/users/${user.username}`, {
        method: 'DELETE',
      })
      const data = await response.json()

      if (data.success) {
        await Swal.fire({
          icon: 'success',
          title: '삭제 완료',
          text: '사용자가 성공적으로 삭제되었습니다.',
          timer: 1500,
          showConfirmButton: false,
        })
        await fetchUsers()
        // 삭제된 사용자가 현재 편집 중이었다면 초기화
        if (editingUser?.username === user.username) {
          setEditingUser(null)
          setSelectedPermissions([])
          setSelectedRole('parent')
        }
      } else {
        await Swal.fire({
          icon: 'error',
          title: '삭제 실패',
          text: data.error || '사용자 삭제에 실패했습니다.',
        })
      }
    } catch (error) {
      await Swal.fire({
        icon: 'error',
        title: '오류',
        text: '사용자 삭제 중 오류가 발생했습니다.',
      })
    }
  }

  const permissionOptions = [
    { value: 'todo', label: 'Todo' },
    { value: 'parents', label: '학부모 등록' },
    { value: 'parent-management', label: '학부모 관리' },
    { value: 'teachers', label: '교사 관리' },
    { value: 'courses', label: '과목 관리' },
    { value: 'enrollments', label: '수강 신청' },
    { value: 'user-management', label: '사용자 권한 관리' },
  ]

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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* 사용자 목록 */}
      <div className="bg-white rounded-xl shadow-sm p-6 border-2 border-gray-200">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">사용자 권한 관리</h2>

        <div className="space-y-3 max-h-[600px] overflow-y-auto">
          {users.length === 0 ? (
            <p className="text-gray-500 text-center py-8">등록된 사용자가 없습니다.</p>
          ) : (
            users.map((user) => (
              <div
                key={user.username}
                className="border-2 border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-bold text-lg text-gray-900">{user.name}</h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold border ${getRoleBadgeColor(user.role)}`}>
                        {getRoleName(user.role)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">@{user.username}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEditPermissions(user)}
                      className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-semibold"
                    >
                      권한 수정
                    </button>
                    <button
                      onClick={() => handleDeleteUser(user)}
                      className="px-3 py-1 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-semibold"
                      title="사용자 삭제"
                    >
                      삭제
                    </button>
                  </div>
                </div>

                {/* 현재 권한 표시 */}
                <div className="mt-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <p className="text-xs font-semibold text-gray-700 mb-2">접근 가능 탭:</p>
                  <div className="flex flex-wrap gap-1">
                    {!user.permissions || user.permissions.length === 0 ? (
                      <span className="text-xs text-gray-500">권한 없음</span>
                    ) : (
                      user.permissions.map((perm) => {
                        const permOption = permissionOptions.find(o => o.value === perm)
                        return (
                          <span
                            key={perm}
                            className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium"
                          >
                            {permOption?.label || perm}
                          </span>
                        )
                      })
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* 권한 수정 폼 */}
      <div className="bg-white rounded-xl shadow-sm p-6 border-2 border-gray-200">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">권한 수정</h2>

        {!editingUser ? (
          <div className="text-center py-16 text-gray-500">
            <p className="text-lg mb-2">👈 수정할 사용자를 선택하세요</p>
            <p className="text-sm">왼쪽 목록에서 '권한 수정' 버튼을 클릭하세요</p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* 선택된 사용자 정보 */}
            <div className="p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-lg font-bold text-blue-900">{editingUser.name}</h3>
                <span className={`px-2 py-1 rounded-full text-xs font-semibold border ${getRoleBadgeColor(editingUser.role)}`}>
                  {getRoleName(editingUser.role)}
                </span>
              </div>
              <p className="text-sm text-blue-700">@{editingUser.username}</p>
            </div>

            {/* 역할 선택 */}
            <div>
              <label className="block text-base font-medium text-gray-700 mb-2">
                사용자 역할
              </label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value as 'admin' | 'teacher' | 'parent')}
                className="w-full px-4 py-3 text-gray-900 bg-white border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-base"
              >
                <option value="parent">학부모</option>
                <option value="teacher">교사</option>
                <option value="admin">관리자</option>
              </select>
            </div>

            {/* 권한 선택 */}
            <MultiSelect
              label="접근 가능 탭"
              options={permissionOptions}
              selectedValues={selectedPermissions}
              onChange={setSelectedPermissions}
              required={false}
            />

            {/* 미리보기 */}
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
              <p className="text-sm font-semibold text-gray-700 mb-3">변경 미리보기:</p>

              {/* 역할 표시 */}
              <div className="mb-3">
                <span className="text-xs text-gray-600 mr-2">역할:</span>
                <span className={`px-2 py-1 rounded-full text-xs font-semibold border ${getRoleBadgeColor(selectedRole)}`}>
                  {getRoleName(selectedRole)}
                </span>
              </div>

              {/* 권한 표시 */}
              <div>
                <span className="text-xs text-gray-600 mr-2">접근 가능 탭:</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {selectedPermissions.length === 0 ? (
                    <span className="text-xs text-gray-500">선택된 권한 없음</span>
                  ) : (
                    selectedPermissions.map((perm) => {
                      const permOption = permissionOptions.find(o => o.value === perm)
                      return (
                        <span
                          key={perm}
                          className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium"
                        >
                          {permOption?.label || perm}
                        </span>
                      )
                    })
                  )}
                </div>
              </div>
            </div>

            {/* 버튼 */}
            <div className="flex gap-3 pt-2">
              <button
                onClick={handleSavePermissions}
                className="flex-1 bg-green-600 text-white py-3 px-6 rounded-lg hover:bg-green-700 transition-colors text-base font-semibold"
              >
                저장
              </button>
              <button
                onClick={() => {
                  setEditingUser(null)
                  setSelectedPermissions([])
                  setSelectedRole('parent')
                }}
                className="flex-1 bg-gray-500 text-white py-3 px-6 rounded-lg hover:bg-gray-600 transition-colors text-base font-semibold"
              >
                취소
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
