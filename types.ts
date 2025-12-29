
export interface ExtractionResult {
  painPoints: string[];
  budgetSignals: string[];
  decisionCriteria: string[];
}

export interface SalesScript {
  id: string;
  title: string;
  hook: string;
  valueProp: string;
  closing: string;
  upsellOpportunity: string;
  confidence: number;
  status: 'draft' | 'minted' | 'stored';
  txHash?: string;
  rating?: number;
  useCount?: number;
}

export interface MarketTrend {
  topic: string;
  sentiment: 'bullish' | 'neutral' | 'bearish';
  impact: string;
}

export enum StorageState {
  IDLE = 'IDLE',
  ENCRYPTING = 'ENCRYPTING',
  UPLOADING = 'UPLOADING',
  VERIFIED = 'VERIFIED'
}

export interface INFTMetadata {
  tokenId: string;
  owner: string;
  performanceScore: number;
  lastUpdated: string;
}
