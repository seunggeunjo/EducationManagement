# GitHub 연동 가이드라인

방과후 교육 관리 시스템을 GitHub에 연동하는 단계별 가이드입니다.

## 📋 사전 준비사항

1. **GitHub 계정** - https://github.com 에서 계정 생성
2. **Git 설치** - https://git-scm.com/downloads 에서 다운로드 및 설치
3. **환경 변수 파일 확인** - `.env` 파일이 `.gitignore`에 포함되어 있는지 확인

## 🚀 GitHub 연동 단계

### 1단계: .gitignore 파일 확인 및 수정

프로젝트 루트에 `.gitignore` 파일이 있는지 확인하고, 민감한 정보가 포함된 파일들이 제외되어 있는지 확인합니다.

```bash
# 프로젝트 루트에서 .gitignore 확인
cat .gitignore
```

`.gitignore`에 다음 내용이 포함되어 있는지 확인:

```gitignore
# 환경 변수
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

# Node modules
node_modules/

# Next.js
.next/
out/
build/
.nextcache/

# 로그
*.log
npm-debug.log*

# IDE
.vscode/
.idea/

# OS
.DS_Store
Thumbs.db

# 백업 파일
*.backup
*_backup.*
```

### 2단계: Git 초기화 (이미 초기화되어 있을 수 있음)

```bash
# 현재 Git 상태 확인
git status

# Git이 초기화되지 않았다면
git init
```

### 3단계: Git 사용자 정보 설정

```bash
# 전역 설정 (컴퓨터 전체에 적용)
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"

# 또는 프로젝트별 설정 (이 프로젝트에만 적용)
git config user.name "Your Name"
git config user.email "your.email@example.com"
```

### 4단계: GitHub 저장소 생성

1. https://github.com 로그인
2. 우측 상단 `+` 버튼 → `New repository` 클릭
3. 저장소 정보 입력:
   - Repository name: `afterschool-management-system` (또는 원하는 이름)
   - Description: `방과후 교육 관리 시스템`
   - Public/Private 선택
   - **주의**: `Initialize this repository with a README` 체크 해제 (이미 프로젝트에 파일이 있으므로)
4. `Create repository` 클릭

### 5단계: 로컬 저장소와 GitHub 연동

GitHub에서 제공하는 명령어를 사용하거나 아래 명령어를 실행:

```bash
# 현재 변경사항 모두 스테이징
git add .

# 첫 번째 커밋 생성
git commit -m "Initial commit: 방과후 교육 관리 시스템"

# GitHub 원격 저장소 추가 (본인의 저장소 URL로 변경)
git remote add origin https://github.com/your-username/afterschool-management-system.git

# 기본 브랜치를 main으로 설정
git branch -M main

# GitHub에 푸시
git push -u origin main
```

## 📝 환경 변수 설정 가이드

GitHub에 올릴 때 `.env` 파일은 제외되므로, 다른 개발자나 배포 환경을 위한 템플릿 파일을 만들어야 합니다.

### `.env.example` 파일 생성

```bash
# 프로젝트 루트에 .env.example 파일 생성
touch .env.example
```

`.env.example` 내용:

```env
# Redis 설정
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_USERNAME=
REDIS_PASSWORD=
REDIS_DB=0

# 애플리케이션 설정
NODE_ENV=development
```

이 파일을 Git에 커밋:

```bash
git add .env.example
git commit -m "Add environment variable template"
git push
```

## 🔄 일반적인 Git 워크플로우

### 변경사항 커밋하기

```bash
# 변경된 파일 확인
git status

# 특정 파일만 스테이징
git add 파일명.tsx

# 또는 모든 변경사항 스테이징
git add .

# 커밋 생성
git commit -m "커밋 메시지: 무엇을 변경했는지 설명"

# GitHub에 푸시
git push
```

### 브랜치 사용하기 (권장)

```bash
# 새 기능 개발을 위한 브랜치 생성
git checkout -b feature/새기능이름

# 브랜치에서 작업 후 커밋
git add .
git commit -m "새 기능 추가"

# 브랜치를 GitHub에 푸시
git push -u origin feature/새기능이름

# GitHub에서 Pull Request 생성하여 main 브랜치로 병합
```

### GitHub에서 변경사항 가져오기

```bash
# 최신 변경사항 가져오기
git pull origin main
```

## 📚 README.md 작성

프로젝트 루트에 `README.md` 파일을 만들어 프로젝트 설명을 추가하세요:

````markdown
# 방과후 교육 관리 시스템

Next.js 14 기반의 방과후 교육 관리 시스템입니다.

## 🚀 기술 스택

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript
- **Styling**: Tailwind CSS
- **Database**: Redis (ioredis)
- **Authentication**: Cookie-based session

## 📦 설치 방법

1. 저장소 클론
```bash
git clone https://github.com/your-username/afterschool-management-system.git
cd afterschool-management-system
```

2. 의존성 설치
```bash
npm install
```

3. 환경 변수 설정
```bash
cp .env.example .env
# .env 파일을 열어 Redis 설정 입력
```

4. 개발 서버 실행
```bash
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000) 열기

## 👥 역할별 기능

### 관리자 (Admin)
- 모든 메뉴 접근 가능
- 사용자 승인 관리
- 학부모/교사/과목 관리

### 교사 (Teacher)
- 과목 관리
- 수강 신청 승인/거절

### 학부모 (Parent)
- 본인 자녀 등록
- 본인 자녀 수강 신청
- 수강 신청 현황 조회

## 🔐 초기 계정

- **Username**: admin
- **Password**: admin123

## 📄 라이선스

MIT License
```
````

README 파일도 커밋:

```bash
git add README.md
git commit -m "Add README"
git push
```

## ⚠️ 주의사항

1. **절대 .env 파일을 GitHub에 올리지 마세요**
   - Redis 비밀번호, API 키 등 민감한 정보가 포함되어 있습니다
   - `.gitignore`에 `.env`가 있는지 반드시 확인하세요

2. **node_modules 폴더는 올리지 마세요**
   - 용량이 크고 `npm install`로 복원 가능합니다
   - `.gitignore`에 `node_modules/`가 있는지 확인하세요

3. **커밋 메시지를 명확하게 작성하세요**
   - 좋은 예: `Add student enrollment feature`
   - 나쁜 예: `update`, `fix`

4. **정기적으로 커밋하세요**
   - 작은 단위로 자주 커밋하는 것이 좋습니다
   - 하나의 기능이 완성되면 바로 커밋하세요

## 🆘 문제 해결

### 커밋 후 .env 파일이 올라간 경우

```bash
# 캐시에서 .env 제거
git rm --cached .env

# .gitignore에 .env 추가 (아직 없다면)
echo ".env" >> .gitignore

# 변경사항 커밋
git add .gitignore
git commit -m "Remove .env from repository"
git push
```

### Git 사용자 정보가 설정되지 않은 경우

```bash
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

### Push가 거부되는 경우

```bash
# 원격 저장소의 변경사항을 먼저 가져오기
git pull origin main --rebase
git push
```

## 📞 도움말

- Git 공식 문서: https://git-scm.com/doc
- GitHub 가이드: https://guides.github.com/
- Git 튜토리얼: https://learngitbranching.js.org/

---

이 가이드를 따라하셨다면 프로젝트가 GitHub에 성공적으로 연동되었을 것입니다! 🎉
