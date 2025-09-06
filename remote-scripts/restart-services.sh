#!/bin/bash

echo "=== 重启 Walrus NFT 服务 ==="
echo "时间: $(date)"

# 进入项目目录
cd /opt/walrus-nft-analysis

# 检查 PM2 状态
echo "当前服务状态:"
pm2 status

# 重启 PM2 服务
echo "正在重启服务..."
pm2 restart all

# 等待服务启动
sleep 5

# 查看重启后状态
echo "重启后服务状态:"
pm2 status

# 检查服务健康状态
echo "检查服务健康状态..."
pm2 logs --lines 10

echo "服务重启完成"
