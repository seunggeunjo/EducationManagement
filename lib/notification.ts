// 브라우저 알림 권한 요청
export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!('Notification' in window)) {
    console.warn('이 브라우저는 알림을 지원하지 않습니다.')
    return 'denied'
  }

  if (Notification.permission === 'granted') {
    return 'granted'
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission()
    return permission
  }

  return Notification.permission
}

// 알림 표시
export function showNotification(title: string, options?: NotificationOptions) {
  if (!('Notification' in window)) {
    console.warn('이 브라우저는 알림을 지원하지 않습니다.')
    return
  }

  if (Notification.permission === 'granted') {
    const notification = new Notification(title, {
      icon: '/icon.png', // 선택사항: 알림 아이콘
      badge: '/badge.png', // 선택사항: 배지 아이콘
      ...options,
    })

    // 알림 클릭 시 창 포커스
    notification.onclick = () => {
      window.focus()
      notification.close()
    }

    return notification
  }
}

// 특정 타입별 알림
export function showUserApprovalNotification(count: number) {
  showNotification('새로운 회원가입 신청', {
    body: `${count}명의 회원가입 승인 대기 중입니다.`,
    tag: 'user-approval',
    requireInteraction: true, // 사용자가 닫을 때까지 유지
  })
}

export function showEnrollmentNotification(studentName: string) {
  showNotification('새로운 수강 신청', {
    body: `${studentName} 학생의 수강 신청이 접수되었습니다.`,
    tag: 'enrollment',
  })
}

export function showEnrollmentStatusNotification(courseName: string, status: 'approved' | 'rejected') {
  const statusText = status === 'approved' ? '승인되었습니다' : '거절되었습니다'
  showNotification('수강 신청 결과', {
    body: `${courseName} 수강 신청이 ${statusText}.`,
    tag: 'enrollment-status',
  })
}
