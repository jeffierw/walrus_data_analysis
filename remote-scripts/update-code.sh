#!/bin/bash

echo "=== 更新 Walrus NFT 项目代码 ==="
echo "时间: $(date)"

# 进入项目目录
cd /opt/walrus-nft-analysis

# 检查当前状态
echo "当前 Git 状态:"
git status

# 停止服务
echo "停止服务..."
pm2 stop all

# 拉取最新代码
echo "拉取最新代码..."
git pull origin main

# 检查是否有更新
if [ $? -eq 0 ]; then
    echo "代码更新成功"
else
    echo "代码更新失败，回滚服务"
    pm2 start all
    exit 1
fi

# 安装依赖
echo "安装依赖..."
npm install

# 重新构建
echo "重新构建项目..."
npm run build

# 检查构建是否成功
if [ $? -eq 0 ]; then
    echo "构建成功"
else
    echo "构建失败，回滚服务"
    pm2 start all
    exit 1
fi

# 重启服务
echo "重启服务..."
pm2 start all

# 等待服务启动
sleep 10

# 检查服务状态
echo "服务状态:"
pm2 status

echo "代码更新完成"
