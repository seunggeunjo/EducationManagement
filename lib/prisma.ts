import { PrismaClient } from '@prisma/client'

// PrismaClient는 싱글톤 패턴으로 관리됩니다
// 개발 환경에서 핫 리로드 시 여러 인스턴스가 생성되는 것을 방지합니다

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

// Prisma Client를 안전하게 종료하는 함수
export async function disconnectPrisma() {
  await prisma.$disconnect()
}
