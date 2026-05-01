#!/bin/bash

cd "$(dirname "$0")"

echo "========================================"
echo "  GBA 音乐播放器 - macOS 打包脚本"
echo "========================================"
echo ""

cd music-player

if [ ! -d "node_modules" ]; then
    echo "正在安装依赖..."
    npm install --prefer-offline
    if [ $? -ne 0 ]; then
        echo "npm 缓存有问题，正在修复..."
        npm cache clean --force
        npm install
        if [ $? -ne 0 ]; then
            echo "依赖安装失败！请尝试在终端运行: sudo chown -R $(whoami) ~/.npm"
            exit 1
        fi
    fi
    echo "依赖安装完成！"
    echo ""
fi

echo "正在打包 macOS 版本..."
echo "输出目录: music-player/dist/"
echo ""

npm run build:mac

if [ $? -eq 0 ]; then
    echo ""
    echo "========================================"
    echo "  打包完成！"
    echo "  DMG 安装包位于: music-player/dist/"
    echo "========================================"
    open dist/
else
    echo ""
    echo "打包失败！请检查错误信息。"
    exit 1
fi
