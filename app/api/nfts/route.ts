import { NextRequest, NextResponse } from "next/server";
import { DatabaseService } from "../../../services/databaseService";

const dbService = new DatabaseService();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const owner = searchParams.get("owner");
    const limit = parseInt(searchParams.get("limit") || "100");
    const offset = parseInt(searchParams.get("offset") || "0");

    if (owner) {
      // 根据拥有者地址查询NFT
      const nfts = await dbService.getNFTsByOwner(owner, limit, offset);
      return NextResponse.json({
        success: true,
        data: nfts,
      });
    } else {
      // 获取所有NFT
      const nfts = await dbService.getAllNFTs();
      const paginatedNfts = nfts.slice(offset, offset + limit);

      return NextResponse.json({
        success: true,
        data: paginatedNfts,
        total: nfts.length,
        offset,
        limit,
      });
    }
  } catch (error) {
    console.error("获取NFT数据失败:", error);
    return NextResponse.json(
      { success: false, error: "获取数据失败" },
      { status: 500 }
    );
  }
}
