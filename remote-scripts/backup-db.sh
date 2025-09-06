#!/bin/bash

BACKUP_DIR="/opt/walrus-nft-analysis/backups"
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="walrus_nft_db_$DATE.sql"

echo "=== 数据库备份 ==="
echo "时间: $(date)"
echo "备份文件: $BACKUP_FILE"

# 创建备份目录
mkdir -p $BACKUP_DIR

# 创建数据库备份
echo "正在备份数据库..."
pg_dump -h localhost -U walrus_user -d walrus_nft_db > $BACKUP_DIR/$BACKUP_FILE

# 检查备份是否成功
if [ $? -eq 0 ]; then
    echo "数据库备份成功"
    
    # 压缩备份文件
    echo "压缩备份文件..."
    gzip $BACKUP_DIR/$BACKUP_FILE
    
    # 显示备份文件大小
    BACKUP_SIZE=$(du -h $BACKUP_DIR/$BACKUP_FILE.gz | cut -f1)
    echo "备份文件大小: $BACKUP_SIZE"
    
    # 删除7天前的备份
    echo "清理旧备份文件..."
    find $BACKUP_DIR -name "*.sql.gz" -mtime +7 -delete
    
    echo "数据库备份完成: $BACKUP_FILE.gz"
else
    echo "数据库备份失败"
    exit 1
fi
