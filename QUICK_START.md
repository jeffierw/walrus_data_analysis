# Walrus NFT 数据分析项目 - 快速开始指南

## 🚀 一键部署

### 1. 服务器准备

```bash
# 连接到您的服务器
ssh user@your-server-ip

# 下载并运行部署脚本
wget https://raw.githubusercontent.com/your-repo/walrus-nft-analysis/main/deploy.sh
chmod +x deploy.sh
./deploy.sh
```

### 2. 配置环境变量

```bash
# 编辑环境变量文件
vim /opt/walrus-nft-analysis/.env.local
```

设置以下关键配置：

```bash
# Blockberry API Key
NEXT_API_KEY=your_blockberry_api_key_here

# PostgreSQL Database URL
DATABASE_URL=postgresql://walrus_user:walrus123456@localhost:5432/walrus_nft_db

# 轮询间隔（分钟）
POLLING_INTERVAL_MINUTES=5
```

### 3. 启动服务

```bash
cd /opt/walrus-nft-analysis
pm2 start ecosystem.config.js
pm2 save
```

## 📊 访问应用

- **Web 应用**: `http://your-server-ip:3000`
- **数据仪表板**: `http://your-server-ip:3000/dashboard`
- **API 接口**: `http://your-server-ip:3000/api/wal-stats`

## 🔧 常用命令

### 服务管理

```bash
# 查看服务状态
pm2 status

# 查看日志
pm2 logs

# 重启服务
pm2 restart all

# 停止服务
pm2 stop all
```

### 远程脚本

```bash
cd /opt/walrus-nft-analysis

# 数据库统计
./remote-scripts/db-stats.sh

# 重启服务
./remote-scripts/restart-services.sh

# 系统监控
./remote-scripts/monitor-system.sh

# 手动执行轮询
./remote-scripts/run-polling.sh

# 更新代码
./remote-scripts/update-code.sh

# 数据库备份
./remote-scripts/backup-db.sh
```

## 📈 监控和维护

### 系统监控

```bash
# 实时监控
pm2 monit

# 系统资源
htop

# 磁盘使用
df -h
```

### 日志查看

```bash
# 应用日志
pm2 logs --lines 100

# 系统日志
tail -f /opt/walrus-nft-analysis/logs/*.log
```

## 🔄 定时任务

设置定时任务：

```bash
crontab -e
```

添加以下任务：

```bash
# 每小时执行数据库统计
0 * * * * /opt/walrus-nft-analysis/remote-scripts/db-stats.sh >> /opt/walrus-nft-analysis/logs/cron-stats.log 2>&1

# 每天凌晨2点备份数据库
0 2 * * * /opt/walrus-nft-analysis/remote-scripts/backup-db.sh >> /opt/walrus-nft-analysis/logs/cron-backup.log 2>&1

# 每天凌晨3点重启服务
0 3 * * * /opt/walrus-nft-analysis/remote-scripts/restart-services.sh >> /opt/walrus-nft-analysis/logs/cron-restart.log 2>&1
```

## 🛠️ 故障排除

### 常见问题

1. **服务无法启动**

   ```bash
   pm2 logs
   pm2 restart all
   ```

2. **数据库连接失败**

   ```bash
   sudo systemctl status postgresql
   psql -h localhost -U walrus_user -d walrus_nft_db
   ```

3. **端口被占用**
   ```bash
   sudo netstat -tlnp | grep :3000
   sudo lsof -i :3000
   ```

### 性能优化

1. **数据库优化**

   ```sql
   -- 创建索引
   CREATE INDEX IF NOT EXISTS idx_staked_wal_nfts_owner ON staked_wal_nfts(owner);
   CREATE INDEX IF NOT EXISTS idx_staked_wal_nfts_created_at ON staked_wal_nfts(created_at);
   ```

2. **应用优化**
   ```bash
   # 增加内存限制
   export NODE_OPTIONS="--max-old-space-size=2048"
   ```

## 📞 支持

如果遇到问题，请：

1. 查看日志文件
2. 检查系统资源使用情况
3. 验证环境变量配置
4. 参考完整的 [DEPLOYMENT.md](./DEPLOYMENT.md) 文档

## 🎯 下一步

部署完成后，您可以：

1. 访问数据仪表板查看实时数据
2. 设置监控告警
3. 配置自动备份
4. 优化轮询策略
5. 扩展数据分析功能

---

**注意**: 请确保服务器有足够的资源（至少 4GB RAM）来运行应用和数据库。
