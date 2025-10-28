# 방과후 교육 관리 시스템

Next.js 14 기반의 방과후 교육 관리 시스템입니다.

## 🚀 기술 스택

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript
- **Styling**: Tailwind CSS, SweetAlert2
- **Database**: Redis (ioredis)
- **Authentication**: Cookie-based session

## ✨ 주요 기능

### 👨‍💼 관리자 (Admin)
- ✅ 사용자 회원가입 승인/거절
- 👥 사용자 권한 관리
- 👪 학부모 및 학생 관리
- 🧑‍🏫 교사 관리
- 📚 과목 관리
- 📝 수강 신청 승인/거절
- 📊 전체 현황 대시보드

### 🧑‍🏫 교사 (Teacher)
- 📖 담당 과목 관리
- ✏️ 수강 신청 승인/거절
- 📋 수강생 현황 조회
- ✅ Todo List 관리

### 👪 학부모 (Parent)
- 🧒 자녀 정보 등록 (로그인 계정과 자동 연동)
- 📝 자녀 수강 신청
- 📊 수강 신청 현황 조회 (본인 자녀만)
- 💰 월별 수강료 확인
- ✅ Todo List 관리

## 📦 설치 방법

### 1. 저장소 클론

```bash
git clone https://github.com/your-username/afterschool-management-system.git
cd afterschool-management-system
```

### 2. 의존성 설치

```bash
npm install
```

### 3. Redis 설치 및 실행

#### Windows (WSL 사용)
```bash
sudo apt-get install redis-server
sudo service redis-server start
```

#### macOS
```bash
brew install redis
brew services start redis
```

#### Docker 사용
```bash
docker run -d -p 6379:6379 redis:latest
```

### 4. 환경 변수 설정

`.env.example` 파일을 복사하여 `.env` 파일 생성:

```bash
cp .env.example .env
```

`.env` 파일 내용:

```env
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_USERNAME=
REDIS_PASSWORD=
REDIS_DB=0
```

### 5. 개발 서버 실행

```bash
npm run dev
```

### 6. 브라우저에서 접속

