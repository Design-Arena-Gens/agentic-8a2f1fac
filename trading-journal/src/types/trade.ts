export type TradeDirection = "Long" | "Short";

export type TradeStatus = "Open" | "Closed" | "Break-even";

export interface Trade {
  id: string;
  executedAt: string;
  closedAt?: string;
  symbol: string;
  market: string;
  direction: TradeDirection;
  strategy: string;
  setup: string;
  entryPrice: number;
  stopLoss: number;
  targetPrice: number;
  exitPrice?: number;
  quantity: number;
  fees: number;
  riskAmount: number;
  tags: string[];
  tradePlan: string;
  executionNotes: string;
  psychologyNotes: string;
  screenshotUrl?: string;
  emotionalState: number;
  confidence: number;
  mistakes: string;
  status: TradeStatus;
}
