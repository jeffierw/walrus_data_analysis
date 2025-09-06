import {
  StakedWalNFT,
  BlockberryStakedWalResponse,
  WalNFTData,
  PollingConfig,
} from "../types/nft";
import { DatabaseService } from "./databaseService";

export class NFTService {
  private apiKey: string;
  private baseUrl: string = "https://api.blockberry.one/sui/v1";
  private maxRetries: number = 3;
  private retryDelay: number = 1000; // 1秒
  private dbService: DatabaseService;

  constructor(apiKey: string, dbService?: DatabaseService) {
    this.apiKey = apiKey;
    this.dbService = dbService || new DatabaseService();
  }

  /**
   * 获取StakedWal NFT数据
   */
  async fetchStakedWalNFTs(
    type: string,
    page: number = 0,
    size: number = 50
  ): Promise<{ nfts: StakedWalNFT[]; hasMore: boolean }> {
    const url = `${this.baseUrl}/collections/${encodeURIComponent(type)}/nfts`;
    const params = new URLSearchParams({
      page: page.toString(),
      size: size.toString(),
      orderBy: "DESC",
      sortBy: "AGE",
    });

    const options = {
      method: "GET",
      headers: {
        accept: "*/*",
        "x-api-key": this.apiKey,
      },
    };

    try {
      const response = await this.fetchWithRetry(`${url}?${params}`, options);
      const data = await response.json();

      return {
        nfts: data.content || [], // Data is in 'content' field
        hasMore: !data.last, // 'last' field indicates if it's the last page
      };
    } catch (error) {
      console.error(`获取StakedWal NFT数据失败 (类型: ${type}):`, error);
      throw error;
    }
  }

  /**
   * 获取所有StakedWal NFT数据并存储到数据库
   */
  async fetchAllStakedWalNFTs(
    type: string,
    size: number = 50
  ): Promise<WalNFTData[]> {
    const allNFTs: WalNFTData[] = [];
    let page = 0;
    let hasMore = true;

    console.log(`开始获取类型 ${type} 的所有StakedWal NFT数据...`);

    while (hasMore) {
      try {
        console.log(`正在获取第 ${page + 1} 页数据...`);

        const result = await this.fetchStakedWalNFTs(type, page, size);
        const nfts = result.nfts;

        if (nfts.length === 0) {
          hasMore = false;
          console.log("已获取所有数据");
        } else {
          // 转换并过滤数据
          const transformedNFTs = this.transformStakedWalData(nfts);
          allNFTs.push(...transformedNFTs);

          // 批量存储到数据库
          const insertedCount = await this.dbService.batchInsertNFTs(
            transformedNFTs
          );
          console.log(
            `第 ${page + 1} 页：获取 ${
              nfts.length
            } 个NFT，新插入 ${insertedCount} 个`
          );

          hasMore = result.hasMore;
          page++;

          // 添加延迟避免API限制
          if (hasMore) {
            await this.delay(1000);
          }
        }
      } catch (error) {
        console.error(`获取第 ${page + 1} 页数据失败:`, error);
        hasMore = false;
      }
    }

    console.log(`总共获取到 ${allNFTs.length} 个NFT`);
    return allNFTs;
  }

  /**
   * 带重试机制的fetch请求
   */
  private async fetchWithRetry(
    url: string,
    options: RequestInit,
    retries: number = this.maxRetries
  ): Promise<Response> {
    for (let i = 0; i <= retries; i++) {
      try {
        const response = await fetch(url, options);

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        return response;
      } catch (error) {
        console.error(`请求失败 (尝试 ${i + 1}/${retries + 1}):`, error);

        if (i === retries) {
          throw error;
        }

        // 指数退避延迟
        await this.delay(this.retryDelay * Math.pow(2, i));
      }
    }

    throw new Error("所有重试都失败了");
  }

