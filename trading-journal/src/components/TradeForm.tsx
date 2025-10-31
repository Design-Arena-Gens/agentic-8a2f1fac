'use client';

import { Trade, TradeDirection, TradeStatus } from "@/types/trade";
import { FormEvent, useMemo, useState } from "react";

const directionOptions: TradeDirection[] = ["Long", "Short"];
const statusOptions: TradeStatus[] = ["Open", "Closed", "Break-even"];

interface TradeFormProps {
  onSubmit: (draft: Omit<Trade, "id">) => void;
  initialTags: string[];
}

const createInitialForm = (): Omit<Trade, "id"> => {
  const timestamp = new Date().toISOString().slice(0, 16);
  return {
    executedAt: timestamp,
    closedAt: timestamp,
    symbol: "",
    market: "",
    direction: "Long",
    strategy: "",
    setup: "",
    entryPrice: 0,
    stopLoss: 0,
    targetPrice: 0,
    exitPrice: undefined,
    quantity: 0,
    fees: 0,
    riskAmount: 0,
    tags: [],
    tradePlan: "",
    executionNotes: "",
    psychologyNotes: "",
    screenshotUrl: "",
    emotionalState: 3,
    confidence: 5,
    mistakes: "",
    status: "Closed",
  };
};

export const TradeForm = ({ onSubmit, initialTags }: TradeFormProps) => {
  const [form, setForm] = useState<Omit<Trade, "id">>(createInitialForm);
  const [tagInput, setTagInput] = useState("");

  const recentTags = useMemo(() => {
    const set = new Set(initialTags);
    form.tags.forEach((tag) => set.delete(tag));
    return Array.from(set).slice(0, 10);
  }, [initialTags, form.tags]);

  const updateField = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const addTag = (tag: string) => {
    const normalized = tag.trim();
    if (!normalized) return;
    setForm((prev) => ({
      ...prev,
      tags: Array.from(new Set([...prev.tags, normalized.toLowerCase()])),
    }));
    setTagInput("");
  };

  const removeTag = (tag: string) => {
    setForm((prev) => ({ ...prev, tags: prev.tags.filter((item) => item !== tag) }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload: Omit<Trade, "id"> = {
      ...form,
      executedAt: form.executedAt || new Date().toISOString(),
      closedAt: form.status === "Closed" && form.closedAt ? form.closedAt : undefined,
      exitPrice:
        form.status === "Closed" && form.exitPrice != null && form.exitPrice !== 0 ? form.exitPrice : undefined,
      tags: form.tags.map((tag) => tag.toLowerCase()),
    };
    onSubmit(payload);
    setForm((prev) => {
      const base = createInitialForm();
      return {
        ...base,
        market: prev.market,
        strategy: prev.strategy,
        setup: prev.setup,
        direction: prev.direction,
        status: prev.status,
      };
    });
    setTagInput("");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border border-zinc-200 bg-white p-6 shadow-md">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-zinc-900">Log New Trade</h2>
          <p className="text-sm text-zinc-500">Capture every detail while it is still fresh.</p>
        </div>
        <button
          type="submit"
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-700"
        >
          Save Trade
        </button>
      </header>

      <section className="grid gap-4 md:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-xs font-semibold uppercase text-zinc-500">Execution Time</span>
          <input
            type="datetime-local"
            value={form.executedAt}
            onChange={(event) => updateField("executedAt", event.target.value)}
            className="rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-xs font-semibold uppercase text-zinc-500">Close Time</span>
          <input
            type="datetime-local"
            value={form.closedAt ?? ""}
            onChange={(event) => updateField("closedAt", event.target.value)}
            className="rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none"
            disabled={form.status !== "Closed"}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-xs font-semibold uppercase text-zinc-500">Symbol</span>
          <input
            type="text"
            value={form.symbol}
            onChange={(event) => updateField("symbol", event.target.value.toUpperCase())}
            required
            className="rounded-lg border border-zinc-200 px-3 py-2 text-sm uppercase focus:border-zinc-900 focus:outline-none"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-xs font-semibold uppercase text-zinc-500">Market / Instrument</span>
          <input
            type="text"
            value={form.market}
            onChange={(event) => updateField("market", event.target.value)}
            placeholder="Futures, Forex, Equity..."
            className="rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-xs font-semibold uppercase text-zinc-500">Strategy</span>
          <input
            type="text"
            value={form.strategy}
            onChange={(event) => updateField("strategy", event.target.value)}
            placeholder="Breakout, Mean Reversion..."
            className="rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-xs font-semibold uppercase text-zinc-500">Setup Name</span>
          <input
            type="text"
            value={form.setup}
            onChange={(event) => updateField("setup", event.target.value)}
            placeholder="Opening range breakout"
            className="rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-xs font-semibold uppercase text-zinc-500">Direction</span>
          <select
            value={form.direction}
            onChange={(event) => updateField("direction", event.target.value as TradeDirection)}
            className="rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none"
          >
            {directionOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-xs font-semibold uppercase text-zinc-500">Status</span>
          <select
            value={form.status}
            onChange={(event) => updateField("status", event.target.value as TradeStatus)}
            className="rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none"
          >
            {statusOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-xs font-semibold uppercase text-zinc-500">Entry Price</span>
          <input
            type="number"
            value={form.entryPrice}
            step="0.01"
            onChange={(event) => updateField("entryPrice", Number(event.target.value))}
            className="rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-xs font-semibold uppercase text-zinc-500">Stop Loss</span>
          <input
            type="number"
            value={form.stopLoss}
            step="0.01"
            onChange={(event) => updateField("stopLoss", Number(event.target.value))}
            className="rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-xs font-semibold uppercase text-zinc-500">Target Price</span>
          <input
            type="number"
            value={form.targetPrice}
            step="0.01"
            onChange={(event) => updateField("targetPrice", Number(event.target.value))}
            className="rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm md:col-span-2">
          <span className="text-xs font-semibold uppercase text-zinc-500">Exit Price</span>
          <input
            type="number"
            value={form.exitPrice ?? ""}
            step="0.01"
            onChange={(event) => {
              const nextValue = event.target.value;
              updateField("exitPrice", nextValue === "" ? undefined : Number(nextValue));
            }}
            disabled={form.status === "Open"}
            className="rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none disabled:cursor-not-allowed disabled:bg-zinc-100"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-xs font-semibold uppercase text-zinc-500">Quantity / Size</span>
          <input
            type="number"
            value={form.quantity}
            onChange={(event) => updateField("quantity", Number(event.target.value))}
            className="rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-xs font-semibold uppercase text-zinc-500">Fees &amp; Slippage</span>
          <input
            type="number"
            value={form.fees}
            onChange={(event) => updateField("fees", Number(event.target.value))}
            className="rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-xs font-semibold uppercase text-zinc-500">Risk Amount ($)</span>
          <input
            type="number"
            value={form.riskAmount}
            onChange={(event) => updateField("riskAmount", Number(event.target.value))}
            placeholder="Specified $ risk for this trade"
            className="rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm md:col-span-3">
          <span className="text-xs font-semibold uppercase text-zinc-500">Screenshot / Replay URL</span>
          <input
            type="url"
            value={form.screenshotUrl}
            onChange={(event) => updateField("screenshotUrl", event.target.value)}
            placeholder="https://"
            className="rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none"
          />
        </label>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="text-xs font-semibold uppercase text-zinc-500">Tags</label>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {form.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 rounded-full bg-zinc-900 px-3 py-1 text-xs font-medium text-white"
              >
                #{tag}
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  className="text-white/80 transition hover:text-white"
                >
                  ×
                </button>
              </span>
            ))}
            <input
              type="text"
              value={tagInput}
              onChange={(event) => setTagInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === ",") {
                  event.preventDefault();
                  addTag(tagInput);
                }
              }}
              placeholder="Add tag"
              className="rounded-lg border border-dashed border-zinc-300 px-3 py-1.5 text-xs focus:border-zinc-900 focus:outline-none"
            />
          </div>
          {recentTags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {recentTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => addTag(tag)}
                  className="rounded-full border border-zinc-200 bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-600 transition hover:border-zinc-400 hover:text-zinc-900"
                >
                  #{tag}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="grid grid-cols-2 gap-4">
          <label className="flex flex-col gap-2 text-xs font-semibold uppercase text-zinc-500">
            Emotional State
            <input
              type="range"
              min={1}
              max={5}
              value={form.emotionalState}
              onChange={(event) => updateField("emotionalState", Number(event.target.value))}
            />
            <span className="text-sm font-medium text-zinc-600">
              {["Calm", "Focused", "Alert", "Stressed", "Overwhelmed"][form.emotionalState - 1] ?? "Balanced"}
            </span>
          </label>
          <label className="flex flex-col gap-2 text-xs font-semibold uppercase text-zinc-500">
            Confidence (1-10)
            <input
              type="range"
              min={1}
              max={10}
              value={form.confidence}
              onChange={(event) => updateField("confidence", Number(event.target.value))}
            />
            <span className="text-sm font-medium text-zinc-600">{form.confidence}/10</span>
          </label>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <label className="flex h-full flex-col gap-2 text-sm">
          <span className="text-xs font-semibold uppercase text-zinc-500">Trade Plan</span>
          <textarea
            value={form.tradePlan}
            onChange={(event) => updateField("tradePlan", event.target.value)}
            rows={4}
            placeholder="Describe context, thesis, risk management and criteria for the trade..."
            className="flex-grow rounded-xl border border-zinc-200 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none"
          />
        </label>
        <label className="flex h-full flex-col gap-2 text-sm">
          <span className="text-xs font-semibold uppercase text-zinc-500">Post-Trade Review</span>
          <textarea
            value={form.executionNotes}
            onChange={(event) => updateField("executionNotes", event.target.value)}
            rows={4}
            placeholder="Evaluate execution quality, discipline, market conditions..."
            className="flex-grow rounded-xl border border-zinc-200 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none"
          />
        </label>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <label className="flex h-full flex-col gap-2 text-sm">
          <span className="text-xs font-semibold uppercase text-zinc-500">Psychology Notes</span>
          <textarea
            value={form.psychologyNotes}
            onChange={(event) => updateField("psychologyNotes", event.target.value)}
            rows={3}
            placeholder="Energy, sleep, emotional biases..."
            className="flex-grow rounded-xl border border-zinc-200 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none"
          />
        </label>
        <label className="flex h-full flex-col gap-2 text-sm">
          <span className="text-xs font-semibold uppercase text-zinc-500">Mistakes / Lessons</span>
          <textarea
            value={form.mistakes}
            onChange={(event) => updateField("mistakes", event.target.value)}
            rows={3}
            placeholder="Document rule breaches, improvements, future adjustments..."
            className="flex-grow rounded-xl border border-zinc-200 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none"
          />
        </label>
      </section>
    </form>
  );
};

export default TradeForm;
