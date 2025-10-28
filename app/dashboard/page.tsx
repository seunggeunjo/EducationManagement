'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Swal from 'sweetalert2'
import MainTab from '@/components/tabs/MainTab'
import TodoTab from '@/components/tabs/TodoTab'
import ParentsTab from '@/components/tabs/ParentsTab'
import ParentManagementTab from '@/components/tabs/ParentManagementTab'
import TeachersTab from '@/components/tabs/TeachersTab'
import CoursesTab from '@/components/tabs/CoursesTab'
import EnrollmentsTab from '@/components/tabs/EnrollmentsTab'
import UserManagementTab from '@/components/tabs/UserManagementTab'
import UserApprovalTab from '@/components/tabs/UserApprovalTab'
import NotificationTab from '@/components/tabs/NotificationTab'
import Loading from '@/components/Loading'
import { requestNotificationPermission, showUserApprovalNotification } from '@/lib/notification'

type TabType = 'main' | 'todo' | 'parents' | 'parent-management' | 'teachers' | 'courses' | 'enrollments' | 'user-management' | 'user-approval' | 'notifications'

interface UserData {
  username: string
  name: string
  role: 'admin' | 'teacher' | 'parent'
  permissions: TabType[]
}

interface MenuItem {
  id: TabType
  name: string
  icon: React.ReactNode
  category?: string
}

