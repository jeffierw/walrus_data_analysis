import React from "react";
import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white shadow-lg rounded-lg p-8">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">
              Walrus NFT 数据分析平台
            </h1>
            <Link
              href="/dashboard"
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-semibold"
            >
              查看数据仪表板 →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-blue-50 p-6 rounded-lg">
              <h2 className="text-xl font-semibold text-blue-900 mb-4">
                🔄 数据轮询状态
              </h2>
              <p className="text-blue-700">
                后台轮询服务正在定期获取 Blockberry API 的 StakedWal NFT 数据
              </p>
              <div className="mt-4 p-3 bg-blue-100 rounded">
                <p className="text-sm text-blue-800">
                  <strong>目标类型:</strong> StakedWal
                </p>
                <p className="text-sm text-blue-800">
                  <strong>轮询间隔:</strong> 5分钟
                </p>
                <p className="text-sm text-blue-800">
                  <strong>数据存储:</strong> PostgreSQL
                </p>
              </div>
            </div>

            <div className="bg-green-50 p-6 rounded-lg">
              <h2 className="text-xl font-semibold text-green-900 mb-4">
                🗄️ 数据存储
              </h2>
              <p className="text-green-700">
                StakedWal NFT 数据已存储到 PostgreSQL 数据库中进行分析
              </p>
              <div className="mt-4 p-3 bg-green-100 rounded">
                <p className="text-sm text-green-800">
                  <strong>状态:</strong> ✅ 已配置
                </p>
                <p className="text-sm text-green-800">
                  <strong>表结构:</strong> ✅ 已创建
                </p>
                <p className="text-sm text-green-800">
                  <strong>数据分析:</strong> ✅ 可用
                </p>
              </div>
            </div>
          </div>

          <div className="bg-yellow-50 p-6 rounded-lg mb-8">
            <h2 className="text-xl font-semibold text-yellow-900 mb-4">
              🚀 快速开始
            </h2>
            <div className="space-y-4">
              <div>
                <h3 className="font-medium text-yellow-800 mb-2">
                  1. 配置环境变量
                </h3>
                <p className="text-yellow-700 text-sm">
                  复制{" "}
                  <code className="bg-yellow-200 px-2 py-1 rounded">
                    env.example
                  </code>{" "}
                  为{" "}
                  <code className="bg-yellow-200 px-2 py-1 rounded">
                    .env.local
                  </code>{" "}
                  并填入你的 API 密钥
                </p>
              </div>

              <div>
                <h3 className="font-medium text-yellow-800 mb-2">
                  2. 安装依赖
                </h3>
                <code className="block bg-yellow-200 p-2 rounded text-sm">
                  npm install
                </code>
              </div>

              <div>
                <h3 className="font-medium text-yellow-800 mb-2">
                  3. 启动轮询服务
                </h3>
                <code className="block bg-yellow-200 p-2 rounded text-sm">
                  npm run nft-polling
                </code>
              </div>

              <div>
                <h3 className="font-medium text-yellow-800 mb-2">
                  4. 启动开发服务器
                </h3>
                <code className="block bg-yellow-200 p-2 rounded text-sm">
                  npm run dev
                </code>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 p-6 rounded-lg">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              📊 项目特性
            </h2>
            <ul className="space-y-2 text-gray-700">
              <li className="flex items-center">
                <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
                自动轮询 Blockberry API 获取 NFT 数据
              </li>
              <li className="flex items-center">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
                支持分页获取完整数据集
              </li>
              <li className="flex items-center">
                <span className="w-2 h-2 bg-purple-500 rounded-full mr-3"></span>
                内置错误处理和重试机制
              </li>
              <li className="flex items-center">
                <span className="w-2 h-2 bg-orange-500 rounded-full mr-3"></span>
                优雅的服务启停控制
              </li>
              <li className="flex items-center">
                <span className="w-2 h-2 bg-red-500 rounded-full mr-3"></span>
                TypeScript 类型安全
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
