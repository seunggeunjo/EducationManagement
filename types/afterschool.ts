// 학부모 및 학생 정보
export interface Parent {
  id: string
  username?: string // 로그인 계정과 연동 (옵셔널 - 기존 데이터 호환성)
  parentName: string
  phone: string
  email: string
  createdAt: Date
  updatedAt: Date
}

export interface Student {
  id: string
  parentId: string
  studentName: string
  grade: number // 1-6학년
  age: number
  createdAt: Date
  updatedAt: Date
}

export interface ParentWithStudents extends Parent {
  students: Student[]
}

// 방과후 교사 정보
export interface Teacher {
  id: string
  name: string
  subject: string // 과목명 (예: 피아노, 미술, 영어 등)
  phone: string
  email: string
  hourlyRate: number // 시간당 급여
  createdAt: Date
  updatedAt: Date
}

// 교육 신청
export interface Course {
  id: string
  teacherId: string
  subject: string
  grades: string[] // 대상 학년 배열 (예: ["1학년", "2학년"])
  daysOfWeek: string[] // 요일 배열 (예: ["월", "화"])
  startTime: string // 시작 시간 (예: "14:00")
  endTime: string // 종료 시간 (예: "15:00")
  maxStudents: number // 최대 수강 인원
  currentStudents: number // 현재 수강 인원
  monthlyFee: number // 월 수강료
  createdAt: Date
  updatedAt: Date
}

export interface Enrollment {
  id: string
  studentId: string
  courseId: string
  month: string // 신청 월 (예: "2025-01")
  status: 'pending' | 'approved' | 'rejected' | 'cancelled'
  createdAt: Date
  updatedAt: Date
}

export interface EnrollmentWithDetails extends Enrollment {
  student: Student
  course: Course
  teacher: Teacher
  parent: Parent
}

// Input 타입들
export interface CreateParentInput {
  parentName: string
  phone: string
  email: string
  students: {
    studentName: string
    grade: number
    age: number
  }[]
}

export interface UpdateParentInput {
  parentName?: string
  phone?: string
  email?: string
}

export interface UpdateStudentInput {
  studentName?: string
  grade?: number
  age?: number
}

export interface CreateTeacherInput {
  name: string
  subject: string
  phone: string
  email: string
  hourlyRate: number
}

export interface UpdateTeacherInput {
  name?: string
  subject?: string
  phone?: string
  email?: string
  hourlyRate?: number
}

export interface CreateCourseInput {
  teacherId: string
  subject: string
  grades: string[]
  daysOfWeek: string[]
  startTime: string
  endTime: string
  maxStudents: number
  monthlyFee: number
}

export interface UpdateCourseInput {
  teacherId?: string
  subject?: string
  grades?: string[]
  daysOfWeek?: string[]
  startTime?: string
  endTime?: string
  maxStudents?: number
  monthlyFee?: number
}

export interface CreateEnrollmentInput {
  studentId: string
  courseId: string
  month: string
  teacherId: string // 선생님 ID 추가 
}
