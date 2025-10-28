# Prisma ORM & Zustand 마이그레이션 가이드

## 🎉 완료된 작업

이 프로젝트에 **Prisma ORM**과 **Zustand** 상태 관리가 성공적으로 추가되었습니다!

---

## 📦 설치된 패키지

```json
{
  "@prisma/client": "^6.18.0",
  "prisma": "^6.18.0",
  "zustand": "^5.0.2",
  "dotenv": "^16.4.5"
}
```

---

## 🗄️ Prisma ORM 설정

### 1. 설정 파일

#### `prisma/schema.prisma`
전체 데이터베이스 스키마가 정의되어 있습니다:
- **Todo**: 할 일 목록
- **User**: 사용자 (인증)
- **Parent**: 학부모
- **Student**: 학생
- **Teacher**: 교사
- **Course**: 과목/강좌
- **Enrollment**: 수강신청

#### `lib/prisma.ts`
Prisma Client 싱글톤 인스턴스를 관리합니다.

### 2. 환경 변수 설정

`.env` 파일에 PostgreSQL 연결 정보를 추가하세요:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE?schema=public"
```

**예시 (로컬 개발):**
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/vibe_coding_test?schema=public"
```

### 3. 데이터베이스 마이그레이션

```bash
# PostgreSQL 데이터베이스 생성
createdb vibe_coding_test

# Prisma 마이그레이션 실행
npx prisma migrate dev --name init

# Prisma Client 생성
npx prisma generate

# (선택) Prisma Studio로 데이터 확인
npx prisma studio
```

---

## 🔄 Redis → Prisma 전환

### 변경된 파일: `lib/todoModel.ts`

**이전 (Redis):**
```typescript
const todoData = await redis.get(`todo:${id}`)
const todo = JSON.parse(todoData) // ⚠️ 타입 안전성 없음
```

**이후 (Prisma):**
```typescript
const todo = await prisma.todo.findUnique({
  where: { id }
}) // ✅ 완전한 타입 안전성
```

### 백업 파일
기존 Redis 버전은 `lib/todoModel.redis.ts.backup`에 백업되어 있습니다.

---

## 🗂️ Zustand 상태 관리

### 설정 파일

#### `store/useUserStore.ts`
전역 사용자 상태를 관리합니다:

```typescript
import { useUserStore } from '@/store/useUserStore'

// 컴포넌트에서 사용
function MyComponent() {
  const { user, setUser, logout } = useUserStore()

  return <div>{user?.name}</div>
}
```

### 주요 기능

1. **전역 상태 관리**: 여러 컴포넌트에서 사용자 정보 공유
2. **LocalStorage 자동 저장**: 새로고침 시에도 상태 유지
3. **타입 안전**: TypeScript로 완전히 타입 지정
4. **간단한 API**: useState와 유사한 사용법

### 변경된 파일: `app/dashboard/page.tsx`

**이전:**
```typescript
const [user, setUser] = useState<UserData | null>(null)
const [activeTab, setActiveTab] = useState<TabType>('todo')
```

**이후:**
```typescript
const { user, activeTab, setUser, setActiveTab, logout } = useUserStore()
```

---

## 📝 Prisma 주요 명령어

```bash
# 스키마 변경 후 마이그레이션
npx prisma migrate dev --name <migration_name>

# Prisma Client 재생성
npx prisma generate

# 데이터베이스 시각화 도구
npx prisma studio

# 스키마 포맷팅
npx prisma format

# 데이터베이스 초기화 (주의!)
npx prisma migrate reset
```

---

## 🚀 사용 예시

### Prisma를 사용한 CRUD 작업

