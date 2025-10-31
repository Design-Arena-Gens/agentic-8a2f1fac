'use client';

import { TradeDirection, TradeStatus } from "@/types/trade";

export interface TradeFiltersState {
  query: string;
  strategy: string;
  direction: "All" | TradeDirection;
  status: "All" | TradeStatus;
  tag: string;
  from: string;
  to: string;
}

interface TradeFiltersProps {
  filters: TradeFiltersState;
  onChange: (next: TradeFiltersState) => void;
  strategies: string[];
  tags: string[];
}

const createOption = (value: string, label = value) => (
  <option key={value} value={value}>
    {label}
  </option>
);

export const TradeFilters = ({ filters, onChange, strategies, tags }: TradeFiltersProps) => {
  const update = <K extends keyof TradeFiltersState>(key: K, value: TradeFiltersState[K]) => {
    onChange({ ...filters, [key]: value });
  };

  const reset = () => {
    onChange({
      query: "",
      strategy: "All",
      direction: "All",
      status: "All",
      tag: "All",
      from: "",
      to: "",
    });
  };

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <h2 className="text-base font-semibold text-zinc-900">Trade History</h2>
        <button
          type="button"
          onClick={reset}
          className="text-sm font-medium text-zinc-500 transition hover:text-zinc-900"
        >
          Reset filters
        </button>
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-3 xl:grid-cols-6">
        <label className="flex flex-col gap-1 text-xs font-semibold uppercase text-zinc-500">
          Search
          <input
            type="search"
            value={filters.query}
            onChange={(event) => update("query", event.target.value)}
            placeholder="Symbol, notes, setup..."
            className="rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold uppercase text-zinc-500">
          Strategy
          <select
            value={filters.strategy}
            onChange={(event) => update("strategy", event.target.value)}
            className="rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none"
          >
            {createOption("All", "All strategies")}
            {strategies.map((strategy) => createOption(strategy))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold uppercase text-zinc-500">
          Direction
          <select
            value={filters.direction}
            onChange={(event) => update("direction", event.target.value as TradeFiltersState["direction"])}
            className="rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none"
          >
            {createOption("All", "All directions")}
            {createOption("Long")}
            {createOption("Short")}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold uppercase text-zinc-500">
          Status
          <select
            value={filters.status}
            onChange={(event) => update("status", event.target.value as TradeFiltersState["status"])}
            className="rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none"
          >
            {createOption("All", "All statuses")}
            {createOption("Open")}
            {createOption("Closed")}
            {createOption("Break-even", "Break-even")}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold uppercase text-zinc-500">
          Tag
          <select
            value={filters.tag}
            onChange={(event) => update("tag", event.target.value)}
            className="rounded-lg border border-zinc-200 px-3 py-2 text-sm capitalize focus:border-zinc-900 focus:outline-none"
          >
            {createOption("All", "All tags")}
            {tags.map((tag) => createOption(tag, `#${tag}`))}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="flex flex-col gap-1 text-xs font-semibold uppercase text-zinc-500">
            From
            <input
              type="date"
              value={filters.from}
              onChange={(event) => update("from", event.target.value)}
              className="rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-semibold uppercase text-zinc-500">
            To
            <input
              type="date"
              value={filters.to}
              onChange={(event) => update("to", event.target.value)}
              className="rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none"
            />
          </label>
        </div>
      </div>
    </div>
  );
};

export default TradeFilters;
