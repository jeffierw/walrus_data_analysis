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

echo ""
echo "=== 最近24小时新增数据 ==="
psql -h localhost -U walrus_user -d walrus_nft_db -c "
SELECT 
    COUNT(*) as new_nfts,
    SUM(wal_amount) as new_wal
FROM staked_wal_nfts 
WHERE created_at >= NOW() - INTERVAL '24 hours';
"
