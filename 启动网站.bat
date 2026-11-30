@echo off
setlocal
cd /d "%~dp0"
title 智护童心 - 本地预览

where node >nul 2>nul
if errorlevel 1 (
  echo [错误] 没有检测到 Node.js。
  echo 请先安装 Node.js 18 或更高版本：https://nodejs.org/
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo 首次运行，正在安装依赖，大约需要 1-3 分钟...
  call npm install
  if errorlevel 1 (
    echo [错误] 依赖安装失败，请检查网络后重试。
    pause
    exit /b 1
  )
)

echo 正在启动本地预览，浏览器会自动打开 http://localhost:5180
echo 关闭这个窗口即停止服务。
echo.
call npm run start
pause
