#!/usr/bin/env node

import dotenv from "dotenv";
import { NFTPollingManager } from "../services/nftService";
import { WalNFTData, PollingConfig } from "../types/nft";
import { DatabaseService } from "../services/databaseService";

// 加载环境变量
dotenv.config({ path: ".env.local" });

class NFTPollingScript {
  private pollingManager: NFTPollingManager;
  private dbService: DatabaseService;
  private configs: PollingConfig[];

  constructor() {
    const apiKey = process.env.NEXT_API_KEY;
    if (!apiKey) {
      throw new Error("请在环境变量中设置 NEXT_API_KEY");
    }

    this.dbService = new DatabaseService();
    this.pollingManager = new NFTPollingManager(apiKey);

    // 配置要轮询的StakedWal NFT类型
    this.configs = [
      {
        collectionId:
          "0xfdc88f7d7cf30afab2f82e8380d11ee8f70efb90e863d1de8616fae1bb09ea77::staked_wal::StakedWal",
        pageSize: 50,
        intervalMinutes: parseInt(process.env.POLLING_INTERVAL_MINUTES || "5"),
        maxRetries: 3,
      },
      // 可以添加更多类型配置
    ];
  }

  /**
   * 启动轮询
   */
  async start(): Promise<void> {
    console.log("=== StakedWal NFT数据轮询脚本启动 ===");
    console.log(`配置的类型数量: ${this.configs.length}`);

    // 测试数据库连接
    const dbConnected = await this.dbService.testConnection();
    if (!dbConnected) {
      console.error("数据库连接失败，程序退出");
      process.exit(1);
    }

    // 处理优雅退出
    this.setupGracefulShutdown();

    // 为每个配置启动轮询
    this.configs.forEach((config) => {
      this.pollingManager.startPolling(
        config,
        this.handleStakedWalData.bind(this)
      );
    });

    console.log("所有轮询任务已启动");
  }

  /**
   * 处理获取到的StakedWal NFT数据
   */
  private async handleStakedWalData(nfts: WalNFTData[]): Promise<void> {
    try {
      console.log(`\n=== 处理 ${nfts.length} 个StakedWal NFT数据 ===`);

      if (nfts.length > 0) {
        // 打印数据摘要
        await this.printStakedWalSummary(nfts);

        // 显示数据库统计信息
        await this.printDatabaseStats();
      }

      console.log("数据处理完成\n");
    } catch (error) {
      console.error("处理StakedWal NFT数据时发生错误:", error);
    }
  }

  /**
   * 打印StakedWal NFT数据摘要
   */
  private async printStakedWalSummary(nfts: WalNFTData[]): Promise<void> {
    if (nfts.length === 0) {
      console.log("没有StakedWal NFT数据");
      return;
    }

    console.log(`本次获取数量: ${nfts.length}`);

    // 统计WAL数量分布
    const totalWal = nfts.reduce((sum, nft) => sum + nft.walAmount, 0);
    const avgWal = totalWal / nfts.length;
    const maxWal = Math.max(...nfts.map((nft) => nft.walAmount));
    const minWal = Math.min(...nfts.map((nft) => nft.walAmount));

    console.log(`WAL统计:`);
    console.log(`  - 总WAL数量: ${totalWal}`);
    console.log(`  - 平均WAL: ${avgWal.toFixed(2)}`);
    console.log(`  - 最大WAL: ${maxWal}`);
    console.log(`  - 最小WAL: ${minWal}`);

    // 按拥有者统计
    const ownerStats = nfts.reduce((acc, nft) => {
      const shortOwner = nft.owner.slice(0, 10) + "...";
      acc[shortOwner] = (acc[shortOwner] || 0) + nft.walAmount;
      return acc;
    }, {} as Record<string, number>);

    console.log(`\n拥有者分布（前5名）:`);
    Object.entries(ownerStats)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .forEach(([owner, walAmount], index) => {
        console.log(`  ${index + 1}. ${owner}: ${walAmount} WAL`);
      });

    // 显示前几个NFT的详细信息
    console.log("\n前3个NFT详情:");
    nfts.slice(0, 3).forEach((nft, index) => {
      console.log(`  ${index + 1}. ${nft.name}`);
      console.log(`     Object ID: ${nft.objectId.slice(0, 20)}...`);
      console.log(`     Owner: ${nft.owner.slice(0, 20)}...`);
      console.log(`     WAL Amount: ${nft.walAmount}`);
      console.log(`     Node ID: ${nft.nodeId.slice(0, 20)}...`);
    });
  }

  /**
   * 打印数据库统计信息
   */
  private async printDatabaseStats(): Promise<void> {
    try {
      const stats = await this.dbService.getOverallStats();
      console.log(`\n数据库统计:`);
      console.log(`  - 总NFT数量: ${stats.totalNFTs}`);
      console.log(`  - 总WAL数量: ${stats.totalWalAmount}`);
      console.log(`  - 唯一拥有者: ${stats.uniqueOwners}`);
      console.log(`  - 唯一节点: ${stats.uniqueNodes}`);
      console.log(`  - 平均WAL/NFT: ${stats.avgWalPerNFT.toFixed(2)}`);
    } catch (error) {
      console.error("获取数据库统计信息失败:", error);
    }
  }

  /**
   * 设置优雅退出处理
   */
  private setupGracefulShutdown(): void {
    const shutdown = (signal: string) => {
      console.log(`\n收到 ${signal} 信号，正在优雅关闭...`);

      // 停止所有轮询
      this.pollingManager.stopAllPolling();

      console.log("轮询已停止，程序退出");
      process.exit(0);
    };

    // 监听退出信号
    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));

    // 监听未捕获的异常
    process.on("uncaughtException", (error) => {
      console.error("未捕获的异常:", error);
      shutdown("uncaughtException");
    });

    process.on("unhandledRejection", (reason, promise) => {
      console.error("未处理的Promise拒绝:", reason);
      shutdown("unhandledRejection");
    });
  }
}

// 启动脚本
if (require.main === module) {
  (async () => {
    try {
      const script = new NFTPollingScript();
      await script.start();
    } catch (error) {
      console.error("启动轮询脚本失败:", error);
      process.exit(1);
    }
  })();
}
