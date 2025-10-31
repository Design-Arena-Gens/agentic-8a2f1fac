import { Trade } from "@/types/trade";

export interface JournalStats {
  totalTrades: number;
  winRate: number;
  averageR: number;
  expectancy: number;
  totalNet: number;
  avgHoldMinutes: number;
  bestTrade?: { symbol: string; rMultiple: number; net: number };
  worstTrade?: { symbol: string; rMultiple: number; net: number };
  streak: { wins: number; losses: number };
  equityCurve: number[];
}

export const toNumber = (value?: number) => (typeof value === "number" ? value : 0);

export const calculateRiskAmount = (trade: Trade) => {
  if (trade.riskAmount > 0) {
    return trade.riskAmount;
  }
  const pointsRisked = Math.abs(trade.entryPrice - trade.stopLoss);
  const exposure = pointsRisked * trade.quantity;
  return exposure;
};

export const calculateGrossPnl = (trade: Trade) => {
  if (trade.exitPrice == null) {
    return 0;
  }
  const directionMultiplier = trade.direction === "Long" ? 1 : -1;
  const priceDifference = (trade.exitPrice - trade.entryPrice) * directionMultiplier;
  return priceDifference * trade.quantity;
};

export const calculateNetPnl = (trade: Trade) =>
  calculateGrossPnl(trade) - toNumber(trade.fees);

export const calculateRMultiple = (trade: Trade) => {
  const riskAmount = calculateRiskAmount(trade) || 1;
  const net = calculateNetPnl(trade);
  return riskAmount === 0 ? 0 : net / riskAmount;
};

const getHoldMinutes = (trade: Trade) => {
  if (!trade.closedAt) return 0;
  const start = new Date(trade.executedAt).getTime();
  const end = new Date(trade.closedAt).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return 0;
  return (end - start) / 60000;
};

export const buildEquityCurve = (trades: Trade[]) => {
  let running = 0;
  return trades
    .filter((trade) => trade.status !== "Open")
    .sort(
      (a, b) => new Date(a.closedAt ?? a.executedAt).getTime() - new Date(b.closedAt ?? b.executedAt).getTime(),
    )
    .map((trade) => {
      running += calculateNetPnl(trade);
      return running;
    });
};

export const computeStats = (trades: Trade[]): JournalStats => {
  if (trades.length === 0) {
    return {
      totalTrades: 0,
      winRate: 0,
      averageR: 0,
      expectancy: 0,
      totalNet: 0,
      avgHoldMinutes: 0,
      bestTrade: undefined,
      worstTrade: undefined,
      streak: { wins: 0, losses: 0 },
      equityCurve: [],
    };
  }

  let wins = 0;
  let losses = 0;
  let totalR = 0;
  let totalNet = 0;
  let totalHold = 0;
  let currentWinStreak = 0;
  let maxWinStreak = 0;
  let currentLossStreak = 0;
  let maxLossStreak = 0;

  let bestTrade: JournalStats["bestTrade"];
  let worstTrade: JournalStats["worstTrade"];

  trades.forEach((trade) => {
    const net = calculateNetPnl(trade);
    const rMultiple = calculateRMultiple(trade);
    totalR += rMultiple;
    totalNet += net;

    if (net > 0) {
      wins += 1;
      currentWinStreak += 1;
      maxWinStreak = Math.max(maxWinStreak, currentWinStreak);
      currentLossStreak = 0;
    } else if (net < 0) {
      losses += 1;
      currentLossStreak += 1;
      maxLossStreak = Math.max(maxLossStreak, currentLossStreak);
      currentWinStreak = 0;
    } else {
      currentWinStreak = 0;
      currentLossStreak = 0;
    }

    if (!bestTrade || rMultiple > bestTrade.rMultiple) {
      bestTrade = {
        symbol: trade.symbol.toUpperCase(),
        rMultiple,
        net,
      };
    }

    if (!worstTrade || rMultiple < worstTrade.rMultiple) {
      worstTrade = {
        symbol: trade.symbol.toUpperCase(),
        rMultiple,
        net,
      };
    }

    totalHold += getHoldMinutes(trade);
  });

  const totalClosed = wins + losses;
  const expectancy = totalClosed === 0 ? 0 : totalNet / totalClosed;

  return {
    totalTrades: trades.length,
    winRate: totalClosed === 0 ? 0 : (wins / totalClosed) * 100,
    averageR: trades.length === 0 ? 0 : totalR / trades.length,
    expectancy,
    totalNet,
    avgHoldMinutes: trades.length === 0 ? 0 : totalHold / trades.length,
    bestTrade,
    worstTrade,
    streak: { wins: maxWinStreak, losses: maxLossStreak },
    equityCurve: buildEquityCurve(trades),
  };
};
