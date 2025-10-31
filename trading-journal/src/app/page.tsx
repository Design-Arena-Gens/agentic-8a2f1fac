'use client';

import { useMemo, useState } from "react";
import { Trade } from "@/types/trade";
import { computeStats } from "@/utils/tradeMetrics";
import { TradeForm } from "@/components/TradeForm";
import { TradeFilters, TradeFiltersState } from "@/components/TradeFilters";
import { TradeTable } from "@/components/TradeTable";
import { StatsOverview } from "@/components/StatsOverview";
import { NotesPanel } from "@/components/NotesPanel";
import { usePersistentState } from "@/hooks/usePersistentState";

const defaultFilters: TradeFiltersState = {
  query: "",
  strategy: "All",
  direction: "All",
  status: "All",
  tag: "All",
  from: "",
  to: "",
};

const seedTrades: Trade[] = [
  {
    id: "seed-1",
    executedAt: "2024-10-01T09:37",
    closedAt: "2024-10-01T10:11",
    symbol: "NQ",
    market: "Futures",
    direction: "Long",
    strategy: "Opening Drive",
    setup: "High volume breakout of ONH",
    entryPrice: 18125.5,
    stopLoss: 18102.25,
    targetPrice: 18190.0,
    exitPrice: 18184.75,
    quantity: 2,
    fees: 8.6,
    riskAmount: 465,
    tags: ["opening-drive", "trend-day", "level-hold"],
    tradePlan:
      "Uptrend overnight with NVDS rising. Plan: wait for opening drive above ONH, risk below premarket higher low. Target morning measured move R2.",
    executionNotes:
      "Executed cleanly, partial out at 3R, trail stop behind 5-min higher lows. Good patience letting trend play.",
    psychologyNotes: "Slept 7h, energy 8/10. Felt calm and patient after pre-market prep.",
    screenshotUrl: "",
    emotionalState: 2,
    confidence: 8,
    mistakes: "Could have sized to 3 contracts per plan; review size calculator.",
    status: "Closed",
  },
  {
    id: "seed-2",
    executedAt: "2024-10-03T13:12",
    closedAt: "2024-10-03T13:49",
    symbol: "TSLA",
    market: "Equity",
    direction: "Short",
    strategy: "Mean Reversion",
    setup: "VWAP rejection post news spike",
    entryPrice: 261.4,
    stopLoss: 264.1,
    targetPrice: 252.0,
    exitPrice: 257.2,
    quantity: 150,
    fees: 21.5,
    riskAmount: 405,
    tags: ["vwap", "news", "fade"],
    tradePlan:
      "News spike unsustained, plan to fade back to VWAP with partials at 1.5R and daily pivot. Risk above spike high.",
    executionNotes:
      "Entered too early before confirmation candle, scaled in while price still above VWAP increasing stress. Took profit at 1.1R due to emotional discomfort.",
    psychologyNotes: "Felt reactive after morning small loss. Need to reset before afternoon session.",
    screenshotUrl: "",
    emotionalState: 4,
    confidence: 5,
    mistakes: "Did not wait for VWAP rejection candle; broke rule on scaling before confirmation.",
    status: "Closed",
  },
  {
    id: "seed-3",
    executedAt: "2024-10-04T15:05",
    closedAt: undefined,
    symbol: "EURUSD",
    market: "Forex",
    direction: "Long",
    strategy: "Swing Trend Continuation",
    setup: "Daily higher-low at 20 EMA",
    entryPrice: 1.0925,
    stopLoss: 1.0885,
    targetPrice: 1.104,
    exitPrice: undefined,
    quantity: 15000,
    fees: 0,
    riskAmount: 600,
    tags: ["swing", "trend-continuation"],
    tradePlan:
      "Daily uptrend intact, DXY rolling over. Enter on bullish engulfing at 20EMA, scale out at prior swing high and weekly supply.",
    executionNotes: "",
    psychologyNotes: "Confident in higher timeframe structure.",
    screenshotUrl: "",
    emotionalState: 2,
    confidence: 7,
    mistakes: "",
    status: "Open",
  },
];

