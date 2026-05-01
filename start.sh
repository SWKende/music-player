#!/bin/bash

echo "========================================"
echo "  GBA 音乐播放器 - macOS/Linux 启动脚本"
echo "========================================"
echo ""

cd music-player

if [ ! -d "node_modules" ]; then
    echo "正在安装依赖..."
    npm install
    if [ $? -ne 0 ]; then
        echo "依赖安装失败！"
        exit 1
    fi
    echo "依赖安装完成！"
    echo ""
fi

echo "正在启动 GBA 音乐播放器..."
echo "服务器地址: http://localhost:18080"
echo ""

npm start