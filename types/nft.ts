// StakedWal NFT数据类型定义 (Based on actual API response)
export interface StakedWalNFT {
  objectType: string;
  id: string; // NFT 唯一标识
  objectName: string; // NFT 名称
  imgUrl: string;
  version: number;
  ownerAddress: string; // 拥有者地址
  ownerType: string;
  ownerName: null | string;
  ownerImg: null | string;
  ownerSecurityMessage: null | string;
  securityMessage: null | string;
  latestTx: string;
  createTimestamp: number;
}

// 数据库存储的数据结构
export interface WalNFTData {
  objectId: string; // 主键ID
  owner: string; // owner.AddressOwner
  name: string; // display.data.name
  walAmount: number; // 从name中提取的WAL数量（去掉9位数）
  nodeId: string; // content.fields.node_id
  principal: string; // content.fields.principal
  activationEpoch: number; // content.fields.activation_epoch
  createdAt: Date;
  updatedAt: Date;
}

// Blockberry API响应类型
export interface BlockberryStakedWalResponse {
  content: StakedWalNFT[]; // Actual data is in 'content' field
  pageable: any;
  size: number;
  number: number;
  sort: any;
  numberOfElements: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

export interface PollingConfig {
  collectionId: string;
  pageSize: number;
  intervalMinutes: number;
  maxRetries: number;
}
