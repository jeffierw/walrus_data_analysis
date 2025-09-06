#!/bin/bash

echo "=== 手动执行 NFT 轮询 ==="
echo "时间: $(date)"

# 进入项目目录
cd /opt/walrus-nft-analysis

# 检查环境变量
if [ ! -f ".env.local" ]; then
    echo "错误: 未找到 .env.local 文件"
    exit 1
fi

# 检查数据库连接
echo "检查数据库连接..."
psql -h localhost -U walrus_user -d walrus_nft_db -c "SELECT 1;" > /dev/null 2>&1
if [ $? -eq 0 ]; then
    echo "数据库连接正常"
else
    echo "错误: 数据库连接失败"
    exit 1
fi

# 执行轮询脚本
echo "开始执行轮询脚本..."
node dist/scripts/scripts/nft-polling.js

# 检查执行结果
if [ $? -eq 0 ]; then
    echo "轮询脚本执行成功"
else
    echo "轮询脚本执行失败"
    exit 1
fi

echo "手动轮询完成"
