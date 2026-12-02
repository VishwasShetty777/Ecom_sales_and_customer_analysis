import React from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import {
  IndianRupee,
  ShoppingCart,
  TrendingUp,
  Users,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { Card, CardHeader, EmptyState } from '../components/Card';
import { formatINR, formatNumber, formatPct } from '../utils/formatters';

const PAYMENT_COLORS = ['#4F46E5', '#10B981', '#0EA5E9', '#F59E0B', '#64748B'];

function KPICard({ title, value, delta, deltaSuffix = 'vs prev period', subtext, icon: Icon, accent = 'indigo' }) {
  const isPositive = delta >= 0;
  const accentBg = {
    indigo: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400',
    emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400',
    slate: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  }[accent];

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{title}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white">
            {value}
          </p>
        </div>
        <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${accentBg}`}>
          <Icon className="h-4 w-4" />
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2 text-xs">
        <span
          className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-semibold tabular-nums ${
            isPositive
              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-400'
              : 'bg-rose-50 text-rose-700 dark:bg-rose-950/70 dark:text-rose-400'
          }`}
        >
          {isPositive ? (
            <ArrowUpRight className="h-3 w-3" />
          ) : (
            <ArrowDownRight className="h-3 w-3" />
          )}
          {isPositive ? '+' : ''}
          {delta}%
        </span>
        <span className="text-slate-400 dark:text-slate-500">{subtext || deltaSuffix}</span>
      </div>
    </Card>
  );
}

function CustomChartTooltip({ active, payload, label, darkMode }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div
      className={`rounded-lg border px-3 py-2 text-xs shadow-md ${
        darkMode
          ? 'border-slate-700 bg-slate-900 text-slate-100'
          : 'border-slate-200 bg-white text-slate-800'
      }`}
    >
      <div className="mb-1.5 font-semibold">{label}</div>
      {payload.map((entry, idx) => (
        <div key={idx} className="flex items-center justify-between gap-4 py-0.5 tabular-nums">
          <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            {entry.name}
          </span>
          <span className="font-semibold">
            {entry.name.toLowerCase().includes('order')
              ? formatNumber(entry.value)
              : formatINR(entry.value)}
          </span>
        </div>
      ))}
    </div>
  );
}

