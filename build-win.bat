@echo off

cd /d "%~dp0"

echo ========================================
echo   GBA 音乐播放器 - Windows 打包脚本
echo ========================================
echo.

cd music-player

if not exist "node_modules" (
    echo 正在安装依赖...
    call npm install --prefer-offline
    if errorlevel 1 (
        echo npm 缓存有问题，正在修复...
        call npm cache clean --force
        call npm install
        if errorlevel 1 (
            echo 依赖安装失败！
            pause
            exit /b 1
        )
    )
    echo 依赖安装完成！
    echo.
)

echo 正在打包 Windows 版本...
echo 输出目录: music-player\dist\
echo.

call npm run build:win

if errorlevel 1 (
    echo.
    echo 打包失败！请检查错误信息。
    pause
    exit /b 1
)

echo.
echo ========================================
echo   打包完成！
echo   NSIS 安装包位于: music-player\dist\
echo ========================================
explorer dist\

pause
