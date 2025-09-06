#!/bin/bash

# Walrus NFT 数据分析项目快速部署脚本
# 使用方法: ./deploy.sh

set -e  # 遇到错误立即退出

echo "=== Walrus NFT 数据分析项目部署脚本 ==="
echo "时间: $(date)"
echo ""

# 检查是否为 root 用户
if [ "$EUID" -eq 0 ]; then
    echo "请不要使用 root 用户运行此脚本"
    exit 1
fi

# 检查操作系统
if [ -f /etc/os-release ]; then
    . /etc/os-release
    OS=$NAME
    VER=$VERSION_ID
else
    echo "无法检测操作系统"
    exit 1
fi

echo "检测到操作系统: $OS $VER"

# 更新系统包
echo "更新系统包..."
if [[ "$OS" == *"Ubuntu"* ]] || [[ "$OS" == *"Debian"* ]]; then
    sudo apt update && sudo apt upgrade -y
    sudo apt install -y curl wget git vim htop postgresql postgresql-contrib
elif [[ "$OS" == *"CentOS"* ]] || [[ "$OS" == *"Red Hat"* ]]; then
    sudo yum update -y
    sudo yum install -y curl wget git vim htop postgresql-server postgresql-contrib
    sudo postgresql-setup initdb
    sudo systemctl enable postgresql
    sudo systemctl start postgresql
else
    echo "不支持的操作系统: $OS"
    exit 1
fi

# 安装 Node.js
echo "安装 Node.js..."
if ! command -v node &> /dev/null; then
    curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
    sudo apt-get install -y nodejs
else
    echo "Node.js 已安装: $(node --version)"
fi

# 安装 PM2
echo "安装 PM2..."
if ! command -v pm2 &> /dev/null; then
    sudo npm install -g pm2
else
    echo "PM2 已安装: $(pm2 --version)"
fi

# 配置 PostgreSQL
echo "配置 PostgreSQL..."
sudo -u postgres psql -c "CREATE DATABASE walrus_nft_db;" 2>/dev/null || echo "数据库已存在"
sudo -u postgres psql -c "CREATE USER walrus_user WITH PASSWORD 'walrus123456';" 2>/dev/null || echo "用户已存在"
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE walrus_nft_db TO walrus_user;" 2>/dev/null || echo "权限已设置"

# 配置 PostgreSQL 远程访问
echo "配置 PostgreSQL 远程访问..."
sudo sed -i "s/#listen_addresses = 'localhost'/listen_addresses = '*'/" /etc/postgresql/*/main/postgresql.conf 2>/dev/null || true
sudo sed -i "s/listen_addresses = 'localhost'/listen_addresses = '*'/" /etc/postgresql/*/main/postgresql.conf 2>/dev/null || true

# 添加访问控制
echo "host    walrus_nft_db    walrus_user    0.0.0.0/0    md5" | sudo tee -a /etc/postgresql/*/main/pg_hba.conf 2>/dev/null || true

# 重启 PostgreSQL
sudo systemctl restart postgresql

# 创建项目目录
echo "创建项目目录..."
sudo mkdir -p /opt/walrus-nft-analysis
sudo chown $USER:$USER /opt/walrus-nft-analysis

# 进入项目目录
cd /opt/walrus-nft-analysis

# 如果项目目录为空，提示用户克隆项目
if [ ! -f "package.json" ]; then
    echo ""
    echo "项目目录为空，请手动克隆项目："
    echo "cd /opt/walrus-nft-analysis"
    echo "git clone <your-repo-url> ."
    echo ""
    echo "然后运行以下命令完成部署："
    echo "npm install"
    echo "cp env.example .env.local"
    echo "# 编辑 .env.local 文件"
    echo "npm run build"
    echo "mkdir -p logs"
    echo "pm2 start ecosystem.config.js"
    echo ""
    exit 0
fi

# 安装依赖
echo "安装项目依赖..."
npm install

# 创建环境变量文件
if [ ! -f ".env.local" ]; then
    echo "创建环境变量文件..."
    cp env.example .env.local
    echo ""
    echo "请编辑 .env.local 文件，设置正确的配置："
    echo "vim .env.local"
    echo ""
    echo "特别是以下配置："
    echo "- NEXT_API_KEY: 您的 Blockberry API 密钥"
    echo "- DATABASE_URL: 数据库连接字符串"
    echo ""
    read -p "按 Enter 键继续（请确保已配置环境变量）..."
fi

# 构建项目
echo "构建项目..."
npm run build

# 创建数据库表
echo "创建数据库表..."
if [ -f "database/schema.sql" ]; then
    psql -h localhost -U walrus_user -d walrus_nft_db -f database/schema.sql
else
    echo "警告: 未找到 database/schema.sql 文件"
fi

# 创建日志目录
echo "创建日志目录..."
mkdir -p logs

# 设置脚本权限
echo "设置脚本权限..."
chmod +x remote-scripts/*.sh

# 启动服务
echo "启动服务..."
pm2 start ecosystem.config.js

# 保存 PM2 配置
pm2 save

# 设置开机自启
pm2 startup

echo ""
echo "=== 部署完成 ==="
echo "时间: $(date)"
echo ""
echo "服务状态:"
pm2 status
echo ""
echo "访问地址:"
echo "- Web 应用: http://$(curl -s ifconfig.me):3000"
echo "- 数据仪表板: http://$(curl -s ifconfig.me):3000/dashboard"
echo ""
echo "常用命令:"
echo "- 查看服务状态: pm2 status"
echo "- 查看日志: pm2 logs"
echo "- 重启服务: pm2 restart all"
echo "- 停止服务: pm2 stop all"
echo ""
echo "远程脚本:"
echo "- 数据库统计: ./remote-scripts/db-stats.sh"
echo "- 重启服务: ./remote-scripts/restart-services.sh"
echo "- 系统监控: ./remote-scripts/monitor-system.sh"
echo "- 手动轮询: ./remote-scripts/run-polling.sh"
echo ""
echo "部署完成！"
