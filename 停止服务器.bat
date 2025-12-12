@echo off
echo 正在查找占用3000端口的进程...
netstat -ano | findstr :3000 >nul
if %errorlevel% neq 0 (
    echo 未找到运行在3000端口的服务
    pause
    exit /b
)

for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3000 ^| findstr LISTENING') do (
    echo 正在关闭进程 PID: %%a
    taskkill /F /PID %%a >nul 2>&1
    if %errorlevel% equ 0 (
        echo 服务器已成功停止
    ) else (
        echo 停止失败，可能需要管理员权限
    )
)
pause

