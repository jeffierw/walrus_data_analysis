#!/usr/bin/env node

require("dotenv").config({ path: ".env.local" });

class NFTPollingScript {
  constructor() {
    this.apiKey = process.env.NEXT_API_KEY;
    if (!this.apiKey) {
      throw new Error("请在环境变量中设置 NEXT_API_KEY");
    }

    this.baseUrl = "https://api.blockberry.one/sui/v1";
    this.maxRetries = 3;
    this.retryDelay = 1000;

    // 配置要轮询的NFT集合
    this.config = {
      collectionId:
        "0xcc2650b0d0b949e9cf4da71c22377fcbb78d71ce9cf0fed3e724ed3e2dc57813::boredapesuiclub_collection::BoredApeSuiClub",
      pageSize: 20,
      intervalMinutes: parseInt(process.env.POLLING_INTERVAL_MINUTES || "5"),
    };

    this.pollingInterval = null;
  }

  /**
   * 获取NFT数据
   */
  async fetchNFTs(collectionId, page = 0, size = 20) {
    const url = `${this.baseUrl}/collections/${encodeURIComponent(
      collectionId
    )}/nfts`;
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
      return data.data?.nfts || [];
    } catch (error) {
      console.error(`获取NFT数据失败:`, error);
      return [];
    }
  }

  /**
   * 带重试机制的fetch
   */
  async fetchWithRetry(url, options, retries = this.maxRetries) {
    for (let i = 0; i <= retries; i++) {
      try {
        const response = await fetch(url, options);

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        return response;
      } catch (error) {
        console.error(
          `请求失败 (尝试 ${i + 1}/${retries + 1}):`,
          error.message
        );

        if (i === retries) {
          throw error;
        }

        await this.delay(this.retryDelay * Math.pow(2, i));
      }
    }
  }

  /**
   * 获取所有NFT数据
   */
  async fetchAllNFTs(collectionId, pageSize = 20) {
    const allNFTs = [];
    let page = 0;
    let hasMoreData = true;

    console.log(`开始获取集合的所有NFT数据...`);

    while (hasMoreData) {
      try {
        console.log(`正在获取第 ${page + 1} 页数据...`);
        const nfts = await this.fetchNFTs(collectionId, page, pageSize);

        if (nfts.length === 0) {
          hasMoreData = false;
          console.log("已获取所有数据");
        } else {
          allNFTs.push(...nfts);
          page++;
          console.log(`已获取 ${allNFTs.length} 个NFT`);

          // 延迟避免API限制
          await this.delay(500);
        }
      } catch (error) {
        console.error(`获取第 ${page + 1} 页数据失败:`, error);
        hasMoreData = false;
      }
    }

    console.log(`总共获取到 ${allNFTs.length} 个NFT`);
    return allNFTs;
  }

  /**
   * 处理NFT数据
   */
  async handleNFTData(nfts) {
    try {
      console.log(`\n=== 处理 ${nfts.length} 个NFT数据 ===`);
      console.log(`时间: ${new Date().toISOString()}`);

      if (nfts.length === 0) {
        console.log("没有NFT数据");
        return;
      }

      // 数据摘要
      console.log(`总数量: ${nfts.length}`);

      // 显示前几个NFT
      console.log("\n前5个NFT预览:");
      nfts.slice(0, 5).forEach((nft, index) => {
        console.log(
          `  ${index + 1}. ${nft.metadata?.name || "Unnamed"} (Token ID: ${
            nft.token_id
          })`
        );
        console.log(`     Owner: ${nft.owner?.slice(0, 20)}...`);
        if (nft.price) {
          console.log(`     Price: ${nft.price} ${nft.currency || ""}`);
        }
      });

      console.log("数据处理完成\n");
    } catch (error) {
      console.error("处理NFT数据时发生错误:", error);
    }
  }

  /**
   * 单次轮询
   */
  async poll() {
    try {
      console.log(`[${new Date().toISOString()}] 开始轮询NFT数据...`);
      const nfts = await this.fetchAllNFTs(
        this.config.collectionId,
        this.config.pageSize
      );
      await this.handleNFTData(nfts);
    } catch (error) {
      console.error(`轮询失败:`, error);
    }
  }

  /**
   * 启动轮询
   */
  start() {
    console.log("=== NFT数据轮询脚本启动 ===");
    console.log(`集合ID: ${this.config.collectionId}`);
    console.log(`轮询间隔: ${this.config.intervalMinutes} 分钟`);

    // 设置优雅退出
    this.setupGracefulShutdown();

    // 立即执行一次
    this.poll();

    // 设置定时轮询
    this.pollingInterval = setInterval(() => {
      this.poll();
    }, this.config.intervalMinutes * 60 * 1000);

    console.log("轮询任务已启动");
  }

  /**
   * 停止轮询
   */
  stop() {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = null;
    }
    console.log("轮询已停止");
  }

  /**
   * 设置优雅退出
   */
  setupGracefulShutdown() {
    const shutdown = (signal) => {
      console.log(`\n收到 ${signal} 信号，正在优雅关闭...`);
      this.stop();
      console.log("程序退出");
      process.exit(0);
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));

    process.on("uncaughtException", (error) => {
      console.error("未捕获的异常:", error);
      shutdown("uncaughtException");
    });

    process.on("unhandledRejection", (reason) => {
      console.error("未处理的Promise拒绝:", reason);
      shutdown("unhandledRejection");
    });
  }

  /**
   * 延迟函数
   */
  delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

// 启动脚本
if (require.main === module) {
  try {
    const script = new NFTPollingScript();
    script.start();
  } catch (error) {
    console.error("启动轮询脚本失败:", error);
    process.exit(1);
  }
}
