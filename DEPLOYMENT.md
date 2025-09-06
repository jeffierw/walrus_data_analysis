# Walrus NFT 数据分析项目部署文档

## 概述

本文档介绍如何在服务器上部署和运行 Walrus NFT 数据分析项目，包括数据库设置、应用部署和远程脚本执行。

## 目录

- [服务器要求](#服务器要求)
- [环境准备](#环境准备)
- [数据库部署](#数据库部署)
- [应用部署](#应用部署)
- [远程脚本执行](#远程脚本执行)
- [监控和维护](#监控和维护)
- [故障排除](#故障排除)

## 服务器要求

### 最低配置

- **CPU**: 2 核心
- **内存**: 4GB RAM
- **存储**: 20GB SSD
- **网络**: 稳定的互联网连接

### 推荐配置

- **CPU**: 4 核心
- **内存**: 8GB RAM
- **存储**: 50GB SSD
- **网络**: 100Mbps+ 带宽

### 操作系统

- Ubuntu 20.04+ / CentOS 8+ / Debian 11+
- 支持 Docker 的系统

## 环境准备

### 1. 更新系统包

```bash
# Ubuntu/Debian
sudo apt update && sudo apt upgrade -y

# CentOS/RHEL
sudo yum update -y
```

### 2. 安装必要工具

```bash
# Ubuntu/Debian
sudo apt install -y curl wget git vim htop

# CentOS/RHEL
sudo yum install -y curl wget git vim htop
```

### 3. 安装 Node.js 18+

```bash
# 使用 NodeSource 仓库
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# 验证安装
node --version
npm --version
```

### 4. 安装 PostgreSQL

```bash
# Ubuntu/Debian
sudo apt install -y postgresql postgresql-contrib

# CentOS/RHEL
sudo yum install -y postgresql-server postgresql-contrib
sudo postgresql-setup initdb
sudo systemctl enable postgresql
sudo systemctl start postgresql
```

### 5. 安装 PM2 (进程管理器)

```bash
sudo npm install -g pm2
```

## 数据库部署

### 1. 配置 PostgreSQL

```bash
# 切换到 postgres 用户
sudo -u postgres psql

# 创建数据库和用户
CREATE DATABASE walrus_nft_db;
CREATE USER walrus_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE walrus_nft_db TO walrus_user;
\q
```

### 2. 配置 PostgreSQL 远程访问

```bash
# 编辑配置文件
sudo vim /etc/postgresql/*/main/postgresql.conf

# 取消注释并修改
listen_addresses = '*'

# 编辑访问控制
sudo vim /etc/postgresql/*/main/pg_hba.conf

# 添加以下行
host    walrus_nft_db    walrus_user    0.0.0.0/0    md5

# 重启 PostgreSQL
sudo systemctl restart postgresql
```

### 3. 创建数据库表结构

```bash
# 连接到数据库
psql -h localhost -U walrus_user -d walrus_nft_db

# 执行 SQL 脚本
\i database/schema.sql
\q
```

## 应用部署

### 1. 克隆项目

```bash
# 创建应用目录
sudo mkdir -p /opt/walrus-nft-analysis
sudo chown $USER:$USER /opt/walrus-nft-analysis
cd /opt/walrus-nft-analysis

# 克隆项目
git clone <your-repo-url> .
```

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境变量

```bash
# 复制环境变量模板
cp env.example .env.local

# 编辑环境变量
vim .env.local
```

`.env.local` 配置示例：

```bash
# Blockberry API Key
NEXT_API_KEY=your_blockberry_api_key_here

# PostgreSQL Database URL
DATABASE_URL=postgresql://walrus_user:your_secure_password@localhost:5432/walrus_nft_db

# 轮询间隔（分钟）
POLLING_INTERVAL_MINUTES=5

# StakedWal NFT 类型
STAKED_WAL_TYPE=0xfdc88f7d7cf30afab2f82e8380d11ee8f70efb90e863d1de8616fae1bb09ea77::staked_wal::StakedWal
```

### 4. 构建应用

```bash
npm run build
```

### 5. 使用 PM2 部署

创建 PM2 配置文件：

```bash
vim ecosystem.config.js
```

```javascript
module.exports = {
  apps: [
    {
      name: "walrus-nft-web",
      script: "npm",
      args: "start",
      cwd: "/opt/walrus-nft-analysis",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
      },
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: "1G",
      error_file: "./logs/web-error.log",
      out_file: "./logs/web-out.log",
      log_file: "./logs/web-combined.log",
      time: true,
    },
    {
      name: "walrus-nft-polling",
      script: "dist/scripts/scripts/nft-polling.js",
      cwd: "/opt/walrus-nft-analysis",
      env: {
        NODE_ENV: "production",
      },
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: "512M",
      error_file: "./logs/polling-error.log",
      out_file: "./logs/polling-out.log",
      log_file: "./logs/polling-combined.log",
      time: true,
    },
  ],
};
```

### 6. 创建日志目录

```bash
mkdir -p logs
```

### 7. 启动应用

```bash
# 启动所有服务
pm2 start ecosystem.config.js

# 查看状态
pm2 status

# 查看日志
pm2 logs

# 保存 PM2 配置
pm2 save

# 设置开机自启
pm2 startup
```

## 远程脚本执行

### 1. 使用 SSH 远程执行

```bash
# 连接到服务器
ssh user@your-server-ip

# 进入项目目录
cd /opt/walrus-nft-analysis

# 执行轮询脚本
node dist/scripts/scripts/nft-polling.js

# 或者使用 PM2 管理
pm2 restart walrus-nft-polling
```

### 2. 创建远程执行脚本

创建 `remote-scripts/` 目录：

```bash
mkdir -p remote-scripts
```

#### 数据库统计脚本

```bash
vim remote-scripts/db-stats.sh
```

```bash
#!/bin/bash

# 数据库统计脚本
echo "=== Walrus NFT 数据库统计 ==="
echo "时间: $(date)"
echo ""

# 连接到数据库并执行统计查询
psql -h localhost -U walrus_user -d walrus_nft_db -c "
SELECT
    '总NFT数量' as metric,
    COUNT(*) as value
FROM staked_wal_nfts
UNION ALL
SELECT
    '总WAL数量' as metric,
    SUM(wal_amount) as value
FROM staked_wal_nfts
UNION ALL
SELECT
    '唯一地址数' as metric,
    COUNT(DISTINCT owner) as value
FROM staked_wal_nfts
UNION ALL
SELECT
    '平均WAL/地址' as metric,
    ROUND(SUM(wal_amount)::numeric / COUNT(DISTINCT owner), 2) as value
FROM staked_wal_nfts;
"

echo ""
echo "=== 前10大持有者 ==="
psql -h localhost -U walrus_user -d walrus_nft_db -c "
SELECT
    owner,
    COUNT(*) as nft_count,
    SUM(wal_amount) as total_wal
FROM staked_wal_nfts
GROUP BY owner
ORDER BY total_wal DESC
LIMIT 10;
"
```

#### 重启服务脚本

```bash
vim remote-scripts/restart-services.sh
```

```bash
#!/bin/bash

echo "=== 重启 Walrus NFT 服务 ==="
echo "时间: $(date)"

# 进入项目目录
cd /opt/walrus-nft-analysis

# 重启 PM2 服务
pm2 restart all

# 查看状态
pm2 status

echo "服务重启完成"
```

#### 更新代码脚本

```bash
vim remote-scripts/update-code.sh
```

```bash
#!/bin/bash

echo "=== 更新 Walrus NFT 项目代码 ==="
echo "时间: $(date)"

# 进入项目目录
cd /opt/walrus-nft-analysis

# 停止服务
pm2 stop all

# 拉取最新代码
git pull origin main

# 安装依赖
npm install

# 重新构建
npm run build

# 重启服务
pm2 start all

echo "代码更新完成"
```

### 3. 设置脚本权限

```bash
chmod +x remote-scripts/*.sh
```

### 4. 使用 cron 定时任务

```bash
# 编辑 crontab
crontab -e

# 添加定时任务
# 每小时执行数据库统计
0 * * * * /opt/walrus-nft-analysis/remote-scripts/db-stats.sh >> /opt/walrus-nft-analysis/logs/cron-stats.log 2>&1

# 每天凌晨2点重启服务
0 2 * * * /opt/walrus-nft-analysis/remote-scripts/restart-services.sh >> /opt/walrus-nft-analysis/logs/cron-restart.log 2>&1
```

## 监控和维护

### 1. 系统监控

```bash
# 安装监控工具
sudo apt install -y htop iotop nethogs

# 查看系统资源使用
htop

# 查看磁盘使用
df -h

# 查看内存使用
free -h
```

### 2. 应用监控

```bash
# PM2 监控
pm2 monit

# 查看应用状态
pm2 status

# 查看日志
pm2 logs --lines 100

# 重启特定应用
pm2 restart walrus-nft-polling
```

### 3. 数据库监控

```bash
# 查看数据库连接
sudo -u postgres psql -c "SELECT * FROM pg_stat_activity;"

# 查看数据库大小
sudo -u postgres psql -c "SELECT pg_size_pretty(pg_database_size('walrus_nft_db'));"

# 查看表大小
sudo -u postgres psql -d walrus_nft_db -c "
SELECT
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
"
```

### 4. 日志管理

```bash
# 设置日志轮转
sudo vim /etc/logrotate.d/walrus-nft

# 添加以下内容
/opt/walrus-nft-analysis/logs/*.log {
    daily
    missingok
    rotate 7
    compress
    delaycompress
    notifempty
    create 644 $USER $USER
    postrotate
        pm2 reloadLogs
    endscript
}
```

## 故障排除

### 1. 常见问题

#### 应用无法启动

```bash
# 检查端口占用
sudo netstat -tlnp | grep :3000

# 检查环境变量
pm2 env 0

# 查看错误日志
pm2 logs walrus-nft-web --err
```

#### 数据库连接失败

```bash
# 检查 PostgreSQL 状态
sudo systemctl status postgresql

# 检查数据库连接
psql -h localhost -U walrus_user -d walrus_nft_db

# 检查防火墙
sudo ufw status
```

#### 轮询脚本停止

```bash
# 检查轮询服务状态
pm2 status walrus-nft-polling

# 查看轮询日志
pm2 logs walrus-nft-polling

# 重启轮询服务
pm2 restart walrus-nft-polling
```

### 2. 性能优化

#### 数据库优化

```sql
-- 创建索引
CREATE INDEX IF NOT EXISTS idx_staked_wal_nfts_owner ON staked_wal_nfts(owner);
CREATE INDEX IF NOT EXISTS idx_staked_wal_nfts_created_at ON staked_wal_nfts(created_at);

-- 分析表统计信息
ANALYZE staked_wal_nfts;
```

#### 应用优化

```bash
# 增加 Node.js 内存限制
export NODE_OPTIONS="--max-old-space-size=2048"

# 使用 PM2 集群模式
pm2 start ecosystem.config.js --instances max
```

### 3. 备份策略

#### 数据库备份

```bash
# 创建备份脚本
vim remote-scripts/backup-db.sh
```

```bash
#!/bin/bash

BACKUP_DIR="/opt/walrus-nft-analysis/backups"
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="walrus_nft_db_$DATE.sql"

mkdir -p $BACKUP_DIR

# 创建数据库备份
pg_dump -h localhost -U walrus_user -d walrus_nft_db > $BACKUP_DIR/$BACKUP_FILE

# 压缩备份文件
gzip $BACKUP_DIR/$BACKUP_FILE

# 删除7天前的备份
find $BACKUP_DIR -name "*.sql.gz" -mtime +7 -delete

echo "数据库备份完成: $BACKUP_FILE.gz"
```

#### 应用备份

```bash
# 创建应用备份脚本
vim remote-scripts/backup-app.sh
```

```bash
#!/bin/bash

BACKUP_DIR="/opt/backups/walrus-nft"
DATE=$(date +%Y%m%d_%H%M%S)
APP_DIR="/opt/walrus-nft-analysis"

mkdir -p $BACKUP_DIR

# 创建应用备份（排除 node_modules 和 logs）
tar -czf $BACKUP_DIR/walrus-nft-app_$DATE.tar.gz \
    --exclude='node_modules' \
    --exclude='logs' \
    --exclude='.next' \
    --exclude='dist' \
    -C $APP_DIR .

echo "应用备份完成: walrus-nft-app_$DATE.tar.gz"
```

## 安全建议

### 1. 防火墙配置

```bash
# 启用防火墙
sudo ufw enable

# 允许 SSH
sudo ufw allow ssh

# 允许 HTTP/HTTPS
sudo ufw allow 80
sudo ufw allow 443

# 允许应用端口（如果需要外部访问）
sudo ufw allow 3000
```

### 2. 数据库安全

```bash
# 修改默认 postgres 用户密码
sudo -u postgres psql -c "ALTER USER postgres PASSWORD 'strong_password';"

# 限制数据库访问
sudo vim /etc/postgresql/*/main/pg_hba.conf
```

### 3. 应用安全

```bash
# 使用非 root 用户运行应用
sudo useradd -m -s /bin/bash walrus-app
sudo chown -R walrus-app:walrus-app /opt/walrus-nft-analysis
```

## 总结

通过以上部署文档，您可以：

1. ✅ 在服务器上完整部署 Walrus NFT 数据分析项目
2. ✅ 使用 PM2 管理应用进程
3. ✅ 远程执行各种维护脚本
4. ✅ 监控系统状态和性能
5. ✅ 实施备份和安全策略

项目部署后，您可以通过以下方式访问：

- **Web 应用**: `http://your-server-ip:3000`
- **数据仪表板**: `http://your-server-ip:3000/dashboard`
- **API 接口**: `http://your-server-ip:3000/api/wal-stats`

如有问题，请参考故障排除部分或查看相关日志文件。
