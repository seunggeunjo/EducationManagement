import { getRedisClient } from './redis'
import { Notification, NotificationType, NotificationTarget } from '@/types/notification'

const REDIS_NOTIFICATIONS_KEY = 'notifications:all'
const REDIS_NOTIFICATION_PREFIX = 'notification:'
const REDIS_USER_NOTIFICATIONS_PREFIX = 'notifications:user:'
const REDIS_READ_NOTIFICATIONS_PREFIX = 'notifications:read:'

// 알림 생성
export async function createNotification(
  title: string,
  message: string,
  type: NotificationType,
  targetType: NotificationTarget,
  senderId: string,
  senderName: string,
  targetUsername?: string,
  expiresInHours?: number
): Promise<Notification> {
  const redis = getRedisClient()

  const notificationId = `${Date.now()}-${Math.random().toString(36).substring(7)}`
  const createdAt = new Date()
  const expiresAt = expiresInHours
    ? new Date(createdAt.getTime() + expiresInHours * 60 * 60 * 1000)
    : undefined

  const notification: Notification = {
    id: notificationId,
    title,
    message,
    type,
    targetType,
    targetUsername,
    senderId,
    senderName,
    createdAt,
    expiresAt,
  }

  try {
    // 알림 저장
    await redis.set(
      `${REDIS_NOTIFICATION_PREFIX}${notificationId}`,
      JSON.stringify(notification)
    )

    // 전체 알림 목록에 추가
    await redis.sadd(REDIS_NOTIFICATIONS_KEY, notificationId)

    // 만료 시간 설정
    if (expiresAt) {
      const ttl = Math.floor((expiresAt.getTime() - createdAt.getTime()) / 1000)
      await redis.expire(`${REDIS_NOTIFICATION_PREFIX}${notificationId}`, ttl)
    }

    return notification
  } catch (error) {
    console.error('알림 생성 오류:', error)
    throw error
  }
}

// 사용자별 알림 조회
export async function getUserNotifications(username: string, userRole: string): Promise<Notification[]> {
  const redis = getRedisClient()

  try {
    // 모든 알림 ID 가져오기
    const allNotificationIds = await redis.smembers(REDIS_NOTIFICATIONS_KEY)

    // 읽은 알림 ID 가져오기
    const readNotificationIds = await redis.smembers(`${REDIS_READ_NOTIFICATIONS_PREFIX}${username}`)
    const readSet = new Set(readNotificationIds)

    const notifications: Notification[] = []

    // 각 알림 조회 및 필터링
    for (const notificationId of allNotificationIds) {
      const notificationData = await redis.get(`${REDIS_NOTIFICATION_PREFIX}${notificationId}`)

      if (!notificationData) continue

      const notification: Notification = JSON.parse(notificationData)
      notification.createdAt = new Date(notification.createdAt)
      if (notification.expiresAt) {
        notification.expiresAt = new Date(notification.expiresAt)
      }

      // 만료된 알림 제외
      if (notification.expiresAt && notification.expiresAt < new Date()) {
        continue
      }

      // 읽은 알림 제외
      if (readSet.has(notificationId)) {
        continue
      }

      // 대상 필터링
      const isTargeted =
        notification.targetType === 'all' ||
        notification.targetType === userRole ||
        (notification.targetType === 'user' && notification.targetUsername === username)

      if (isTargeted) {
        notifications.push(notification)
      }
    }

    // 최신순 정렬
    notifications.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())

    return notifications
  } catch (error) {
    console.error('사용자 알림 조회 오류:', error)
    throw error
  }
}

// 알림 읽음 처리
export async function markNotificationAsRead(notificationId: string, username: string): Promise<void> {
  const redis = getRedisClient()

  try {
    await redis.sadd(`${REDIS_READ_NOTIFICATIONS_PREFIX}${username}`, notificationId)
  } catch (error) {
    console.error('알림 읽음 처리 오류:', error)
    throw error
  }
}

// 모든 알림 읽음 처리
export async function markAllNotificationsAsRead(username: string, userRole: string): Promise<void> {
  const redis = getRedisClient()

  try {
    // 사용자의 모든 알림 가져오기
    const notifications = await getUserNotifications(username, userRole)

    // 모든 알림을 읽음 처리
    for (const notification of notifications) {
      await redis.sadd(`${REDIS_READ_NOTIFICATIONS_PREFIX}${username}`, notification.id)
    }
  } catch (error) {
    console.error('모든 알림 읽음 처리 오류:', error)
    throw error
  }
}

// 알림 삭제 (관리자 전용)
export async function deleteNotification(notificationId: string): Promise<boolean> {
  const redis = getRedisClient()

  try {
    await redis.del(`${REDIS_NOTIFICATION_PREFIX}${notificationId}`)
    await redis.srem(REDIS_NOTIFICATIONS_KEY, notificationId)
    return true
  } catch (error) {
    console.error('알림 삭제 오류:', error)
    throw error
  }
}

// 모든 알림 조회 (관리자 전용)
export async function getAllNotifications(): Promise<Notification[]> {
  const redis = getRedisClient()

  try {
    const notificationIds = await redis.smembers(REDIS_NOTIFICATIONS_KEY)
    const notifications: Notification[] = []

    for (const notificationId of notificationIds) {
      const notificationData = await redis.get(`${REDIS_NOTIFICATION_PREFIX}${notificationId}`)

      if (!notificationData) continue

      const notification: Notification = JSON.parse(notificationData)
      notification.createdAt = new Date(notification.createdAt)
      if (notification.expiresAt) {
        notification.expiresAt = new Date(notification.expiresAt)
      }

      notifications.push(notification)
    }

    // 최신순 정렬
    notifications.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())

    return notifications
  } catch (error) {
    console.error('모든 알림 조회 오류:', error)
    throw error
  }
}
