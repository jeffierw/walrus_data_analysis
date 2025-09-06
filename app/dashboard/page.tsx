"use client";

import React, { useState, useEffect } from "react";
import { WalDistributionChart } from "../../components/WalDistributionChart";
import { OwnerSearchForm } from "../../components/OwnerSearchForm";
import { StatsCards } from "../../components/StatsCards";

interface OverallStats {
  totalNFTs: number;
  totalWalAmount: number;
  uniqueOwners: number;
  uniqueNodes: number;
  avgWalPerNFT: number;
}

interface OwnerDistribution {
  owner: string;
  nftCount: number;
  totalWalAmount: number;
  avgWalAmount: number;
  minWalAmount: number;
  maxWalAmount: number;
}

interface NodeDistribution {
  nodeId: string;
  nftCount: number;
  totalWalAmount: number;
  avgWalAmount: number;
  uniqueOwners: number;
}

interface WalStatsData {
  overall: OverallStats;
  byOwner: OwnerDistribution[];
  byNode: NodeDistribution[];
}

export default function Dashboard() {
  const [data, setData] = useState<WalStatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/wal-stats");
      const result = await response.json();

      if (result.success) {
        setData(result.data);
        setLastUpdated(new Date());
        setError(null);
      } else {
        setError(result.error || "获取数据失败");
      }
    } catch (err) {
      setError("网络请求失败");
      console.error("获取数据失败:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    // 每5分钟自动刷新数据
    const interval = setInterval(fetchData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  if (loading && !data) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">加载数据中...</p>
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">❌ {error}</div>
          <button
            onClick={fetchData}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            重新加载
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 页面标题 */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                StakedWal NFT 数据分析仪表板
              </h1>
              <p className="text-gray-600 mt-2">
                实时监控和分析 Walrus 网络上的 StakedWal NFT 数据分布
              </p>
            </div>
            <div className="text-right">
              <button
                onClick={fetchData}
                disabled={loading}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50 mr-4"
              >
                {loading ? "刷新中..." : "刷新数据"}
              </button>
              {lastUpdated && (
                <p className="text-sm text-gray-500 mt-2">
                  最后更新: {lastUpdated.toLocaleString("zh-CN")}
                </p>
              )}
            </div>
          </div>
        </div>

        {data && (
          <>
            {/* 统计卡片 */}
            <StatsCards stats={data.overall} />

            {/* 搜索表单 */}
            <div className="mb-8">
              <OwnerSearchForm />
            </div>

            {/* 图表区域 */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 mb-8">
              {/* WAL 分布图表 */}
              <div className="bg-white p-6 rounded-lg shadow">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  拥有者 WAL 分布（前20名）
                </h2>
                <WalDistributionChart data={data.byOwner} type="owner" />
              </div>

              {/* 节点分布图表 */}
              <div className="bg-white p-6 rounded-lg shadow">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  节点 WAL 分布（前10名）
                </h2>
                <WalDistributionChart data={data.byNode} type="node" />
              </div>
            </div>

            {/* 详细数据表格 */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
              {/* 拥有者排行榜 */}
              <div className="bg-white p-6 rounded-lg shadow">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  拥有者排行榜
                </h2>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          排名
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          地址
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          WAL数量
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          NFT数量
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {data.byOwner.slice(0, 10).map((item, index) => (
                        <tr
                          key={item.owner}
                          className={
                            index % 2 === 0 ? "bg-white" : "bg-gray-50"
                          }
                        >
                          <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                            #{index + 1}
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap text-sm font-mono text-gray-600">
                            {item.owner.slice(0, 10)}...{item.owner.slice(-8)}
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900 font-semibold">
                            {item.totalWalAmount.toLocaleString()}
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-600">
                            {item.nftCount}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 节点排行榜 */}
              <div className="bg-white p-6 rounded-lg shadow">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  节点排行榜
                </h2>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          排名
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          节点ID
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          WAL数量
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          拥有者数
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {data.byNode.slice(0, 10).map((item, index) => (
                        <tr
                          key={item.nodeId}
                          className={
                            index % 2 === 0 ? "bg-white" : "bg-gray-50"
                          }
                        >
                          <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                            #{index + 1}
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap text-sm font-mono text-gray-600">
                            {item.nodeId.slice(0, 10)}...{item.nodeId.slice(-8)}
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900 font-semibold">
                            {item.totalWalAmount.toLocaleString()}
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-600">
                            {item.uniqueOwners}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
