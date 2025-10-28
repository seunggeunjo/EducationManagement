import type { Metadata } from 'next'
import '../globals.css'

export const metadata: Metadata = {
  title: '방과후 교육 관리 시스템',
  description: 'Afterschool Education Management System',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  )
}
