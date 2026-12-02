import React from 'react';
import { Sun, Moon, RotateCcw, Radio } from 'lucide-react';
import { CATEGORIES, REGIONS, PAYMENT_MODES } from '../data/dataEngine';
import { formatNumber } from '../utils/formatters';

export function TopHeader({
  filters,
  setFilters,
  onResetFilters,
  darkMode,
  setDarkMode,
  isStreaming,
  onToggleStream,
  filteredCount,
  totalCount,
  isCustomDataset,
}) {
  const hasActiveFilter =
    filters.dateRange !== 'all' ||
    filters.category !== 'All' ||
    filters.region !== 'All' ||
    filters.paymentMode !== 'All';

  const selectClass =
    'h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 shadow-2xs outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200';

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90">
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-3">
        {/* Global Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Date Range"
            value={filters.dateRange}
            onChange={(e) => setFilters((f) => ({ ...f, dateRange: e.target.value }))}
            className={selectClass}
          >
            <option value="all">Last 12 Months</option>
            <option value="90d">Last 90 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="7d">Last 7 Days</option>
          </select>

          <select
            aria-label="Category"
            value={filters.category}
            onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))}
            className={selectClass}
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            aria-label="Region"
            value={filters.region}
            onChange={(e) => setFilters((f) => ({ ...f, region: e.target.value }))}
            className={selectClass}
          >
            <option value="All">All Regions</option>
            {REGIONS.map((r) => (
              <option key={r} value={r}>
                {r} India
              </option>
            ))}
          </select>

          <select
            aria-label="Payment Mode"
            value={filters.paymentMode}
            onChange={(e) => setFilters((f) => ({ ...f, paymentMode: e.target.value }))}
            className={selectClass}
          >
            <option value="All">All Payment Modes</option>
            {PAYMENT_MODES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          {hasActiveFilter && (
            <button
              onClick={onResetFilters}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          )}
        </div>

        {/* Right Status & Controls */}
        <div className="flex items-center gap-2.5">
          <div className="hidden items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 tabular-nums lg:flex dark:bg-slate-800 dark:text-slate-300">
            <span>{formatNumber(filteredCount)}</span>
            <span className="text-slate-400">/</span>
            <span className="text-slate-500 dark:text-slate-400">
              {formatNumber(totalCount)} txns
            </span>
            {isCustomDataset && (
              <span className="ml-1 rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                CSV
              </span>
            )}
          </div>

          <button
            onClick={onToggleStream}
            className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition ${
              isStreaming
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
            title="Click to toggle live Kafka stream simulation"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isStreaming ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
              }`}
            />
            <Radio className="h-3.5 w-3.5" />
            <span>{isStreaming ? 'Live Stream: ON' : 'Live Stream: PAUSED'}</span>
          </button>

          <button
            onClick={() => setDarkMode(!darkMode)}
            aria-label="Toggle Dark Mode"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
