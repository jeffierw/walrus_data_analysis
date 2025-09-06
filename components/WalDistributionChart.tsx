"use client";

import React from "react";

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

interface WalDistributionChartProps {
  data: OwnerDistribution[] | NodeDistribution[];
  type: "owner" | "node";
}

export const WalDistributionChart: React.FC<WalDistributionChartProps> = ({
  data,
  type,
}) => {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        暂无数据
      </div>
    );
  }

  // 计算最大值用于比例
  const maxAmount = Math.max(...data.map((item) => item.totalWalAmount));

  // 生成颜色
  const getColor = (index: number) => {
    const colors = [
      "bg-blue-500",
      "bg-green-500",
      "bg-yellow-500",
      "bg-red-500",
      "bg-purple-500",
      "bg-pink-500",
      "bg-indigo-500",
      "bg-orange-500",
      "bg-teal-500",
      "bg-gray-500",
    ];
    return colors[index % colors.length];
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <div className="space-y-4">
      {data.slice(0, 10).map((item, index) => {
        const percentage = (item.totalWalAmount / maxAmount) * 100;
        const address =
          type === "owner"
            ? (item as OwnerDistribution).owner
            : (item as NodeDistribution).nodeId;

        return (
          <div key={address} className="flex items-center space-x-3">
            <div className="flex-shrink-0 w-8 text-sm text-gray-600 text-right">
              #{index + 1}
            </div>

            <div className="flex-1">
              <div className="flex justify-between items-center mb-1">
                <span
                  className="text-sm font-mono text-gray-700"
                  title={address}
                >
                  {formatAddress(address)}
                </span>
                <span className="text-sm font-semibold text-gray-900">
                  {item.totalWalAmount.toLocaleString()} WAL
                </span>
              </div>

              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className={`h-3 rounded-full ${getColor(
                    index
                  )} transition-all duration-300`}
                  style={{ width: `${Math.max(percentage, 2)}%` }}
                ></div>
              </div>

              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>
                  {type === "owner"
                    ? `${item.nftCount} NFTs`
                    : `${(item as NodeDistribution).uniqueOwners} 拥有者`}
                </span>
                <span>平均: {item.avgWalAmount.toFixed(2)} WAL</span>
              </div>
            </div>
          </div>
        );
      })}

      {data.length > 10 && (
        <div className="text-center text-sm text-gray-500 pt-4 border-t">
          还有 {data.length - 10} 个{type === "owner" ? "拥有者" : "节点"}未显示
        </div>
      )}
    </div>
  );
};
