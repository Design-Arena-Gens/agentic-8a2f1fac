'use client';

import { Trade } from "@/types/trade";
import { calculateNetPnl, calculateRMultiple } from "@/utils/tradeMetrics";

interface TradeTableProps {
  trades: Trade[];
  onDelete: (id: string) => void;
}

const currency = (value: number) =>
  value.toLocaleString(undefined, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  });

const formatNumber = (value: number, fractionDigits = 2) =>
  value.toLocaleString(undefined, {
    maximumFractionDigits: fractionDigits,
    minimumFractionDigits: fractionDigits,
  });

const formatDate = (value: string) => new Date(value).toLocaleString();

export const TradeTable = ({ trades, onDelete }: TradeTableProps) => {
  if (trades.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-200 bg-white p-12 text-center text-sm text-zinc-500 shadow-sm">
        No trades logged with current filters. Start journaling to build your edge.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
      <table className="min-w-full divide-y divide-zinc-200 text-sm">
        <thead className="bg-zinc-50">
          <tr>
            {["Date", "Symbol", "Side", "Entry", "Stop", "Exit", "Size", "R Multiple", "Net P&L", "Tags", "Actions"].map(
              (header) => (
                <th key={header} scope="col" className="px-4 py-3 text-left font-semibold uppercase tracking-wide text-xs text-zinc-500">
                  {header}
                </th>
              ),
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100">
          {trades.map((trade) => {
            const net = calculateNetPnl(trade);
            const rMultiple = calculateRMultiple(trade);
            return (
              <tr key={trade.id} className="align-top">
                <td className="px-4 py-3 text-xs text-zinc-500">{formatDate(trade.executedAt)}</td>
                <td className="px-4 py-3 font-semibold text-zinc-900">{trade.symbol}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      trade.direction === "Long" ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
                    }`}
                  >
                    {trade.direction}
                  </span>
                </td>
                <td className="px-4 py-3 text-zinc-600">{formatNumber(trade.entryPrice)}</td>
                <td className="px-4 py-3 text-zinc-600">{formatNumber(trade.stopLoss)}</td>
                <td className="px-4 py-3 text-zinc-600">
                  {trade.exitPrice != null ? formatNumber(trade.exitPrice) : <span className="text-xs text-zinc-400">Open</span>}
                </td>
                <td className="px-4 py-3 text-zinc-600">{trade.quantity}</td>
                <td className={`px-4 py-3 font-semibold ${rMultiple >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                  {rMultiple.toFixed(2)}R
                </td>
                <td className={`px-4 py-3 font-semibold ${net >= 0 ? "text-emerald-600" : "text-rose-600"}`}>{currency(net)}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {trade.tags.map((tag) => (
                      <span key={tag} className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-500">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3 text-right">
                  <details className="group">
                    <summary className="cursor-pointer text-xs font-semibold text-zinc-500 transition hover:text-zinc-900">
                      Review
                    </summary>
                    <div className="mt-3 space-y-3 rounded-lg border border-zinc-200 bg-zinc-50 p-3 text-left text-xs text-zinc-600">
                      <div>
                        <p className="font-semibold uppercase text-zinc-400">Strategy</p>
                        <p className="mt-1 text-zinc-700">{trade.strategy || "—"}</p>
                        <p className="text-[11px] text-zinc-500">{trade.setup || "No setup noted."}</p>
                      </div>
                      <div>
                        <p className="font-semibold uppercase text-zinc-400">Trade Plan</p>
                        <p className="mt-1 whitespace-pre-wrap text-zinc-700">{trade.tradePlan || "—"}</p>
                      </div>
                      <div>
                        <p className="font-semibold uppercase text-zinc-400">Post-Trade Review</p>
                        <p className="mt-1 whitespace-pre-wrap text-zinc-700">{trade.executionNotes || "—"}</p>
                      </div>
                      <div>
                        <p className="font-semibold uppercase text-zinc-400">Psychology</p>
                        <p className="mt-1 whitespace-pre-wrap text-zinc-700">{trade.psychologyNotes || "—"}</p>
                        <p className="mt-1 text-[11px] text-zinc-500">
                          Emotional State: {trade.emotionalState}/5 · Confidence: {trade.confidence}/10
                        </p>
                      </div>
                      {trade.mistakes && (
                        <div>
                          <p className="font-semibold uppercase text-zinc-400">Lessons</p>
                          <p className="mt-1 whitespace-pre-wrap text-zinc-700">{trade.mistakes}</p>
                        </div>
                      )}
                      <div className="flex items-center justify-between">
                        {trade.screenshotUrl && (
                          <a
                            href={trade.screenshotUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-semibold text-zinc-900 underline underline-offset-4 hover:text-zinc-600"
                          >
                            View screenshot / recording
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => onDelete(trade.id)}
                          className="rounded-md border border-transparent bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-600 transition hover:bg-rose-100"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </details>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default TradeTable;
