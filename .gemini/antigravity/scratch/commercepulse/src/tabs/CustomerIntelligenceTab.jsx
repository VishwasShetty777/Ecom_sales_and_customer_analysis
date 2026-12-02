import React, { useState, useMemo } from 'react';
import {
  BarChart,
  Bar,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { Search } from 'lucide-react';
import { Card, CardHeader, EmptyState } from '../components/Card';
import { formatINR, formatNumber, formatPct } from '../utils/formatters';

export function CustomerIntelligenceTab({ rfmData, darkMode }) {
  const [search, setSearch] = useState('');
  const [selectedSegment, setSelectedSegment] = useState('All');

  const { segmentSummary, scatterData, vipCustomers, totalCustomers } = rfmData;

  const filteredVips = useMemo(() => {
    const q = search.trim().toLowerCase();
    return vipCustomers.filter((c) => {
      if (selectedSegment !== 'All' && c.segment !== selectedSegment) return false;
      if (!q) return true;
      return (
        c.customer_name.toLowerCase().includes(q) ||
        c.customer_id.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q)
      );
    });
  }, [vipCustomers, search, selectedSegment]);

  if (totalCustomers === 0) {
    return (
      <Card>
        <EmptyState />
      </Card>
    );
  }

  const gridStroke = darkMode ? '#1e293b' : '#f1f5f9';
  const axisStroke = darkMode ? '#94a3b8' : '#64748b';

  const scatterBySegment = segmentSummary.map((seg) => ({
    ...seg,
    points: scatterData.filter((p) => p.segment === seg.segment),
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            Customer Intelligence (RFM Segmentation)
          </h1>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Client-side quintile scoring on Recency, Frequency & Monetary value across {formatNumber(totalCustomers)} unique customers.
          </p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <CardHeader
            title="RFM Segment Distribution"
            subtitle="Customer count and revenue share per behavioral cohort"
          />
          <div className="h-80 p-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={segmentSummary} margin={{ top: 10, right: 16, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis
                  dataKey="segment"
                  interval={0}
                  tick={{ fontSize: 10, fill: axisStroke }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: axisStroke }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value, name) => [
                    name === 'count' ? `${formatNumber(value)} customers` : formatINR(value),
                    name === 'count' ? 'Customers' : 'Revenue',
                  ]}
                  contentStyle={{
                    borderRadius: '8px',
                    borderColor: darkMode ? '#334155' : '#e2e8f0',
                    backgroundColor: darkMode ? '#0f172a' : '#ffffff',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="count" radius={[4, 4, 0, 0]} barSize={36}>
                  {segmentSummary.map((entry) => (
                    <Cell key={entry.segment} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader
            title="Recency vs. Monetary Value Scatter"
            subtitle="Sampled customer distribution color-coded by RFM segment"
          />
          <div className="h-80 p-4">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 16, left: 4, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis
                  type="number"
                  dataKey="recencyDays"
                  name="Recency (Days)"
                  unit="d"
                  tick={{ fontSize: 11, fill: axisStroke }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="number"
                  dataKey="monetary"
                  name="Monetary"
                  tickFormatter={(v) => formatINR(v)}
                  tick={{ fontSize: 11, fill: axisStroke }}
                  axisLine={false}
                  tickLine={false}
                  width={68}
                />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  content={({ active, payload }) => {
                    if (!active || !payload || !payload.length) return null;
                    const p = payload[0].payload;
                    return (
                      <div
                        className={`rounded-lg border px-3 py-2 text-xs shadow-md ${
                          darkMode
                            ? 'border-slate-700 bg-slate-900 text-slate-100'
                            : 'border-slate-200 bg-white text-slate-800'
                        }`}
                      >
                        <div className="font-semibold">{p.customer_name} ({p.customer_id})</div>
                        <div className="mt-1 text-slate-500 dark:text-slate-400">
                          Segment: <span className="font-medium text-slate-900 dark:text-white">{p.segment}</span>
                        </div>
                        <div className="tabular-nums">Recency: {p.recencyDays} days</div>
                        <div className="tabular-nums">Frequency: {p.frequency} orders</div>
                        <div className="tabular-nums">Spend: {formatINR(p.monetary, { compact: false })}</div>
                      </div>
                    );
                  }}
                />
                {scatterBySegment.map((seg) => (
                  <Scatter
                    key={seg.segment}
                    name={seg.segment}
                    data={seg.points}
                    fill={seg.color}
                    fillOpacity={0.78}
                  />
                ))}
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Actionable Strategy Table */}
      <Card>
        <CardHeader
          title="RFM Cohort Strategy Matrix"
          subtitle="Behavioral benchmarks and recommended CRM retention playbooks"
        />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                <th className="px-4 py-3 font-semibold">Segment</th>
                <th className="px-4 py-3 text-right font-semibold">Customers</th>
                <th className="px-4 py-3 text-right font-semibold">Rev Share</th>
                <th className="px-4 py-3 text-right font-semibold">Avg Recency</th>
                <th className="px-4 py-3 text-right font-semibold">Avg Frequency</th>
                <th className="px-4 py-3 text-right font-semibold">Avg Spend</th>
                <th className="px-4 py-3 font-semibold">Recommended Retention Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums dark:divide-slate-800/80">
              {segmentSummary.map((s) => (
                <tr key={s.segment} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/30">
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${s.badgeClass}`}
                    >
                      {s.segment}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-slate-900 dark:text-slate-100">
                    {formatNumber(s.count)}
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-slate-700 dark:text-slate-300">
                    {formatPct(s.revenueShare)}
                  </td>
                  <td className="px-4 py-3 text-right text-slate-600 dark:text-slate-300">
                    {s.avgRecency}d
                  </td>
                  <td className="px-4 py-3 text-right text-slate-600 dark:text-slate-300">
                    {s.avgFrequency}x
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-slate-900 dark:text-slate-100">
                    {formatINR(s.avgSpend, { compact: false })}
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                    {s.action}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Searchable Top VIP Customers Table */}
      <Card>
        <CardHeader
          title="Top VIP Customers"
          subtitle="Highest lifetime monetary value customers in current filter scope"
          action={
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={selectedSegment}
                onChange={(e) => setSelectedSegment(e.target.value)}
                className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <option value="All">All Segments</option>
                {segmentSummary.map((s) => (
                  <option key={s.segment} value={s.segment}>
                    {s.segment}
                  </option>
                ))}
              </select>
              <div className="relative">
                <Search className="pointer-events-none absolute top-2 left-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name, ID, city..."
                  className="h-8 w-52 rounded-lg border border-slate-200 bg-white pr-3 pl-8 text-xs text-slate-800 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
            </div>
          }
        />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                <th className="px-4 py-2.5 font-semibold">Customer ID</th>
                <th className="px-4 py-2.5 font-semibold">Name</th>
                <th className="px-4 py-2.5 font-semibold">City</th>
                <th className="px-4 py-2.5 font-semibold">Segment</th>
                <th className="px-4 py-2.5 text-center font-semibold">RFM</th>
                <th className="px-4 py-2.5 text-right font-semibold">Recency</th>
                <th className="px-4 py-2.5 text-right font-semibold">Orders</th>
                <th className="px-4 py-2.5 text-right font-semibold">Lifetime Spend</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums dark:divide-slate-800/80">
              {filteredVips.slice(0, 15).map((c) => (
                <tr key={c.customer_id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/30">
                  <td className="px-4 py-2.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    {c.customer_id}
                  </td>
                  <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-slate-100">
                    {c.customer_name}
                  </td>
                  <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300">{c.city}</td>
                  <td className="px-4 py-2.5 text-slate-700 dark:text-slate-200">{c.segment}</td>
                  <td className="px-4 py-2.5 text-center font-mono text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                    {c.rfmScore}
                  </td>
                  <td className="px-4 py-2.5 text-right text-slate-600 dark:text-slate-300">
                    {c.recencyDays}d
                  </td>
                  <td className="px-4 py-2.5 text-right text-slate-600 dark:text-slate-300">
                    {c.frequency}
                  </td>
                  <td className="px-4 py-2.5 text-right font-semibold text-slate-900 dark:text-slate-100">
                    {formatINR(c.monetary, { compact: false })}
                  </td>
                </tr>
              ))}
              {filteredVips.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                    No VIP customers match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
