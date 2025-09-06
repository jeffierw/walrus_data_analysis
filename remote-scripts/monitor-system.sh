#!/bin/bash

echo "=== 系统监控报告 ==="
echo "时间: $(date)"
echo ""

# 系统资源使用情况
echo "=== 系统资源使用 ==="
echo "CPU 使用率:"
top -bn1 | grep "Cpu(s)" | awk '{print $2}' | cut -d'%' -f1

echo ""
echo "内存使用情况:"
free -h

echo ""
echo "磁盘使用情况:"
df -h

echo ""
echo "=== 应用状态 ==="
# PM2 服务状态
echo "PM2 服务状态:"
pm2 status

echo ""
echo "=== 数据库状态 ==="
# 数据库连接数
echo "数据库连接数:"
sudo -u postgres psql -c "SELECT count(*) as connections FROM pg_stat_activity WHERE datname='walrus_nft_db';"

# 数据库大小
echo "数据库大小:"
sudo -u postgres psql -c "SELECT pg_size_pretty(pg_database_size('walrus_nft_db'));"

echo ""
echo "=== 网络连接 ==="
# 检查应用端口
echo "应用端口状态:"
netstat -tlnp | grep :3000

echo ""
echo "=== 日志文件大小 ==="
echo "日志文件大小:"
du -h /opt/walrus-nft-analysis/logs/*.log 2>/dev/null || echo "无日志文件"

echo ""
echo "监控报告完成"
