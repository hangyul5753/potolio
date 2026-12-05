@echo off
chcp 65001 > nul
cd /d "%~dp0"
where node > nul 2>&1
if errorlevel 1 (
  echo Node.js가 필요합니다. https://nodejs.org 에서 LTS 버전 설치 후 다시 실행하세요.
  start https://nodejs.org
  pause
  exit /b
)
if not exist node_modules (
  echo 처음 실행: 필요한 파일 설치 중, 1~2분 소요
  call npm install
)
node manager\server.mjs
pause
