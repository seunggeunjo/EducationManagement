export type NotificationType = 'info' | 'success' | 'warning' | 'error'
export type NotificationTarget = 'all' | 'admin' | 'teacher' | 'parent' | 'user'

export interface Notification {
  id: string
  title: string
  message: string
  type: NotificationType
  targetType: NotificationTarget
  targetUsername?: string // targetType이 'user'일 때 사용
  senderId: string // 발신자 username
  senderName: string
  createdAt: Date
  expiresAt?: Date // 만료 시간 (선택사항)
}

export interface NotificationRead {
  notificationId: string
  username: string
  readAt: Date
}
