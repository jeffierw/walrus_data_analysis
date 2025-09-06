import { NextRequest, NextResponse } from "next/server";
import { DatabaseService } from "../../../services/databaseService";

const dbService = new DatabaseService();

export async function GET(request: NextRequest) {
  try {
    // 获取总体统计信息
    const overallStats = await dbService.getOverallStats();

    // 获取按拥有者分布的数据
    const ownerDistribution = await dbService.getWalDistributionByOwner();

    // 获取按节点分布的数据
    const nodeDistribution = await dbService.getWalDistributionByNode();

    return NextResponse.json({
      success: true,
      data: {
        overall: overallStats,
        byOwner: ownerDistribution.slice(0, 20), // 限制返回前20名
        byNode: nodeDistribution.slice(0, 10), // 限制返回前10个节点
      },
    });
  } catch (error) {
    console.error("获取WAL统计数据失败:", error);
    return NextResponse.json(
      { success: false, error: "获取数据失败" },
      { status: 500 }
    );
  }
}
