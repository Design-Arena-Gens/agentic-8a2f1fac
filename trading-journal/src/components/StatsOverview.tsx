'use client';

import { Trade } from "@/types/trade";
import { JournalStats, calculateNetPnl, calculateRMultiple } from "@/utils/tradeMetrics";

interface StatsOverviewProps {
  stats: JournalStats;
  trades: Trade[];
}

const currency = (value: number) =>
  value.toLocaleString(undefined, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  });

const percent = (value: number) =>
  `${value.toLocaleString(undefined, {
    maximumFractionDigits: 1,
  })}%`;

const formatMinutes = (value: number) => `${Math.round(value)} min`;

const SummaryTile = ({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: "positive" | "negative";
}) => (
  <div className="flex flex-col gap-1 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
    <span className="text-sm font-medium text-zinc-500">{label}</span>
    <span
      className={`text-xl font-semibold ${
        accent === "positive" ? "text-emerald-600" : accent === "negative" ? "text-rose-600" : "text-zinc-900"
      }`}
    >
      {value}
    </span>
  </div>
);

const EquityCurve = ({ points }: { points: number[] }) => {
  if (points.length < 2) {
    return (
      <div className="flex h-full min-h-[160px] items-center justify-center rounded-xl border border-dashed border-zinc-200 bg-zinc-50">
        <p className="text-sm text-zinc-500">Need at least two closed trades to show equity curve.</p>
      </div>
    );
  }

  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min || 1;

  const normalized = points.map((p, idx) => ({
    x: (idx / (points.length - 1)) * 100,
    y: 100 - ((p - min) / range) * 100,
  }));

  const pathD = normalized
    .map((point, idx) => `${idx === 0 ? "M" : "L"} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`)
    .join(" ");

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-zinc-700">Equity Curve</h3>
        <span className="text-sm text-zinc-400">Net P&amp;L (cumulative)</span>
      </div>
      <svg viewBox="0 0 100 100" className="mt-4 h-40 w-full">
        <defs>
          <linearGradient id="equityGradient" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#10b98144" />
            <stop offset="100%" stopColor="#10b98100" />
          </linearGradient>
        </defs>
        <path d={`${pathD}`} fill="none" stroke="#10b981" strokeWidth={1.75} strokeLinecap="round" />
        <path
          d={`${pathD} L 100 100 L 0 100 Z`}
          fill="url(#equityGradient)"
          stroke="none"
          opacity={0.6}
        />
      </svg>
    </div>
  );
};

const TradeQualityList = ({ trades }: { trades: Trade[] }) => {
  if (trades.length === 0) {
    return null;
  }

  const sorted = [...trades].sort((a, b) => calculateRMultiple(b) - calculateRMultiple(a)).slice(0, 3);
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
      <h3 className="text-sm font-semibold text-zinc-700">Top Trades by R-multiple</h3>
      <div className="mt-4 space-y-3">
        {sorted.map((trade) => (
          <div key={trade.id} className="flex items-start justify-between rounded-lg bg-emerald-50/60 p-3">
            <div>
              <p className="text-sm font-semibold text-emerald-700">
                {trade.symbol.toUpperCase()} · {trade.strategy}
              </p>
              <p className="text-xs text-zinc-500">
                {new Date(trade.executedAt).toLocaleDateString()} · {trade.direction}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm font-semibold text-emerald-600">{calculateRMultiple(trade).toFixed(2)}R</p>
              <p className="text-xs text-zinc-500">{currency(calculateNetPnl(trade))}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const StatsOverview = ({ stats, trades }: StatsOverviewProps) => {
  return (
    <section className="grid gap-5 lg:grid-cols-12">
      <div className="grid gap-4 lg:col-span-8 lg:grid-cols-2 xl:grid-cols-4">
        <SummaryTile label="Total Trades" value={`${stats.totalTrades}`} />
        <SummaryTile label="Win Rate" value={percent(stats.winRate)} accent={stats.winRate >= 50 ? "positive" : "negative"} />
        <SummaryTile label="Average R" value={`${stats.averageR.toFixed(2)}R`} accent={stats.averageR >= 1 ? "positive" : "negative"} />
        <SummaryTile label="Net P&L" value={currency(stats.totalNet)} accent={stats.totalNet >= 0 ? "positive" : "negative"} />
        <SummaryTile label="Expectancy" value={currency(stats.expectancy)} accent={stats.expectancy >= 0 ? "positive" : "negative"} />
        <SummaryTile label="Avg Hold" value={formatMinutes(stats.avgHoldMinutes)} />
        <SummaryTile label="Best Trade" value={stats.bestTrade ? `${stats.bestTrade.symbol} · ${stats.bestTrade.rMultiple.toFixed(2)}R` : "—"} accent="positive" />
        <SummaryTile label="Max Losing Streak" value={`${stats.streak.losses}`} accent={stats.streak.losses > 0 ? "negative" : undefined} />
      </div>
      <div className="lg:col-span-4">
        <TradeQualityList trades={trades} />
      </div>
      <div className="lg:col-span-12">
        <EquityCurve points={stats.equityCurve} />
      </div>
    </section>
  );
};

export default StatsOverview;
