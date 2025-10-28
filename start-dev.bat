@echo off
echo ========================================
echo   개발 서버 시작 중...
echo ========================================
echo.

cd /d "%~dp0"

echo [1/3] 개발 서버 시작...
start "Next.js Dev Server" cmd /k "npm run dev"

echo [2/3] 서버 준비 대기 중 (5초)...
timeout /t 5 /nobreak > nul

echo [3/3] 브라우저 열기...
start http://localhost:3000

echo.
echo ========================================
echo   완료! 브라우저가 열렸습니다.
echo   서버는 별도 창에서 실행 중입니다.
echo ========================================
echo.
pause
