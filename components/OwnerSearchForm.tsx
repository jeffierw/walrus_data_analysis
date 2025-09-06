"use client";

import React, { useState } from "react";

interface NFTData {
  objectId: string;
  owner: string;
  name: string;
  walAmount: number;
  nodeId: string;
  principal: string;
  activationEpoch: number;
  createdAt: string;
  updatedAt: string;
}

export const OwnerSearchForm: React.FC = () => {
  const [ownerAddress, setOwnerAddress] = useState("");
  const [searchResults, setSearchResults] = useState<NFTData[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!ownerAddress.trim()) {
      setError("请输入有效的拥有者地址");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await fetch(
        `/api/nfts?owner=${encodeURIComponent(ownerAddress.trim())}`
      );
      const result = await response.json();

      if (result.success) {
        setSearchResults(result.data);
        if (result.data.length === 0) {
          setError("未找到该地址拥有的 NFT");
        }
      } else {
        setError(result.error || "搜索失败");
      }
    } catch (err) {
      setError("网络请求失败");
      console.error("搜索失败:", err);
    } finally {
      setLoading(false);
    }
  };

  const clearResults = () => {
    setSearchResults(null);
    setError(null);
    setOwnerAddress("");
  };

  const totalWal =
    searchResults?.reduce((sum, nft) => sum + nft.walAmount, 0) || 0;

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">
        按拥有者地址查询 WAL
      </h2>

      <form onSubmit={handleSearch} className="mb-4">
        <div className="flex gap-4">
          <div className="flex-1">
            <input
              type="text"
              value={ownerAddress}
              onChange={(e) => setOwnerAddress(e.target.value)}
              placeholder="输入拥有者地址 (0x...)"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "搜索中..." : "搜索"}
          </button>
          {searchResults && (
            <button
              type="button"
              onClick={clearResults}
              className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600"
            >
              清除
            </button>
          )}
        </div>
      </form>

      {error && (
        <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
          {error}
        </div>
      )}

      {searchResults && searchResults.length > 0 && (
        <div>
          <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
            <h3 className="font-semibold text-green-800">搜索结果</h3>
            <p className="text-green-700">
              地址 <span className="font-mono text-sm">{ownerAddress}</span>{" "}
              拥有
              <span className="font-bold"> {searchResults.length} </span>个
              NFT， 总计{" "}
              <span className="font-bold">{totalWal.toLocaleString()}</span> WAL
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    NFT 名称
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    WAL 数量
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    节点 ID
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    激活 Epoch
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {searchResults.map((nft, index) => (
                  <tr
                    key={nft.objectId}
                    className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}
                  >
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="max-w-xs truncate" title={nft.name}>
                        {nft.name}
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900 font-semibold">
                      {nft.walAmount.toLocaleString()}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm font-mono text-gray-600">
                      <div className="max-w-xs truncate" title={nft.nodeId}>
                        {nft.nodeId.slice(0, 10)}...{nft.nodeId.slice(-8)}
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-600">
                      {nft.activationEpoch}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