  /**
   * 转换StakedWal API响应数据为数据库格式
   */
  private transformStakedWalData(apiNFTs: StakedWalNFT[]): WalNFTData[] {
    return apiNFTs.map((nft) => {
      // 从objectName中提取WAL数量
      const walAmount = this.extractWalAmount(nft.objectName || "");

      return {
        objectId: nft.id,
        owner: nft.ownerAddress,
        name: nft.objectName,
        walAmount: walAmount,
        nodeId: "", // API响应中没有node_id信息
        principal: "", // API响应中没有principal信息
        activationEpoch: 0, // API响应中没有activation_epoch信息
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    });
  }

  /**
   * 从NFT名称中提取WAL数量（去掉9位数）
   * 例如: "Staked WAL (90000000000 FROST)" -> 90
   */
  private extractWalAmount(name: string): number {
    const match = name.match(/\((\d+)\s+FROST\)/);
    if (match) {
      const fullAmount = parseInt(match[1]);
      // 去掉9位数（除以10^9）
      return Math.floor(fullAmount / 1000000000);
    }
    return 0;
  }

  /**
   * 延迟函数
   */
  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

/**
 * NFT轮询管理器
 */
export class NFTPollingManager {
  private nftService: NFTService;
  private pollingIntervals: Map<string, NodeJS.Timeout> = new Map();
  private isPolling: Map<string, boolean> = new Map();

  constructor(apiKey: string) {
    this.nftService = new NFTService(apiKey);
  }

  /**
   * 开始轮询指定类型的StakedWal NFT数据
   */
  startPolling(
    config: PollingConfig,
    onDataReceived: (nfts: WalNFTData[]) => Promise<void>
  ): void {
    const { collectionId, intervalMinutes } = config;

    if (this.isPolling.get(collectionId)) {
      console.log(`类型 ${collectionId} 已在轮询中`);
      return;
    }

    console.log(
      `开始轮询StakedWal类型 ${collectionId}，间隔: ${intervalMinutes} 分钟`
    );
    this.isPolling.set(collectionId, true);

    // 立即执行一次
    this.pollStakedWalData(config, onDataReceived);

    // 设置定时轮询
    const interval = setInterval(() => {
      this.pollStakedWalData(config, onDataReceived);
    }, intervalMinutes * 60 * 1000);

    this.pollingIntervals.set(collectionId, interval);
  }

  /**
   * 停止轮询指定集合
   */
  stopPolling(collectionId: string): void {
    const interval = this.pollingIntervals.get(collectionId);
    if (interval) {
      clearInterval(interval);
      this.pollingIntervals.delete(collectionId);
      this.isPolling.set(collectionId, false);
      console.log(`已停止轮询集合 ${collectionId}`);
    }
  }

  /**
   * 停止所有轮询
   */
  stopAllPolling(): void {
    this.pollingIntervals.forEach((interval, collectionId) => {
      clearInterval(interval);
      this.isPolling.set(collectionId, false);
    });
    this.pollingIntervals.clear();
    console.log("已停止所有轮询任务");
  }

  /**
   * 获取轮询状态
   */
  getPollingStatus(): { [collectionId: string]: boolean } {
    const status: { [collectionId: string]: boolean } = {};
    this.isPolling.forEach((isPolling, collectionId) => {
      status[collectionId] = isPolling;
    });
    return status;
  }

  /**
   * 执行单次StakedWal NFT数据轮询
   */
  private async pollStakedWalData(
    config: PollingConfig,
    onDataReceived: (nfts: WalNFTData[]) => Promise<void>
  ): Promise<void> {
    const { collectionId, pageSize } = config;

    try {
      console.log(
        `[${new Date().toISOString()}] 开始轮询StakedWal类型 ${collectionId}`
      );
      const nfts = await this.nftService.fetchAllStakedWalNFTs(
        collectionId,
        pageSize
      );

      if (nfts.length > 0) {
        await onDataReceived(nfts);
        console.log(
          `[${new Date().toISOString()}] 成功处理 ${
            nfts.length
          } 个StakedWal NFT数据`
        );
      } else {
        console.log(
          `[${new Date().toISOString()}] 未获取到新的StakedWal NFT数据`
        );
      }
    } catch (error) {
      console.error(
        `[${new Date().toISOString()}] 轮询StakedWal类型 ${collectionId} 失败:`,
        error
      );
    }
  }
}
