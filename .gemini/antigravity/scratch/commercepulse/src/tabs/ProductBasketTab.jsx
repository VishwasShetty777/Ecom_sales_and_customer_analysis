import React, { useState } from 'react';
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { ArrowRight, Sparkles, Star } from 'lucide-react';
import { Card, CardHeader, EmptyState } from '../components/Card';
import { formatINR, formatNumber, formatPct } from '../utils/formatters';

export function ProductBasketTab({ productData, darkMode }) {
  const [rankMode, setRankMode] = useState('revenue'); // 'revenue' | 'profit'
  const [minLift, setMinLift] = useState(1.2);

  const { topByRevenue, topByProfit, discountImpact, associationRules } = productData;

  if (topByRevenue.length === 0) {
    return (
      <Card>
        <EmptyState />
      </Card>
    );
  }

  const displayedProducts = rankMode === 'revenue' ? topByRevenue : topByProfit;
  const filteredRules = associationRules.filter((r) => r.lift >= minLift);

  const gridStroke = darkMode ? '#1e293b' : '#f1f5f9';
  const axisStroke = darkMode ? '#94a3b8' : '#64748b';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
          Product Performance & Market Basket Analysis
        </h1>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          SKU profitability, discount margin erosion, and Apriori / FP-Growth co-purchase association rules.
        </p>
      </div>

      {/* Top Row: Top 10 Products Table + Discount Margin Impact */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader
            title={`Top 10 Products by ${rankMode === 'revenue' ? 'Gross Revenue' : 'Net Profit'}`}
            subtitle="SKU-level volume, margin % and average customer rating"
            action={
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-800">
                <button
                  onClick={() => setRankMode('revenue')}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                    rankMode === 'revenue'
                      ? 'bg-white text-indigo-600 shadow-2xs dark:bg-slate-900 dark:text-indigo-400'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Best-Selling
                </button>
                <button
                  onClick={() => setRankMode('profit')}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                    rankMode === 'profit'
                      ? 'bg-white text-emerald-600 shadow-2xs dark:bg-slate-900 dark:text-emerald-400'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Most Profitable
                </button>
              </div>
            }
          />
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                  <th className="px-4 py-2.5 font-semibold">Product</th>
                  <th className="px-4 py-2.5 font-semibold">Category</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Units</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Revenue</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Profit</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Margin</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums dark:divide-slate-800/80">
                {displayedProducts.map((p) => (
                  <tr key={p.product_name} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/30">
                    <td className="max-w-[200px] truncate px-4 py-2.5 font-medium text-slate-900 dark:text-slate-100">
                      {p.product_name}
                    </td>
                    <td className="px-4 py-2.5 text-slate-500 dark:text-slate-400">{p.category}</td>
                    <td className="px-4 py-2.5 text-right text-slate-700 dark:text-slate-300">
                      {formatNumber(p.units)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-medium whitespace-nowrap text-slate-900 dark:text-slate-100">
                      {formatINR(p.revenue)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-semibold whitespace-nowrap text-emerald-600 dark:text-emerald-400">
                      {formatINR(p.profit)}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <span
                        className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ${
                          p.marginPct >= 25
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400'
                            : 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400'
                        }`}
                      >
                        {formatPct(p.marginPct)}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <span className="inline-flex items-center gap-0.5 text-slate-700 dark:text-slate-300">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        {p.avgRating}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader
            title="Discount vs. Profit Margin"
            subtitle="Identifies discount tiers where margin erodes below target"
          />
          <div className="h-80 p-4">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={discountImpact} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis
                  dataKey="discountLabel"
                  tick={{ fontSize: 11, fill: axisStroke }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="left"
                  unit="%"
                  tick={{ fontSize: 11, fill: axisStroke }}
                  axisLine={false}
                  tickLine={false}
                  width={44}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ fontSize: 11, fill: axisStroke }}
                  axisLine={false}
                  tickLine={false}
                  width={48}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    borderColor: darkMode ? '#334155' : '#e2e8f0',
                    backgroundColor: darkMode ? '#0f172a' : '#ffffff',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar
                  yAxisId="right"
                  dataKey="orders"
                  name="Order Volume"
                  fill="#cbd5e1"
                  radius={[4, 4, 0, 0]}
                  barSize={24}
                />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="marginPct"
                  name="Profit Margin %"
                  stroke="#F43F5E"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#F43F5E' }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Frequently Bought Together — Association Rules */}
      <Card>
        <CardHeader
          title="Frequently Bought Together (Apriori / FP-Growth Rules)"
          subtitle="Co-occurring SKU pairs mined from customer daily transaction baskets"
          action={
            <div className="flex items-center gap-3">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Min Lift: <span className="font-bold text-indigo-600 tabular-nums dark:text-indigo-400">{minLift.toFixed(1)}x</span>
              </label>
              <input
                type="range"
                min="1.0"
                max="5.0"
                step="0.2"
                value={minLift}
                onChange={(e) => setMinLift(Number(e.target.value))}
                className="h-1.5 w-32 cursor-pointer accent-indigo-600"
              />
            </div>
          }
        />
        <div className="p-5">
          {filteredRules.length === 0 ? (
            <EmptyState
              title="No association rules at this Lift threshold"
              description="Lower the Minimum Lift slider to inspect weaker product affinities."
            />
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {filteredRules.slice(0, 9).map((rule) => (
                <div
                  key={rule.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/50 p-4 transition hover:border-indigo-200 hover:bg-indigo-50/20 dark:border-slate-800 dark:bg-slate-800/40 dark:hover:border-indigo-800"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                    <span className="truncate rounded-md bg-white px-2 py-1 shadow-2xs ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700">
                      {rule.antecedent}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-indigo-500" />
                    <span className="truncate rounded-md bg-white px-2 py-1 shadow-2xs ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700">
                      {rule.consequent}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-200/70 pt-3 text-center tabular-nums dark:border-slate-700/70">
                    <div>
                      <div className="text-[10px] font-medium text-slate-500 uppercase dark:text-slate-400">
                        Support
                      </div>
                      <div className="mt-0.5 text-xs font-bold text-slate-800 dark:text-slate-200">
                        {rule.supportPct}%
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] font-medium text-slate-500 uppercase dark:text-slate-400">
                        Confidence
                      </div>
                      <div className="mt-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        {rule.confidencePct}%
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] font-medium text-slate-500 uppercase dark:text-slate-400">
                        Lift Score
                      </div>
                      <div className="mt-0.5 inline-flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-indigo-400">
                        <Sparkles className="h-3 w-3" />
                        {rule.lift}x
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
