#!/usr/bin/env node

require("dotenv").config({ path: ".env.local" });

async function testServices() {
  console.log("=== 测试服务连接 ===\n");

  // 测试数据库连接
  try {
    const { DatabaseService } = require("../services/databaseService.ts");
    const dbService = new DatabaseService();

    console.log("1. 测试数据库连接...");
    const dbConnected = await dbService.testConnection();
    console.log(`   数据库连接: ${dbConnected ? "✅ 成功" : "❌ 失败"}\n`);

    if (dbConnected) {
      const stats = await dbService.getOverallStats();
      console.log("   数据库统计:");
      console.log(`   - 总NFT数量: ${stats.totalNFTs}`);
      console.log(`   - 总WAL数量: ${stats.totalWalAmount}`);
      console.log(`   - 唯一拥有者: ${stats.uniqueOwners}`);
      console.log(`   - 唯一节点: ${stats.uniqueNodes}\n`);
    }

    await dbService.close();
  } catch (error) {
    console.error("   数据库测试失败:", error.message);
  }

  // 测试API连接
  try {
    console.log("2. 测试Blockberry API连接...");
    const apiKey = process.env.NEXT_API_KEY;
    if (!apiKey) {
      console.log("   ❌ 未设置API密钥");
      return;
    }

    const { NFTService } = require("../services/nftService.ts");
    const nftService = new NFTService(apiKey);

    const type =
      "0xfdc88f7d7cf30afab2f82e8380d11ee8f70efb90e863d1de8616fae1bb09ea77::staked_wal::StakedWal";

    console.log("   正在测试API请求...");
    const result = await nftService.fetchStakedWalNFTs(type, undefined, 5);
    console.log(`   ✅ API连接成功，获取到 ${result.nfts.length} 个NFT`);

    if (result.nfts.length > 0) {
      const sampleNft = result.nfts[0];
      console.log("   示例NFT数据:");
      console.log(`   - Object ID: ${sampleNft.objectId}`);
      console.log(`   - Name: ${sampleNft.display.data.name}`);
      console.log(
        `   - Owner: ${sampleNft.owner.AddressOwner.slice(0, 20)}...`
      );
    }
  } catch (error) {
    console.error("   API测试失败:", error.message);
  }

  console.log("\n=== 测试完成 ===");
}

testServices().catch(console.error);
