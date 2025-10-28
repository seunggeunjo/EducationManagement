# 📱 모바일에서 웹페이지 접속하기 - 완벽 가이드

## 목차
1. [방법 1: 같은 WiFi 네트워크에서 접속 (가장 쉬움)](#방법-1-같은-wifi-네트워크에서-접속)
2. [방법 2: Ngrok을 사용한 임시 공개 URL (외부 네트워크 가능)](#방법-2-ngrok을-사용한-임시-공개-url)
3. [방법 3: Vercel에 배포 (프로덕션 환경)](#방법-3-vercel에-배포)
4. [문제 해결](#문제-해결)

---

## 방법 1: 같은 WiFi 네트워크에서 접속

### ✅ 장점
- 설정이 간단함
- 무료
- 빠른 속도

### ❌ 단점
- PC와 모바일이 같은 WiFi에 연결되어 있어야 함
- 외부에서는 접속 불가

### 📋 단계별 가이드

#### 1단계: Next.js 개발 서버 설정 변경

**package.json** 파일 수정:

```json
{
  "scripts": {
    "dev": "next dev -H 0.0.0.0",
    "dev:mobile": "next dev -H 0.0.0.0 -p 3001",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  }
}
```

#### 2단계: PC의 로컬 IP 주소 확인

**Windows:**
```bash
# PowerShell 또는 CMD에서 실행
ipconfig
```

결과에서 다음을 찾으세요:
```
무선 LAN 어댑터 Wi-Fi:
   IPv4 주소 . . . . . . . . . : 192.168.0.XXX
```

**예시:** `192.168.0.105`

#### 3단계: 방화벽 설정

**Windows 방화벽에서 포트 허용:**

1. `Windows 검색` → "고급 보안이 포함된 Windows Defender 방화벽" 열기
2. 왼쪽 메뉴에서 `인바운드 규칙` 클릭
3. 오른쪽 `새 규칙...` 클릭
4. 다음 설정으로 규칙 생성:
   - 규칙 종류: `포트`
   - 프로토콜: `TCP`
   - 특정 로컬 포트: `3001`
   - 작업: `연결 허용`
   - 프로필: 모두 선택
   - 이름: `Next.js Dev Server`

**또는 PowerShell로 빠르게 추가:**
```powershell
New-NetFirewallRule -DisplayName "Next.js Dev Server" -Direction Inbound -Protocol TCP -LocalPort 3001 -Action Allow
```

#### 4단계: 개발 서버 재시작

기존 서버를 중지하고 다시 시작:

```bash
# Ctrl+C로 기존 서버 중지 후
npm run dev
```

또는

```bash
npm run dev:mobile
```

#### 5단계: 모바일에서 접속

모바일 브라우저에서 다음 주소로 접속:

```
http://192.168.0.XXX:3001
```

(XXX는 2단계에서 확인한 IP 주소)

#### 6단계: 브라우저 캐시 및 쿠키 주의사항

- 모바일에서도 로그인 필요: `admin` / `admin123`
- 세션 쿠키는 각 디바이스별로 독립적
- Redis에 세션이 저장되므로 PC와 모바일에서 동시 로그인 가능

---

## 방법 2: Ngrok을 사용한 임시 공개 URL

### ✅ 장점
- 어디서든 접속 가능 (WiFi 필요 없음)
- HTTPS 자동 제공
- 외부 테스터와 공유 가능

### ❌ 단점
- 무료 버전은 세션 시간 제한 있음
- URL이 매번 바뀜 (유료 버전은 고정 가능)
- 약간 느릴 수 있음

### 📋 단계별 가이드

#### 1단계: Ngrok 설치

**방법 A - Chocolatey 사용 (Windows):**
```bash
choco install ngrok
```

**방법 B - 직접 다운로드:**
1. https://ngrok.com/download 방문
2. Windows 버전 다운로드
3. 압축 해제 후 PATH에 추가

#### 2단계: Ngrok 계정 생성 (무료)

1. https://dashboard.ngrok.com/signup 가입
2. 대시보드에서 Authtoken 복사
3. 터미널에서 토큰 설정:

```bash
ngrok config add-authtoken YOUR_AUTHTOKEN
```

#### 3단계: 개발 서버 실행

```bash
npm run dev
```

#### 4단계: 새 터미널에서 Ngrok 실행

```bash
ngrok http 3001
```

**출력 예시:**
```
Session Status                online
Account                       your-email@example.com
Version                       3.x.x
Region                        Asia Pacific (ap)
Web Interface                 http://127.0.0.1:4040
Forwarding                    https://abc123.ngrok-free.app -> http://localhost:3001

Connections                   ttl     opn     rt1     rt5     p50     p90
                              0       0       0.00    0.00    0.00    0.00
```

#### 5단계: 모바일에서 접속

위 출력에서 `Forwarding` URL을 사용:

```
https://abc123.ngrok-free.app
```

**주의:**
- Ngrok 무료 버전은 세션마다 URL이 바뀝니다
- "Visit Site" 경고 화면이 나오면 클릭해서 진행하세요

#### 6단계: Ngrok 대시보드 모니터링

브라우저에서 http://127.0.0.1:4040 접속하면:
- 실시간 요청 모니터링
- 요청/응답 상세 정보 확인 가능

---

## 방법 3: Vercel에 배포

### ✅ 장점
- 프로덕션 환경
- 빠른 글로벌 CDN
- 자동 HTTPS
- 무료 (취미 프로젝트)
- 커스텀 도메인 가능

### ❌ 단점
- Redis와 PostgreSQL 별도 설정 필요
- 환경 변수 설정 필요

### 📋 단계별 가이드

#### 1단계: Vercel CLI 설치

```bash
npm install -g vercel
```

#### 2단계: Vercel 로그인

```bash
vercel login
```

#### 3단계: Redis 클라우드 준비

**옵션 A - Upstash Redis (무료):**
1. https://upstash.com/ 가입
2. Redis 데이터베이스 생성
3. Connection String 복사

**옵션 B - Redis Cloud:**
1. https://redis.com/try-free/ 가입
2. 무료 30MB 데이터베이스 생성
3. Connection String 복사

#### 4단계: 환경 변수 설정

프로젝트 루트에 `.env.production` 파일 생성:

```env
# Redis Configuration (Upstash or Redis Cloud)
REDIS_HOST=your-redis-host.upstash.io
REDIS_PORT=6379
REDIS_USERNAME=default
REDIS_PASSWORD=your-redis-password
REDIS_DB=0

# PostgreSQL (미래 사용을 위해 - 현재는 사용 안 함)
DATABASE_URL=postgresql://...
```

#### 5단계: Vercel 프로젝트 설정

프로젝트 루트에 `vercel.json` 생성:

```json
{
  "buildCommand": "npm run build",
  "devCommand": "npm run dev",
  "installCommand": "npm install",
  "framework": "nextjs",
  "env": {
    "REDIS_HOST": "@redis_host",
    "REDIS_PORT": "@redis_port",
    "REDIS_USERNAME": "@redis_username",
    "REDIS_PASSWORD": "@redis_password",
    "REDIS_DB": "@redis_db"
  }
}
```

#### 6단계: 배포

```bash
# 프로덕션 배포
vercel --prod

# 또는 간단하게
vercel
```

#### 7단계: 환경 변수 추가

Vercel 대시보드에서:
1. 프로젝트 선택
2. Settings → Environment Variables
3. 각 환경 변수 추가:
   - `REDIS_HOST`
   - `REDIS_PORT`
   - `REDIS_USERNAME`
   - `REDIS_PASSWORD`
   - `REDIS_DB`

#### 8단계: 재배포

```bash
vercel --prod
```

배포 완료 후 URL 확인:
```
https://your-project.vercel.app
```

#### 9단계: 커스텀 도메인 (선택사항)

Vercel 대시보드:
1. Settings → Domains
2. 도메인 추가
3. DNS 설정 (CNAME 레코드)

---

## 문제 해결

### 문제 1: "This site can't be reached" (방법 1)

**원인:**
- 방화벽이 포트를 차단
- PC와 모바일이 다른 네트워크
- IP 주소가 잘못됨

**해결:**
1. 방화벽 규칙 다시 확인
2. PC와 모바일이 같은 WiFi에 연결되어 있는지 확인
3. IP 주소를 다시 확인 (`ipconfig`)
4. 개발 서버가 `0.0.0.0`에서 실행 중인지 확인

### 문제 2: "ERR_CONNECTION_REFUSED"

**해결:**
```bash
# 포트가 사용 중인지 확인
netstat -ano | findstr :3001

# Next.js 서버가 실행 중인지 확인
npm run dev
```

### 문제 3: Redis 연결 오류 (Vercel 배포)

**해결:**
1. 환경 변수가 올바른지 확인
2. Redis 클라우드가 외부 접속을 허용하는지 확인
3. Redis 연결 문자열 형식 확인

### 문제 4: 로그인이 안 됨 (모바일)

**해결:**
1. 브라우저 쿠키가 허용되어 있는지 확인
2. 시크릿 모드에서 테스트
3. 브라우저 캐시 및 쿠키 삭제
4. Redis가 정상 작동하는지 확인

### 문제 5: Ngrok 세션이 자주 끊김

**해결:**
- 무료 버전 제한 (2시간)
- 유료 플랜 고려 ($8/월부터)
- 또는 방법 1이나 3 사용

---

## 📊 방법 비교

| 특징 | 방법 1 (WiFi) | 방법 2 (Ngrok) | 방법 3 (Vercel) |
|------|--------------|----------------|-----------------|
| 설정 난이도 | ⭐ 쉬움 | ⭐⭐ 보통 | ⭐⭐⭐ 어려움 |
| 속도 | 🚀 매우 빠름 | 🚗 보통 | 🚀 빠름 |
| 외부 접속 | ❌ 불가 | ✅ 가능 | ✅ 가능 |
| 비용 | 무료 | 무료 (제한) | 무료 |
| 안정성 | ✅ 높음 | ⚠️ 보통 | ✅ 높음 |
| 추천 용도 | 개발/테스트 | 외부 공유 | 프로덕션 |

---

## 🎯 추천 시나리오

1. **빠른 테스트만 필요:** 방법 1 사용
2. **외부 친구/고객에게 공유:** 방법 2 사용
3. **실제 서비스 운영:** 방법 3 사용

---

## 💡 추가 팁

### 모바일 반응형 확인
데스크톱 Chrome에서 모바일 시뮬레이션:
1. F12 (개발자 도구)
2. Ctrl+Shift+M (모바일 모드)
3. 디바이스 선택 (iPhone, Galaxy 등)

### QR 코드로 빠른 접속
1. https://www.qr-code-generator.com/ 방문
2. URL 입력 (예: `http://192.168.0.105:3001`)
3. QR 코드 생성
4. 모바일로 스캔

### Redis 데이터 백업
```bash
# Redis 데이터 덤프
redis-cli SAVE

# 또는
redis-cli BGSAVE
```

---

## 🔒 보안 고려사항

### 방법 1 (WiFi 접속)
- 신뢰할 수 있는 WiFi만 사용
- 공용 WiFi는 피하기

### 방법 2 (Ngrok)
- URL을 공개적으로 공유하지 않기
- 필요할 때만 실행하고 사용 후 종료
- Basic Auth 추가 고려

### 방법 3 (Vercel)
- 환경 변수에 민감한 정보 저장 금지
- Redis 비밀번호 복잡하게 설정
- HTTPS 강제 사용

---

## 📞 도움이 필요하신가요?

문제가 계속되면 다음 정보와 함께 문의하세요:
1. 사용한 방법 (1, 2, 3)
2. 에러 메시지 스크린샷
3. 브라우저 콘솔 로그 (F12)
4. 서버 터미널 로그

---

**작성일:** 2025-10-27
**버전:** 1.0
**프로젝트:** 방과후 교육 관리 시스템
