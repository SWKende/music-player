@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion

echo ========================================
echo   GBA 音乐播放器 - Windows 启动脚本
echo ========================================
echo.

cd music-player

if not exist "node_modules" (
    echo 正在安装依赖...
    call npm install
    if errorlevel 1 (
        echo 依赖安装失败！
        pause
        exit /b 1
    )
    echo 依赖安装完成！
    echo.
)

echo 正在启动 GBA 音乐播放器...
echo 服务器地址: http://localhost:18080
echo.

call npm start

pause