import React from "react";

interface OverallStats {
  totalNFTs: number;
  totalWalAmount: number;
  uniqueOwners: number;
  uniqueNodes: number;
  avgWalPerNFT: number;
}

interface StatsCardsProps {
  stats: OverallStats;
}

export const StatsCards: React.FC<StatsCardsProps> = ({ stats }) => {
  const cards = [
    {
      title: "总 NFT 数量",
      value: stats.totalNFTs.toLocaleString(),
      icon: "🎨",
      color: "bg-blue-500",
    },
    {
      title: "总 WAL 数量",
      value: stats.totalWalAmount.toLocaleString(),
      icon: "💰",
      color: "bg-green-500",
    },
    {
      title: "唯一拥有者",
      value: stats.uniqueOwners.toLocaleString(),
      icon: "👥",
      color: "bg-purple-500",
    },
    {
      title: "唯一节点",
      value: stats.uniqueNodes.toLocaleString(),
      icon: "🖥️",
      color: "bg-orange-500",
    },
    {
      title: "平均 WAL/NFT",
      value: stats.avgWalPerNFT.toFixed(2),
      icon: "📊",
      color: "bg-pink-500",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
      {cards.map((card, index) => (
        <div key={index} className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className={`${card.color} rounded-full p-3 mr-4`}>
              <span className="text-white text-xl">{card.icon}</span>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">{card.title}</p>
              <p className="text-2xl font-bold text-gray-900">{card.value}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