export function OverviewTab({ analytics, darkMode }) {
  const { kpis, monthlyTrend, categoryBreakdown, paymentBreakdown, regionBreakdown, topCities } =
    analytics;

  if (kpis.totalOrders === 0) {
    return (
      <Card>
        <EmptyState />
      </Card>
    );
  }

  const gridStroke = darkMode ? '#1e293b' : '#f1f5f9';
  const axisStroke = darkMode ? '#94a3b8' : '#64748b';

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
          Executive Sales Overview
        </h1>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Aggregated multi-dimensional OLAP metrics across revenue, order velocity, category margins, and payment channels.
        </p>
      </div>

      {/* Top Row: 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KPICard
          title="Total Revenue"
          value={formatINR(kpis.totalRevenue)}
          delta={kpis.deltas.revenue}
          icon={IndianRupee}
          accent="indigo"
        />
        <KPICard
          title="Total Orders Processed"
          value={formatNumber(kpis.totalOrders)}
          delta={kpis.deltas.orders}
          icon={ShoppingCart}
          accent="emerald"
        />
        <KPICard
          title="Average Order Value (AOV)"
          value={formatINR(kpis.aov, { compact: false })}
          delta={kpis.deltas.aov}
          icon={TrendingUp}
          accent="amber"
        />
        <KPICard
          title="Active Customers & Net Margin"
          value={`${formatNumber(kpis.activeCustomers)} · ${formatPct(kpis.profitMargin)}`}
          delta={kpis.deltas.margin}
          subtext="pts margin vs prev period"
          icon={Users}
          accent="slate"
        />
      </div>

      {/* Row 2: Monthly Revenue & Order Volume + Category Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader
            title="Monthly Revenue & Order Volume"
            subtitle="Dual-axis time-series rollup across selected period"
          />
          <div className="h-80 p-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyTrend} margin={{ top: 10, right: 16, left: 4, bottom: 0 }}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: axisStroke }} axisLine={false} tickLine={false} />
                <YAxis
                  yAxisId="left"
                  tickFormatter={(v) => formatINR(v)}
                  tick={{ fontSize: 11, fill: axisStroke }}
                  axisLine={false}
                  tickLine={false}
                  width={72}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tickFormatter={(v) => formatNumber(v)}
                  tick={{ fontSize: 11, fill: axisStroke }}
                  axisLine={false}
                  tickLine={false}
                  width={48}
                />
                <Tooltip content={<CustomChartTooltip darkMode={darkMode} />} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue"
                  stroke="#4F46E5"
                  strokeWidth={2}
                  fill="url(#revGrad)"
                />
                <Area
                  yAxisId="right"
                  type="monotone"
                  dataKey="orders"
                  name="Orders"
                  stroke="#10B981"
                  strokeWidth={2}
                  fill="transparent"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader
            title="Revenue & Profit by Category"
            subtitle="Gross revenue vs net profit contribution"
          />
          <div className="h-80 p-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categoryBreakdown}
                layout="vertical"
                margin={{ top: 4, right: 28, left: 8, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} horizontal={false} />
                <XAxis
                  type="number"
                  tickFormatter={(v) => formatINR(v)}
                  tick={{ fontSize: 11, fill: axisStroke }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="category"
                  tick={{ fontSize: 11, fill: axisStroke }}
                  axisLine={false}
                  tickLine={false}
                  width={95}
                />
                <Tooltip content={<CustomChartTooltip darkMode={darkMode} />} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="revenue" name="Revenue" fill="#4F46E5" radius={[0, 4, 4, 0]} barSize={12} />
                <Bar dataKey="profit" name="Net Profit" fill="#10B981" radius={[0, 4, 4, 0]} barSize={12} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Row 3: Payment Mode Donut + Regional Sales + Top Cities */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-4">
          <CardHeader
            title="Payment Mode Distribution"
            subtitle="Transaction share by payment rail"
          />
          <div className="h-72 p-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={paymentBreakdown}
                  dataKey="orders"
                  nameKey="mode"
                  cx="50%"
                  cy="45%"
                  innerRadius={56}
                  outerRadius={84}
                  paddingAngle={3}
                >
                  {paymentBreakdown.map((entry, idx) => (
                    <Cell key={entry.mode} fill={PAYMENT_COLORS[idx % PAYMENT_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name) => [`${formatNumber(value)} orders`, name]}
                  contentStyle={{
                    borderRadius: '8px',
                    borderColor: darkMode ? '#334155' : '#e2e8f0',
                    backgroundColor: darkMode ? '#0f172a' : '#ffffff',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader
            title="Regional Sales Performance"
            subtitle="Revenue across Indian geographic zones"
          />
          <div className="h-72 p-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={regionBreakdown} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="region" tick={{ fontSize: 11, fill: axisStroke }} axisLine={false} tickLine={false} />
                <YAxis
                  tickFormatter={(v) => formatINR(v)}
                  tick={{ fontSize: 11, fill: axisStroke }}
                  axisLine={false}
                  tickLine={false}
                  width={68}
                />
                <Tooltip content={<CustomChartTooltip darkMode={darkMode} />} />
                <Bar dataKey="revenue" name="Revenue" fill="#4F46E5" radius={[4, 4, 0, 0]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader
            title="Top Performing Cities"
            subtitle="Highest grossing urban hubs"
          />
          <div className="overflow-x-auto p-2">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="px-3 py-2 font-medium">City</th>
                  <th className="px-3 py-2 font-medium">Region</th>
                  <th className="px-3 py-2 text-right font-medium">Orders</th>
                  <th className="px-3 py-2 text-right font-medium">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums dark:divide-slate-800/70">
                {topCities.map((c) => (
                  <tr key={c.city} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-3 py-2.5 font-medium text-slate-900 dark:text-slate-100">
                      {c.city}
                    </td>
                    <td className="px-3 py-2.5 text-slate-500 dark:text-slate-400">{c.region}</td>
                    <td className="px-3 py-2.5 text-right text-slate-600 dark:text-slate-300">
                      {formatNumber(c.orders)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-semibold text-slate-900 dark:text-slate-100">
                      {formatINR(c.revenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
