import { Pool, PoolClient } from "pg";
import { WalNFTData } from "../types/nft";

export class DatabaseService {
  private pool: Pool;

  constructor(connectionString?: string) {
    this.pool = new Pool({
      connectionString:
        connectionString ||
        process.env.DATABASE_URL ||
        "postgresql://localhost:5432/walrus_nft_db",
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    });
  }

  /**
   * 检查数据库连接
   */
  async testConnection(): Promise<boolean> {
    try {
      const client = await this.pool.connect();
      await client.query("SELECT 1");
      client.release();
      console.log("数据库连接成功");
      return true;
    } catch (error) {
      console.error("数据库连接失败:", error);
      return false;
    }
  }

  /**
   * 检查NFT是否已存在
   */
  async nftExists(objectId: string): Promise<boolean> {
    const client = await this.pool.connect();
    try {
      const result = await client.query(
        "SELECT 1 FROM staked_wal_nfts WHERE object_id = $1",
        [objectId]
      );
      return result.rows.length > 0;
    } finally {
      client.release();
    }
  }

  /**
   * 插入新的NFT数据
   */
  async insertNFT(nftData: WalNFTData): Promise<boolean> {
    const client = await this.pool.connect();
    try {
      // 检查是否已存在
      const exists = await this.nftExists(nftData.objectId);
      if (exists) {
        console.log(`NFT ${nftData.objectId} 已存在，跳过插入`);
        return false;
      }

      // 插入新数据
      await client.query(
        `INSERT INTO staked_wal_nfts 
         (object_id, owner, name, wal_amount, node_id, principal, activation_epoch) 
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          nftData.objectId,
          nftData.owner,
          nftData.name,
          nftData.walAmount,
          nftData.nodeId,
          nftData.principal,
          nftData.activationEpoch,
        ]
      );

      console.log(`成功插入NFT ${nftData.objectId}`);
      return true;
    } catch (error) {
      console.error(`插入NFT ${nftData.objectId} 失败:`, error);
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * 批量插入NFT数据
   */
  async batchInsertNFTs(nfts: WalNFTData[]): Promise<number> {
    if (nfts.length === 0) return 0;

    const client = await this.pool.connect();
    let insertedCount = 0;

    try {
      await client.query("BEGIN");

      for (const nft of nfts) {
        // 检查是否已存在
        const exists = await this.nftExists(nft.objectId);
        if (!exists) {
          await client.query(
            `INSERT INTO staked_wal_nfts 
             (object_id, owner, name, wal_amount, node_id, principal, activation_epoch) 
             VALUES ($1, $2, $3, $4, $5, $6, $7)`,
            [
              nft.objectId,
              nft.owner,
              nft.name,
              nft.walAmount,
              nft.nodeId,
              nft.principal,
              nft.activationEpoch,
            ]
          );
          insertedCount++;
        }
      }

      await client.query("COMMIT");
      console.log(`批量插入完成，成功插入 ${insertedCount} 条记录`);
      return insertedCount;
    } catch (error) {
      await client.query("ROLLBACK");
      console.error("批量插入失败:", error);
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * 获取所有NFT数据
   */
  async getAllNFTs(): Promise<WalNFTData[]> {
    const client = await this.pool.connect();
    try {
      const result = await client.query(
        `SELECT object_id, owner, name, wal_amount, node_id, principal, 
                activation_epoch, created_at, updated_at 
         FROM staked_wal_nfts 
         ORDER BY created_at DESC`
      );

      return result.rows.map((row) => ({
        objectId: row.object_id,
        owner: row.owner,
        name: row.name,
        walAmount: parseInt(row.wal_amount),
        nodeId: row.node_id,
        principal: row.principal,
        activationEpoch: row.activation_epoch,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      }));
    } finally {
      client.release();
    }
  }

  /**
   * 根据拥有者获取NFT数据
   */
  async getNFTsByOwner(
    owner: string,
    limit: number = 100,
    offset: number = 0
  ): Promise<WalNFTData[]> {
    const client = await this.pool.connect();
    try {
      const result = await client.query(
        `SELECT object_id, owner, name, wal_amount, node_id, principal, 
                activation_epoch, created_at, updated_at 
         FROM staked_wal_nfts 
         WHERE owner = $1
         ORDER BY wal_amount DESC
         LIMIT $2 OFFSET $3`,
        [owner, limit, offset]
      );

      return result.rows.map((row) => ({
        objectId: row.object_id,
        owner: row.owner,
        name: row.name,
        walAmount: parseInt(row.wal_amount),
        nodeId: row.node_id,
        principal: row.principal,
        activationEpoch: row.activation_epoch,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      }));
    } finally {
      client.release();
    }
  }

  /**
   * 按拥有者获取WAL分布统计
   */
  async getWalDistributionByOwner(): Promise<
    Array<{
      owner: string;
      nftCount: number;
      totalWalAmount: number;
      avgWalAmount: number;
      minWalAmount: number;
      maxWalAmount: number;
    }>
  > {
    const client = await this.pool.connect();
    try {
      const result = await client.query(`
        SELECT owner, nft_count, total_wal_amount, avg_wal_amount, 
               min_wal_amount, max_wal_amount 
        FROM wal_distribution_by_owner
      `);

      return result.rows.map((row) => ({
        owner: row.owner,
        nftCount: parseInt(row.nft_count),
        totalWalAmount: parseInt(row.total_wal_amount),
        avgWalAmount: parseFloat(row.avg_wal_amount),
        minWalAmount: parseInt(row.min_wal_amount),
        maxWalAmount: parseInt(row.max_wal_amount),
      }));
    } finally {
      client.release();
    }
  }

  /**
   * 按节点获取WAL分布统计
   */
  async getWalDistributionByNode(): Promise<
    Array<{
      nodeId: string;
      nftCount: number;
      totalWalAmount: number;
      avgWalAmount: number;
      uniqueOwners: number;
    }>
  > {
    const client = await this.pool.connect();
    try {
      const result = await client.query(`
        SELECT node_id, nft_count, total_wal_amount, avg_wal_amount, unique_owners 
        FROM wal_distribution_by_node
      `);

      return result.rows.map((row) => ({
        nodeId: row.node_id,
        nftCount: parseInt(row.nft_count),
        totalWalAmount: parseInt(row.total_wal_amount),
        avgWalAmount: parseFloat(row.avg_wal_amount),
        uniqueOwners: parseInt(row.unique_owners),
      }));
    } finally {
      client.release();
    }
  }

  /**
   * 获取总体统计信息
   */
  async getOverallStats(): Promise<{
    totalNFTs: number;
    totalWalAmount: number;
    uniqueOwners: number;
    uniqueNodes: number;
    avgWalPerNFT: number;
  }> {
    const client = await this.pool.connect();
    try {
      const result = await client.query(`
        SELECT 
          COUNT(*) as total_nfts,
          SUM(wal_amount) as total_wal_amount,
          COUNT(DISTINCT owner) as unique_owners,
          COUNT(DISTINCT node_id) as unique_nodes,
          AVG(wal_amount) as avg_wal_per_nft
        FROM staked_wal_nfts
      `);

      const row = result.rows[0];
      return {
        totalNFTs: parseInt(row.total_nfts),
        totalWalAmount: parseInt(row.total_wal_amount || 0),
        uniqueOwners: parseInt(row.unique_owners),
        uniqueNodes: parseInt(row.unique_nodes),
        avgWalPerNFT: parseFloat(row.avg_wal_per_nft || 0),
      };
    } finally {
      client.release();
    }
  }

  /**
   * 关闭数据库连接池
   */
  async close(): Promise<void> {
    await this.pool.end();
  }
}
