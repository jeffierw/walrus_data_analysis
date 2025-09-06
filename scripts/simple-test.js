#!/usr/bin/env node

require("dotenv").config({ path: ".env.local" });
const { Pool } = require("pg");

async function testDatabase() {
  console.log("=== 测试数据库连接 ===");

  const pool = new Pool({
    connectionString:
      process.env.DATABASE_URL || "postgresql://localhost:5432/walrus_nft_db",
  });

  try {
    const client = await pool.connect();
    console.log("✅ 数据库连接成功");

    // 测试查询
    const result = await client.query("SELECT COUNT(*) FROM staked_wal_nfts");
    console.log(`📊 当前数据库中有 ${result.rows[0].count} 个NFT记录`);

    client.release();
  } catch (error) {
    console.error("❌ 数据库连接失败:", error.message);
  } finally {
    await pool.end();
  }
}

async function testAPI() {
  console.log("\n=== 测试API连接 ===");

  const apiKey = process.env.NEXT_API_KEY;
  if (!apiKey || apiKey === "your_blockberry_api_key_here") {
    console.log("❌ 请在.env.local中设置有效的NEXT_API_KEY");
    return;
  }

  const type =
    "0xfdc88f7d7cf30afab2f82e8380d11ee8f70efb90e863d1de8616fae1bb09ea77::staked_wal::StakedWal";
  const url = `https://api.blockberry.one/sui/v1/collections/${encodeURIComponent(
    type
  )}/nfts?limit=5`;

  try {
    const response = await fetch(url, {
      headers: {
        accept: "*/*",
        "x-api-key": apiKey,
      },
    });

    if (response.ok) {
      const data = await response.json();
      console.log(`✅ API连接成功，获取到 ${data.data?.length || 0} 个NFT`);

      if (data.data && data.data.length > 0) {
        const sample = data.data[0];
        console.log(`📝 示例NFT: ${sample.display?.data?.name || "Unknown"}`);
        console.log(
          `💰 拥有者: ${sample.owner?.AddressOwner?.slice(0, 20)}...`
        );
      }
    } else {
      console.log(`❌ API请求失败: ${response.status} ${response.statusText}`);
    }
  } catch (error) {
    console.error("❌ API测试失败:", error.message);
  }
}

async function main() {
  await testDatabase();
  await testAPI();
  console.log("\n=== 测试完成 ===");
  console.log("\n💡 如果测试通过，可以运行以下命令：");
  console.log("   npm run nft-polling  # 启动数据轮询");
  console.log("   npm run dev         # 启动开发服务器");
}

main().catch(console.error);