[http://localhost:3000](http://localhost:3000) 열기

## 🔐 초기 계정

프로젝트 설정 시 기본 관리자 계정이 자동 생성됩니다:

- **Username**: `admin`
- **Password**: `admin123`

**⚠️ 보안을 위해 최초 로그인 후 비밀번호를 변경하세요.**

## 📱 주요 화면

### 로그인
- 사용자 인증
- 회원가입 승인 대기 상태 표시

### 메인 대시보드
- 수강 신청 현황 (최근 10건)
- 이달의 수강료 통계
- 승인/대기 건수

### 학부모 등록
- 학부모 정보 등록
- 자녀 정보 복수 등록
- 로그인 계정과 자동 연동 (학부모 역할인 경우)

### 수강 신청
- 달력 뷰로 일정 확인
- 학생별 수강 신청
- 신청 내역 조회

## 🏗️ 프로젝트 구조

```
VibeCodingTest/
├── app/                    # Next.js App Router
│   ├── api/               # API Routes
│   │   ├── auth/         # 인증 관련 API
│   │   ├── parents/      # 학부모 관리 API
│   │   ├── students/     # 학생 관리 API
│   │   ├── teachers/     # 교사 관리 API
│   │   ├── courses/      # 과목 관리 API
│   │   ├── enrollments/  # 수강 신청 API
│   │   ├── todos/        # Todo 관리 API
│   │   └── users/        # 사용자 관리 API
│   ├── dashboard/        # 대시보드 페이지
│   └── login/            # 로그인 페이지
├── components/            # React 컴포넌트
│   └── tabs/             # 탭별 컴포넌트
├── lib/                   # 비즈니스 로직
│   ├── authModel.ts      # 인증 모델
│   ├── parentModel.ts    # 학부모 모델
│   ├── teacherModel.ts   # 교사 모델
│   ├── courseModel.ts    # 과목 모델
│   ├── enrollmentModel.ts # 수강 신청 모델
│   ├── todoModel.ts      # Todo 모델
│   └── redis.ts          # Redis 클라이언트
├── types/                 # TypeScript 타입 정의
│   ├── afterschool.ts    # 방과후 시스템 타입
│   └── todo.ts           # Todo 타입
└── public/               # 정적 파일
```

## 🔄 데이터 흐름

### 학부모 계정 연동

1. 학부모 역할로 회원가입
2. 관리자 승인
3. 로그인 후 '학부모 등록' 메뉴에서 정보 입력
4. 시스템이 자동으로 로그인 계정과 학부모 데이터 연동
5. 이후 수강신청, 현황 조회 시 본인 자녀 정보만 표시

### 권한 관리

- **Admin**: 모든 기능 접근 가능
- **Teacher**: 과목 관리, 수강 신청 승인
- **Parent**: 자녀 등록, 수강 신청, 현황 조회 (본인 자녀만)

## 🛠️ 개발 명령어

```bash
# 개발 서버 실행
npm run dev

# 프로덕션 빌드
npm run build

# 프로덕션 서버 실행
npm start

# 린트 검사
npm run lint

# 데이터 초기화 (admin 계정 제외)
# POST http://localhost:3000/api/admin/clean-data
```

## 🎨 디자인 특징

- 역할별 테마 색상 (Admin: 파란색, Teacher: 남색, Parent: 초록색)
- 현대적인 SVG 아이콘 (Heroicons 스타일)
- 반응형 디자인 (모바일/태블릿/데스크톱)
- 계층형 사이드바 메뉴 (카테고리별 그룹화)

## 📊 데이터베이스 구조 (Redis)

### Key Patterns

- `auth:users` - Hash: 모든 사용자 정보
- `session:{sessionId}` - String: 세션 데이터 (24시간 TTL)
- `todos:user:{username}` - Set: 사용자별 Todo ID 목록
- `todo:{todoId}` - String: Todo 상세 정보
- `afterschool:parents` - Set: 학부모 ID 목록
- `afterschool:parent:{parentId}` - String: 학부모 상세 정보
- `afterschool:parent:{parentId}:students` - Set: 학부모의 자녀 ID 목록
- `afterschool:student:{studentId}` - String: 학생 상세 정보
- `afterschool:teachers` - Set: 교사 ID 목록
- `afterschool:teacher:{teacherId}` - String: 교사 상세 정보
- `afterschool:courses` - Set: 과목 ID 목록
- `afterschool:course:{courseId}` - String: 과목 상세 정보
- `afterschool:enrollments` - Set: 수강신청 ID 목록
- `afterschool:enrollment:{enrollmentId}` - String: 수강신청 상세 정보

## 🔧 환경 변수

| 변수명 | 설명 | 기본값 |
|--------|------|--------|
| REDIS_HOST | Redis 서버 호스트 | localhost |
| REDIS_PORT | Redis 서버 포트 | 6379 |
| REDIS_USERNAME | Redis 사용자명 | (선택) |
| REDIS_PASSWORD | Redis 비밀번호 | (선택) |
| REDIS_DB | Redis DB 번호 | 0 |

## 🐛 문제 해결

### Redis 연결 오류

```bash
# Redis 서버가 실행 중인지 확인
redis-cli ping
# 응답: PONG

# Redis 서버 재시작
sudo service redis-server restart
```

### 포트 충돌

```bash
# 3000 포트가 이미 사용 중인 경우
npm run dev -- -p 3001
```

### 캐시 문제

```bash
# .next 폴더 삭제 후 재시작
rm -rf .next
npm run dev
```

## 📄 라이선스

MIT License

## 👥 기여

이슈와 PR은 언제나 환영합니다!

## 📞 문의

프로젝트 관련 문의사항은 이슈로 남겨주세요.

---

Made with ❤️ using Next.js 14