```typescript
import { prisma } from '@/lib/prisma'

// 생성 (Create)
const newTodo = await prisma.todo.create({
  data: {
    title: 'Learn Prisma',
    description: 'Study Prisma ORM documentation',
    priority: Priority.HIGH
  }
})

// 조회 (Read)
const todos = await prisma.todo.findMany({
  where: { completed: false },
  orderBy: { createdAt: 'desc' },
  take: 10 // 최대 10개
})

// 업데이트 (Update)
const updated = await prisma.todo.update({
  where: { id: 'todo-id' },
  data: { completed: true }
})

// 삭제 (Delete)
await prisma.todo.delete({
  where: { id: 'todo-id' }
})

// 관계형 데이터 조회
const parent = await prisma.parent.findUnique({
  where: { id: 'parent-id' },
  include: {
    students: true, // 관련 학생들 포함
    enrollments: {
      include: {
        course: true // 중첩 관계
      }
    }
  }
})
```

### Zustand 사용 예시

```typescript
import { useUserStore } from '@/store/useUserStore'

function Header() {
  // 부분 구독 (user만 변경 시 리렌더링)
  const user = useUserStore((state) => state.user)

  return <div>환영합니다, {user?.name}님!</div>
}

function LogoutButton() {
  const logout = useUserStore((state) => state.logout)

  return <button onClick={logout}>로그아웃</button>
}

// 여러 값 구독
function Dashboard() {
  const { user, activeTab, setActiveTab } = useUserStore()

  return (
    <div>
      <h1>{user?.name}의 대시보드</h1>
      <button onClick={() => setActiveTab('todo')}>Todo</button>
    </div>
  )
}
```

---

## ⚠️ 중요 사항

### 1. PostgreSQL 필요
Prisma를 사용하려면 PostgreSQL 데이터베이스가 필요합니다.

**설치 방법:**
- Windows: https://www.postgresql.org/download/windows/
- Mac: `brew install postgresql`
- Docker: `docker run --name postgres -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres`

### 2. 데이터 마이그레이션
Redis에 저장된 기존 데이터를 PostgreSQL로 이전해야 합니다.

### 3. Redis는 캐싱용으로 계속 사용 가능
Redis를 완전히 제거할 필요는 없습니다. 세션 관리나 캐싱용으로 계속 사용할 수 있습니다.

---

## 🎯 다음 단계

1. **PostgreSQL 설치 및 설정**
2. **데이터베이스 마이그레이션 실행**
   ```bash
   npx prisma migrate dev --name init
   ```
3. **기존 Redis 데이터 이전** (필요시)
4. **테스트 실행**
5. **다른 모델도 Prisma로 전환**
   - `lib/parentModel.ts`
   - `lib/teacherModel.ts`
   - `lib/userModel.ts` 등

---

## 📚 참고 자료

- [Prisma 공식 문서](https://www.prisma.io/docs)
- [Zustand 공식 문서](https://zustand-demo.pmnd.rs/)
- [Next.js with Prisma](https://www.prisma.io/nextjs)
- [Zustand with TypeScript](https://github.com/pmndrs/zustand#typescript)

---

## 🐛 트러블슈팅

### Prisma Client 오류
```bash
# Prisma Client를 다시 생성
npx prisma generate
```

### 마이그레이션 오류
```bash
# 마이그레이션 상태 확인
npx prisma migrate status

# 마이그레이션 리셋 (개발 환경에서만!)
npx prisma migrate reset
```

### Zustand 상태가 초기화되지 않음
브라우저의 LocalStorage를 확인하고 `user-storage` 키를 삭제하세요.

---

## ✅ 완료 체크리스트

- [x] Prisma 설치 및 설정
- [x] Prisma 스키마 작성
- [x] Prisma Client 생성
- [x] todoModel.ts를 Prisma로 전환
- [x] Zustand 설치
- [x] useUserStore 생성
- [x] Dashboard를 Zustand로 전환
- [ ] PostgreSQL 설치
- [ ] 데이터베이스 마이그레이션 실행
- [ ] 다른 모델들도 Prisma로 전환
- [ ] 전체 테스트 실행

---

**축하합니다! 🎉 프로젝트가 최신 기술 스택으로 업그레이드되었습니다!**