const notesPlaceholder =
  "Daily focus: Execute playbook setups with full size only when alignment check is true. Review TSLA VWAP play for pattern recognition.";

export default function Home() {
  const [trades, setTrades] = usePersistentState<Trade[]>("trading-journal/trades", seedTrades);
  const [journalNotes, setJournalNotes] = usePersistentState<string>("trading-journal/notes", notesPlaceholder);
  const [filters, setFilters] = useState<TradeFiltersState>(defaultFilters);

  const stats = useMemo(() => computeStats(trades), [trades]);

  const availableTags = useMemo(() => {
    const allTags = trades.flatMap((trade) => trade.tags);
    return Array.from(new Set(allTags));
  }, [trades]);

  const strategies = useMemo(() => {
    const allStrategies = trades.map((trade) => trade.strategy).filter(Boolean);
    return Array.from(new Set(allStrategies));
  }, [trades]);

  const filteredTrades = useMemo(() => {
    return trades
      .filter((trade) => {
        const { query, strategy, direction, status, tag, from, to } = filters;
        const haystack =
          `${trade.symbol} ${trade.strategy} ${trade.setup} ${trade.tradePlan} ${trade.executionNotes} ${trade.psychologyNotes}`.toLowerCase();

        if (query && !haystack.includes(query.toLowerCase())) return false;
        if (strategy !== "All" && trade.strategy !== strategy) return false;
        if (direction !== "All" && trade.direction !== direction) return false;
        if (status !== "All" && trade.status !== status) return false;
        if (tag !== "All" && !trade.tags.includes(tag)) return false;

        if (from) {
          const fromDate = new Date(from).getTime();
          const tradeDate = new Date(trade.executedAt).getTime();
          if (tradeDate < fromDate) return false;
        }

        if (to) {
          const toDate = new Date(to).getTime();
          const tradeDate = new Date(trade.executedAt).getTime();
          if (tradeDate > toDate) return false;
        }

        return true;
      })
      .sort((a, b) => new Date(b.executedAt).getTime() - new Date(a.executedAt).getTime());
  }, [filters, trades]);

  const handleAddTrade = (draft: Omit<Trade, "id">) => {
    setTrades((current) => [
      {
        ...draft,
        id: crypto.randomUUID(),
      },
      ...current,
    ]);
  };

  const handleDelete = (id: string) => {
    setTrades((current) => current.filter((trade) => trade.id !== id));
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-10 md:px-8 lg:px-12">
        <header className="flex flex-col gap-2">
          <p className="text-sm font-medium uppercase tracking-wide text-emerald-600">Edge Builder</p>
          <h1 className="text-3xl font-semibold text-zinc-900 md:text-4xl">Trading Journal Control Center</h1>
          <p className="max-w-3xl text-sm text-zinc-600">
            Track execution, psychology, and risk in one place. Filter by strategy, calculate R multiples automatically,
            and document lessons to compound your edge.
          </p>
        </header>

        <StatsOverview stats={stats} trades={trades} />

        <section className="grid gap-6 lg:grid-cols-2">
          <TradeForm onSubmit={handleAddTrade} initialTags={availableTags} />
          <div className="space-y-6">
            <NotesPanel notes={journalNotes} onChange={setJournalNotes} />
            <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-5 text-sm text-emerald-700 shadow-sm">
              <h3 className="text-base font-semibold text-emerald-800">Process Checklist</h3>
              <ul className="mt-3 space-y-2">
                <li>• Pre-market narrative logged and confirmed with higher timeframe bias.</li>
                <li>• Risk defined before entry and order size matches plan.</li>
                <li>• Trade grades recorded immediately after exit.</li>
                <li>• Screenshot or replay link attached for visual review.</li>
              </ul>
            </div>
          </div>
        </section>

        <TradeFilters filters={filters} onChange={setFilters} strategies={strategies} tags={availableTags} />
        <TradeTable trades={filteredTrades} onDelete={handleDelete} />
      </main>
    </div>
  );
}
