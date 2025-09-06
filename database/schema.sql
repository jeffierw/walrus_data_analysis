-- 创建StakedWal NFT数据表
CREATE TABLE IF NOT EXISTS staked_wal_nfts (
    object_id VARCHAR(66) PRIMARY KEY,  -- Sui对象ID，通常以0x开头
    owner VARCHAR(66) NOT NULL,         -- 拥有者地址
    name VARCHAR(255) NOT NULL,         -- NFT名称
    wal_amount BIGINT NOT NULL,         -- WAL数量（已去掉9位数）
    node_id VARCHAR(66) NOT NULL,       -- 节点ID
    principal VARCHAR(20) NOT NULL,     -- 原始principal值
    activation_epoch INTEGER NOT NULL,   -- 激活epoch
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 创建索引以提高查询性能
CREATE INDEX IF NOT EXISTS idx_staked_wal_owner ON staked_wal_nfts(owner);
CREATE INDEX IF NOT EXISTS idx_staked_wal_amount ON staked_wal_nfts(wal_amount);
CREATE INDEX IF NOT EXISTS idx_staked_wal_node ON staked_wal_nfts(node_id);
CREATE INDEX IF NOT EXISTS idx_staked_wal_created ON staked_wal_nfts(created_at);

-- 创建更新时间的触发器
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_staked_wal_nfts_updated_at 
    BEFORE UPDATE ON staked_wal_nfts 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- 创建视图：按拥有者统计WAL分布
CREATE OR REPLACE VIEW wal_distribution_by_owner AS
SELECT 
    owner,
    COUNT(*) as nft_count,
    SUM(wal_amount) as total_wal_amount,
    AVG(wal_amount) as avg_wal_amount,
    MIN(wal_amount) as min_wal_amount,
    MAX(wal_amount) as max_wal_amount
FROM staked_wal_nfts 
GROUP BY owner
ORDER BY total_wal_amount DESC;

-- 创建视图：按节点统计WAL分布
CREATE OR REPLACE VIEW wal_distribution_by_node AS
SELECT 
    node_id,
    COUNT(*) as nft_count,
    SUM(wal_amount) as total_wal_amount,
    AVG(wal_amount) as avg_wal_amount,
    COUNT(DISTINCT owner) as unique_owners
FROM staked_wal_nfts 
GROUP BY node_id
ORDER BY total_wal_amount DESC;
