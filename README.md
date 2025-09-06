# Walrus StakedWal NFT 数据分析平台

基于 Next.js 的 StakedWal NFT 数据分析平台，通过 [Blockberry API](https://api.blockberry.one) 获取 Sui 网络上的 StakedWal NFT 数据，存储到 PostgreSQL 数据库并提供实时数据分析功能。

## 功能特性

- 🔄 **自动轮询**: 定期从 Blockberry API 获取最新的 StakedWal NFT 数据
- 📊 **数据分析**: 实时分析 WAL 代币分布和拥有者统计
- 🗄️ **数据库支持**: 使用 PostgreSQL 存储和管理 NFT 数据
- 🛡️ **错误处理**: 内置重试机制和错误恢复
- 📱 **响应式界面**: 基于 Tailwind CSS 的现代化数据仪表板
- 🔍 **地址查询**: 支持按拥有者地址查询 WAL 持有量
- 📈 **可视化图表**: WAL 分布图表和排行榜
- 🔒 **类型安全**: 完整的 TypeScript 支持

## 快速开始

### 1. 环境配置

```bash
# 复制环境变量模板
cp env.example .env.local

# 编辑环境变量文件，填入你的配置
# NEXT_API_KEY=your_blockberry_api_key
# DATABASE_URL=postgresql://username:password@localhost:5432/walrus_nft_db
# POLLING_INTERVAL_MINUTES=5
```

### 2. 安装依赖

```bash
npm install
```

### 3. 测试连接

```bash
# 测试数据库和API连接
node scripts/simple-test.js
```

### 4. 启动轮询服务

```bash
# 启动后台 StakedWal NFT 数据轮询
npm run nft-polling
```

### 5. 启动开发服务器

```bash
# 在另一个终端启动 Next.js 开发服务器
npm run dev
```

访问 http://localhost:3000 查看应用主页，或直接访问 http://localhost:3000/dashboard 查看数据仪表板。

## 项目结构

```
walrus_data_analysis/
├── app/                    # Next.js 13+ App Router
│   ├── page.tsx           # 主页面
│   ├── layout.tsx         # 布局组件
│   └── globals.css        # 全局样式
├── services/              # 业务服务
│   └── nftService.ts      # NFT 数据获取服务
├── scripts/               # 脚本文件
│   ├── nft-polling.ts     # TypeScript 轮询脚本
│   └── nft-polling.js     # JavaScript 轮询脚本
├── types/                 # TypeScript 类型定义
│   └── nft.ts            # NFT 相关类型
└── env.example           # 环境变量模板
```

## API 配置

项目默认配置了以下 StakedWal NFT 类型：

- **类型**: StakedWal
- **类型 ID**: `0xfdc88f7d7cf30afab2f82e8380d11ee8f70efb90e863d1de8616fae1bb09ea77::staked_wal::StakedWal`

你可以在 `scripts/nft-polling.ts` 中修改配置以添加更多类型。

## 轮询配置

- **默认轮询间隔**: 5 分钟
- **页面大小**: 50 个 NFT/页
- **重试次数**: 3 次
- **重试延迟**: 指数退避策略

## 数据结构

每个 StakedWal NFT 记录包含以下字段：

```typescript
interface WalNFTData {
  objectId: string; // NFT 唯一标识 (主键)
  owner: string; // 拥有者地址
  name: string; // NFT 名称
  walAmount: number; // WAL 数量 (已处理，去掉9位数)
  nodeId: string; // 节点 ID
  principal: string; // 原始 principal 值
  activationEpoch: number; // 激活 epoch
  createdAt: Date; // 创建时间
  updatedAt: Date; // 更新时间
}
```

## 数据处理逻辑

1. **WAL 数量提取**: 从 NFT 名称中提取 WAL 数量，例如 "Staked WAL (90000000000 FROST)" → 90
2. **重复检测**: 插入前检查 `objectId` 是否已存在，避免重复数据
3. **批量插入**: 使用事务批量插入数据，提高性能
4. **自动统计**: 通过数据库视图自动计算各种统计指标

## 脚本命令

```bash
# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 启动生产服务器
npm start

# 代码检查
npm run lint

# 启动 StakedWal NFT 数据轮询
npm run nft-polling

# 测试服务连接
node scripts/simple-test.js
```

## 环境变量

| 变量名                     | 说明                        | 必需 |
| -------------------------- | --------------------------- | ---- |
| `NEXT_API_KEY`             | Blockberry API 密钥         | ✅   |
| `DATABASE_URL`             | PostgreSQL 数据库连接字符串 | ❌   |
| `POLLING_INTERVAL_MINUTES` | 轮询间隔（分钟）            | ❌   |

## 主要功能

- ✅ PostgreSQL 数据库集成
- ✅ 数据分析仪表板
- ✅ WAL 分布统计和可视化
- ✅ 按拥有者地址查询功能
- ✅ 实时数据展示和自动刷新
- ✅ 响应式设计和现代化 UI

## 下一步计划

- [ ] 添加历史数据趋势分析
- [ ] 实现数据导出功能 (CSV/JSON)
- [ ] 添加更多图表类型 (饼图、时间序列)
- [ ] 实现数据预警和通知功能
- [ ] 添加 API 限制监控和优化
- [ ] 支持多种 NFT 类型扩展

## 技术栈

- **前端**: Next.js 14, React 18, TypeScript
- **样式**: Tailwind CSS
- **数据库**: PostgreSQL (计划中)
- **API**: Blockberry API
- **部署**: Vercel (推荐)

## 贡献

欢迎提交 Issue 和 Pull Request！

## 许可证

MIT License