export default function DashboardPage() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<TabType>('main')
  const [user, setUser] = useState<UserData | null>(null)
  const [loading, setLoading] = useState(true)
  const [tabLoading, setTabLoading] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [expandedCategories, setExpandedCategories] = useState<string[]>(['관리', '등록 관리', '수강 관리', '권한 관리'])
  const [pendingUserCount, setPendingUserCount] = useState(0)
  const previousPendingCountRef = useRef(0)
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>('default')
  const notificationCheckTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const shownNotificationIds = useRef<Set<string>>(new Set())

  useEffect(() => {
    checkAuth()
    // 알림 권한 요청
    requestNotificationPermission().then(permission => {
      setNotificationPermission(permission)
      console.log('알림 권한 상태:', permission)
    })
  }, [])

  // 알림 체크 (로그인 후)
  useEffect(() => {
    if (user) {
      // 초기 알림 체크
      checkNotifications()

      // 15초마다 알림 체크
      const interval = setInterval(checkNotifications, 15000)
      return () => clearInterval(interval)
    }
  }, [user])

  useEffect(() => {
    if (user && user.permissions.includes('user-approval')) {
      fetchPendingUserCount()
      // 30초마다 pending user count 업데이트
      const interval = setInterval(fetchPendingUserCount, 30000)
      return () => clearInterval(interval)
    }
  }, [user])

  // Pending user count 변경 시 알림 표시
  useEffect(() => {
    console.log('Pending count 변경:', {
      current: pendingUserCount,
      previous: previousPendingCountRef.current,
      permission: notificationPermission
    })

    if (pendingUserCount > previousPendingCountRef.current && previousPendingCountRef.current >= 0) {
      // Pending count가 증가했을 때 알림
      console.log('알림 표시 조건 충족! 알림을 표시합니다.')
      showUserApprovalNotification(pendingUserCount)
    }
    previousPendingCountRef.current = pendingUserCount
  }, [pendingUserCount, notificationPermission])

  const checkAuth = async () => {
    try {
      const response = await fetch('/api/auth/me')
      const data = await response.json()

      if (data.success) {
        setUser(data.data)
      } else {
        router.push('/login')
      }
    } catch (error) {
      console.error('인증 확인 실패:', error)
      router.push('/login')
    } finally {
      setLoading(false)
    }
  }

  const fetchPendingUserCount = async () => {
    try {
      const response = await fetch('/api/users/pending-count')
      const data = await response.json()

      if (data.success) {
        setPendingUserCount(data.data.count)
      }
    } catch (error) {
      console.error('Pending user count 조회 실패:', error)
    }
  }

  const checkNotifications = async () => {
    try {
      const response = await fetch('/api/notifications')
      const data = await response.json()

      if (data.success && data.data.length > 0) {
        // 새로운 알림만 필터링
        const newNotifications = data.data.filter(
          (notification: any) => !shownNotificationIds.current.has(notification.id)
        )

        // 새 알림이 있으면 순차적으로 표시
        for (const notification of newNotifications) {
          await showNotificationPopup(notification)
          shownNotificationIds.current.add(notification.id)
        }
      }
    } catch (error) {
      console.error('알림 확인 오류:', error)
    }
  }

  const showNotificationPopup = async (notification: any) => {
    const iconMap = {
      info: 'info',
      success: 'success',
      warning: 'warning',
      error: 'error',
    }

    const result = await Swal.fire({
      title: notification.title,
      text: notification.message,
      icon: iconMap[notification.type as keyof typeof iconMap] as any,
      html: `
        <div class="text-left space-y-2">
          <p class="text-gray-700 mb-3">${notification.message}</p>
          <div class="text-xs text-gray-500 border-t pt-2 mt-2">
            <p>발신: ${notification.senderName}</p>
            <p>시간: ${new Date(notification.createdAt).toLocaleString('ko-KR')}</p>
          </div>
        </div>
      `,
      confirmButtonText: '확인',
      confirmButtonColor: '#3b82f6',
      allowOutsideClick: false,
      allowEscapeKey: false,
    })

    // 알림 읽음 처리
    try {
      await fetch(`/api/notifications/${notification.id}`, {
        method: 'PATCH',
      })
    } catch (error) {
      console.error('알림 읽음 처리 오류:', error)
    }
  }

  const handleChangePassword = async () => {
    const { value: formValues } = await Swal.fire({
      title: '<span style="font-size: 1.5rem; font-weight: 700; color: #1f2937;">비밀번호 변경</span>',
      html: `
        <div style="padding: 0.5rem 0;">
          <div style="text-align: left; margin-bottom: 1.25rem;">
            <label style="display: block; font-size: 0.875rem; font-weight: 600; color: #374151; margin-bottom: 0.5rem;">
              <svg style="width: 1rem; height: 1rem; display: inline-block; vertical-align: text-bottom; margin-right: 0.25rem;" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              현재 비밀번호
            </label>
            <input id="currentPassword" type="password" style="width: 100%; padding: 0.625rem 0.875rem; border: 2px solid #e5e7eb; border-radius: 0.5rem; font-size: 0.875rem; transition: all 0.2s; outline: none;" placeholder="현재 비밀번호를 입력하세요" onfocus="this.style.borderColor='#3b82f6'; this.style.boxShadow='0 0 0 3px rgba(59, 130, 246, 0.1)'" onblur="this.style.borderColor='#e5e7eb'; this.style.boxShadow='none'">
          </div>
          <div style="text-align: left; margin-bottom: 1.25rem;">
            <label style="display: block; font-size: 0.875rem; font-weight: 600; color: #374151; margin-bottom: 0.5rem;">
              <svg style="width: 1rem; height: 1rem; display: inline-block; vertical-align: text-bottom; margin-right: 0.25rem;" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
              </svg>
              새 비밀번호
            </label>
            <input id="newPassword" type="password" style="width: 100%; padding: 0.625rem 0.875rem; border: 2px solid #e5e7eb; border-radius: 0.5rem; font-size: 0.875rem; transition: all 0.2s; outline: none;" placeholder="새 비밀번호 (최소 6자)" onfocus="this.style.borderColor='#3b82f6'; this.style.boxShadow='0 0 0 3px rgba(59, 130, 246, 0.1)'" onblur="this.style.borderColor='#e5e7eb'; this.style.boxShadow='none'">
          </div>
          <div style="text-align: left; margin-bottom: 0.5rem;">
            <label style="display: block; font-size: 0.875rem; font-weight: 600; color: #374151; margin-bottom: 0.5rem;">
              <svg style="width: 1rem; height: 1rem; display: inline-block; vertical-align: text-bottom; margin-right: 0.25rem;" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              새 비밀번호 확인
            </label>
            <input id="confirmPassword" type="password" style="width: 100%; padding: 0.625rem 0.875rem; border: 2px solid #e5e7eb; border-radius: 0.5rem; font-size: 0.875rem; transition: all 0.2s; outline: none;" placeholder="새 비밀번호를 다시 입력하세요" onfocus="this.style.borderColor='#3b82f6'; this.style.boxShadow='0 0 0 3px rgba(59, 130, 246, 0.1)'" onblur="this.style.borderColor='#e5e7eb'; this.style.boxShadow='none'">
          </div>
          <div style="background: linear-gradient(to right, #dbeafe, #e0e7ff); padding: 0.75rem; border-radius: 0.5rem; margin-top: 1rem;">
            <p style="font-size: 0.75rem; color: #1e40af; margin: 0; text-align: left;">
              <svg style="width: 1rem; height: 1rem; display: inline-block; vertical-align: text-bottom; margin-right: 0.25rem;" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              보안을 위해 주기적으로 비밀번호를 변경해주세요.
            </p>
          </div>
        </div>
      `,
      width: '32rem',
      padding: '2rem',
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: '변경하기',
      cancelButtonText: '취소',
      buttonsStyling: false,
      customClass: {
        confirmButton: 'px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all shadow-md hover:shadow-lg mr-2',
        cancelButton: 'px-6 py-2.5 bg-gray-500 text-white font-semibold rounded-lg hover:bg-gray-600 transition-all shadow-md hover:shadow-lg',
        popup: 'rounded-2xl',
        title: 'pb-2',
      },
      preConfirm: () => {
        const currentPassword = (document.getElementById('currentPassword') as HTMLInputElement).value
        const newPassword = (document.getElementById('newPassword') as HTMLInputElement).value
        const confirmPassword = (document.getElementById('confirmPassword') as HTMLInputElement).value

        if (!currentPassword || !newPassword || !confirmPassword) {
          Swal.showValidationMessage('모든 필드를 입력해주세요.')
          return false
        }

        if (newPassword !== confirmPassword) {
          Swal.showValidationMessage('새 비밀번호가 일치하지 않습니다.')
          return false
        }

        if (newPassword.length < 6) {
          Swal.showValidationMessage('비밀번호는 최소 6자 이상이어야 합니다.')
          return false
        }

        if (currentPassword === newPassword) {
          Swal.showValidationMessage('새 비밀번호는 현재 비밀번호와 달라야 합니다.')
          return false
        }

        return { currentPassword, newPassword }
      }
    })

    if (formValues) {
      try {
        setLoading(true)
        const response = await fetch('/api/auth/change-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: user?.username,
            currentPassword: formValues.currentPassword,
            newPassword: formValues.newPassword
          })
        })

        const data = await response.json()

        if (data.success) {
          await Swal.fire({
            icon: 'success',
            title: '비밀번호 변경 완료',
            text: '비밀번호가 성공적으로 변경되었습니다.',
            timer: 2000,
            showConfirmButton: false
          })
        } else {
          Swal.fire({
            icon: 'error',
            title: '변경 실패',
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
  }

  const handleLogout = async () => {
    const result = await Swal.fire({
      title: '로그아웃 하시겠습니까?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#3b82f6',
      cancelButtonColor: '#6b7280',
      confirmButtonText: '로그아웃',
      cancelButtonText: '취소'
    })

    if (!result.isConfirmed) return

    try {
      setLoading(true)
      await fetch('/api/auth/logout', { method: 'POST' })

      await Swal.fire({
        icon: 'success',
        title: '로그아웃 완료',
        text: '안전하게 로그아웃되었습니다.',
        timer: 1500,
        showConfirmButton: false
      })

      router.push('/login')
    } catch (error) {
      console.error('로그아웃 실패:', error)
      setLoading(false)
      Swal.fire({
        icon: 'error',
        title: '오류 발생',
        text: '로그아웃 중 오류가 발생했습니다.'
      })
    }
  }

  // 현대적인 SVG 아이콘으로 구성된 메뉴 항목
  const menuItems: MenuItem[] = [
    {
      id: 'main' as TabType,
      name: '메인',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      )
    },
    {
      id: 'todo' as TabType,
      name: 'Todo',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
        </svg>
      )
    },
    {
      id: 'parent-management' as TabType,
      name: '학부모 관리',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
      category: '관리'
    },
    {
      id: 'teachers' as TabType,
      name: '교사 관리',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      ),
      category: '관리'
    },
    {
      id: 'courses' as TabType,
      name: '과목 관리',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      ),
      category: '관리'
    },
    {
      id: 'parents' as TabType,
      name: '학부모 등록',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
        </svg>
      ),
      category: '등록 관리'
    },
    {
      id: 'enrollments' as TabType,
      name: '수강 신청',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
      ),
      category: '수강 관리'
    },
    {
      id: 'user-approval' as TabType,
      name: '회원가입 승인',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      category: '권한 관리'
    },
    {
      id: 'user-management' as TabType,
      name: '사용자 권한 관리',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
      category: '권한 관리'
    },
    {
      id: 'notifications' as TabType,
      name: '알림 전송',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
      ),
      category: '권한 관리'
    },
  ]

  // 카테고리별로 메뉴 그룹화
  const categories = ['관리', '등록 관리', '수강 관리', '권한 관리']

  const hasPermission = (tabId: TabType) => {
    return user?.permissions?.includes(tabId) ?? false
  }

  const handleTabChange = (tabId: TabType) => {
    setTabLoading(true)
    setActiveTab(tabId)
    setSidebarOpen(false)
    setTimeout(() => setTabLoading(false), 300)
  }

  const toggleCategory = (category: string) => {
    setExpandedCategories(prev =>
      prev.includes(category)
        ? prev.filter(c => c !== category)
        : [...prev, category]
    )
  }

  const isParent = user?.role === 'parent'

  const theme = {
    bg: isParent
      ? 'bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50'
      : 'bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50',
    decorTop: isParent
      ? 'bg-gradient-to-br from-emerald-200 to-teal-200'
      : 'bg-gradient-to-br from-blue-200 to-indigo-200',
    decorBottom: isParent
      ? 'bg-gradient-to-tr from-green-200 to-lime-200'
      : 'bg-gradient-to-tr from-purple-200 to-pink-200',
    headerIcon: isParent
      ? 'bg-gradient-to-br from-emerald-600 to-teal-600'
      : 'bg-gradient-to-br from-blue-600 to-indigo-600',
    headerText: isParent
      ? 'bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent'
      : 'bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent',
    activeTab: isParent
      ? 'bg-gradient-to-r from-emerald-600 to-teal-600'
      : 'bg-gradient-to-r from-blue-600 to-indigo-600',
    sidebarBg: isParent
      ? 'bg-gradient-to-b from-emerald-600 to-teal-700'
      : 'bg-gradient-to-b from-blue-600 to-indigo-700',
  }

  if (loading) {
    return <Loading message="사용자 정보를 불러오는 중..." />
  }

  return (
    <div className={`min-h-screen ${theme.bg} relative`}>
      {/* 배경 장식 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className={`absolute top-0 right-0 w-96 h-96 ${theme.decorTop} rounded-full blur-3xl opacity-20`}></div>
        <div className={`absolute bottom-0 left-0 w-96 h-96 ${theme.decorBottom} rounded-full blur-3xl opacity-20`}></div>
      </div>

      {tabLoading && <Loading message="탭 로딩 중..." />}

      {/* 사이드바 오버레이 (모바일) */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* 사이드바 */}
      <aside
        className={`fixed top-0 left-0 h-full ${theme.sidebarBg} text-white w-64 transform transition-transform duration-300 ease-in-out z-50 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 shadow-2xl overflow-y-auto`}
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <div>
                <h2 className="text-lg font-bold">교육 관리</h2>
                <p className="text-xs text-white/70">시스템</p>
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-white hover:bg-white/20 p-2 rounded-lg transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* 사용자 정보 */}
          {user && (
            <div className="mb-6 p-4 bg-white/10 rounded-lg backdrop-blur-sm">
              <p className="text-sm text-white/70 mb-1">환영합니다!</p>
              <p className="text-lg font-semibold">{user.name}</p>
              <p className="text-xs text-white/60 mt-1">
                {user.role === 'admin' ? '관리자' : user.role === 'teacher' ? '교사' : '학부모'}
              </p>
            </div>
          )}

          {/* 메뉴 목록 */}
          <nav className="space-y-1">
            {/* 단독 메뉴 (메인, Todo) */}
            {menuItems
              .filter(item => !item.category && hasPermission(item.id))
              .map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleTabChange(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-sm transition-all ${
                    activeTab === item.id
                      ? 'bg-white text-gray-900 shadow-lg'
                      : 'text-white/90 hover:bg-white/10'
                  }`}
                >
                  {item.icon}
                  <span>{item.name}</span>
                </button>
              ))}

            {/* 구분선 */}
            {menuItems.some(item => !item.category && hasPermission(item.id)) &&
             menuItems.some(item => item.category && hasPermission(item.id)) && (
              <div className="my-3 border-t border-white/20"></div>
            )}

            {/* 카테고리별 메뉴 */}
            {categories.map(category => {
              const categoryItems = menuItems.filter(
                item => item.category === category && hasPermission(item.id)
              )

              if (categoryItems.length === 0) return null

              const isExpanded = expandedCategories.includes(category)

              return (
                <div key={category} className="space-y-1">
                  {/* 카테고리 헤더 */}
                  <button
                    onClick={() => toggleCategory(category)}
                    className="w-full flex items-center justify-between px-4 py-2 rounded-lg text-white/70 hover:bg-white/10 transition-all text-sm font-semibold"
                  >
                    <span>{category}</span>
                    <svg
                      className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {/* 카테고리 아이템 */}
                  {isExpanded && (
                    <div className="space-y-1 pl-2">
                      {categoryItems.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => handleTabChange(item.id)}
                          className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg font-medium text-sm transition-all ${
                            activeTab === item.id
                              ? 'bg-white text-gray-900 shadow-lg'
                              : 'text-white/80 hover:bg-white/10'
                          }`}
                        >
                          {item.icon}
                          <span className="flex-1 text-left">{item.name}</span>
                          {item.id === 'user-approval' && pendingUserCount > 0 && (
                            <span className="px-2 py-0.5 bg-red-500 text-white text-xs font-bold rounded-full min-w-[1.5rem] text-center">
                              {pendingUserCount}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </nav>

          {/* 계정 관리 */}
          <div className="mt-6 pt-6 border-t border-white/20 space-y-2">
            <button
              onClick={handleChangePassword}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-sm text-white/90 hover:bg-white/10 transition-all"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
              </svg>
              <span>비밀번호 변경</span>
            </button>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-sm text-white/90 hover:bg-white/10 transition-all"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              <span>로그아웃</span>
            </button>
          </div>
        </div>
      </aside>

      {/* 메인 컨텐츠 */}
      <div className="relative z-10 min-h-screen lg:ml-64">
        {/* 헤더 */}
        <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-20 shadow-sm">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                {/* 햄버거 버튼 */}
                <button
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                  className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </button>

                <button
                  onClick={() => handleTabChange('main')}
                  className="flex items-center gap-4 hover:opacity-80 transition-opacity"
                >
                  <div className={`w-12 h-12 ${theme.headerIcon} rounded-xl flex items-center justify-center shadow-lg`}>
                    <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                  </div>
                  <div className="text-left">
                    <h1 className={`text-2xl font-bold ${theme.headerText}`}>
                      방과후 교육 관리 시스템
                    </h1>
                    <p className="text-sm text-gray-600">학생의 미래를 함께 만들어갑니다</p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* 탭 컨텐츠 */}
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="min-h-[600px]">
            {activeTab === 'main' && hasPermission('main') && <MainTab />}
            {activeTab === 'todo' && hasPermission('todo') && <TodoTab />}
            {activeTab === 'parents' && hasPermission('parents') && <ParentsTab />}
            {activeTab === 'parent-management' && hasPermission('parent-management') && <ParentManagementTab />}
            {activeTab === 'teachers' && hasPermission('teachers') && <TeachersTab />}
            {activeTab === 'courses' && hasPermission('courses') && <CoursesTab />}
            {activeTab === 'enrollments' && hasPermission('enrollments') && <EnrollmentsTab />}
            {activeTab === 'user-approval' && hasPermission('user-approval') && <UserApprovalTab />}
            {activeTab === 'user-management' && hasPermission('user-management') && <UserManagementTab />}
            {activeTab === 'notifications' && user?.role === 'admin' && <NotificationTab />}
          </div>
        </div>
      </div>
    </div>
  )
}
