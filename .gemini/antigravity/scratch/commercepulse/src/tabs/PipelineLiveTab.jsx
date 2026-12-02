import React, { useState } from 'react';
import {
  Play,
  Pause,
  RefreshCw,
  ArrowRight,
  Server,
  HardDrive,
  Cpu,
  BarChart3,
  Radio,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { Card, CardHeader } from '../components/Card';
import { formatINR, formatNumber } from '../utils/formatters';

const PIPELINE_STAGES = [
  {
    id: 'events',
    title: 'E-Commerce Events',
    tech: 'Web & Mobile SDK',
    metric: 'JSON / Avro Payloads',
    desc: 'Captures checkout, cart, payment, and delivery telemetry in real time.',
    icon: Radio,
  },
  {
    id: 'kafka',
    title: 'Kafka Stream Ingestion',
    tech: 'Topic: orders.raw.v1',
    metric: '12 Partitions · 3x Rep',
    desc: 'Buffers high-velocity event bursts with sub-15ms producer-to-broker latency.',
    icon: Server,
  },
  {
    id: 'lake',
    title: 'HDFS / Parquet Data Lake',
    tech: 'Snappy Columnar',
    metric: 'Partitioned by region/dt',
    desc: 'Stores immutable append-only bronze/silver tables with predicate pushdown.',
    icon: HardDrive,
  },
  {
    id: 'spark',
    title: 'Apache Spark Processing',
    tech: 'PySpark 3.5 + DAG',
    metric: 'Map -> Shuffle -> Reduce',
    desc: 'Executes distributed RFM quintile scoring, FP-Growth, and OLAP rollups.',
    icon: Cpu,
  },
  {
    id: 'serving',
    title: 'Analytics Serving Layer',
    tech: 'CommercePulse UI',
    metric: '60fps In-Memory OLAP',
    desc: 'Serves pre-aggregated marts and live stream metrics to executive dashboards.',
    icon: BarChart3,
  },
];

const INITIAL_JOBS = [
  {
    id: 'JOB-841',
    name: 'Daily_Sales_Rollup',
    stage: 'Completed',
    partitions: 24,
    shuffleReadMB: 142.8,
    shuffleWriteMB: 38.4,
    execMs: 1840,
    lastRun: '2 mins ago',
  },
  {
    id: 'JOB-842',
    name: 'RFM_Aggregation_Job',
    stage: 'Completed',
    partitions: 16,
    shuffleReadMB: 96.2,
    shuffleWriteMB: 21.7,
    execMs: 1420,
    lastRun: '5 mins ago',
  },
  {
    id: 'JOB-843',
    name: 'MarketBasket_FPGrowth',
    stage: 'Completed',
    partitions: 32,
    shuffleReadMB: 218.5,
    shuffleWriteMB: 64.1,
    execMs: 2690,
    lastRun: '12 mins ago',
  },
  {
    id: 'JOB-844',
    name: 'Parquet_Compaction_Job',
    stage: 'Completed',
    partitions: 12,
    shuffleReadMB: 310.0,
    shuffleWriteMB: 185.4,
    execMs: 2150,
    lastRun: '28 mins ago',
  },
];

export function PipelineLiveTab({
  isStreaming,
  onToggleStream,
  liveEvents,
  streamStats,
}) {
  const [selectedStage, setSelectedStage] = useState(PIPELINE_STAGES[3]);
  const [jobs, setJobs] = useState(INITIAL_JOBS);
  const [sparkPhase, setSparkPhase] = useState(null); // null | 'Map' | 'Shuffle' | 'Reduce'
  const [sparkProgress, setSparkProgress] = useState(0);

  const handleRerunSpark = () => {
    if (sparkPhase) return;
    setSparkPhase('Map');
    setSparkProgress(22);

    setTimeout(() => {
      setSparkPhase('Shuffle');
      setSparkProgress(64);
    }, 650);

    setTimeout(() => {
      setSparkPhase('Reduce');
      setSparkProgress(92);
    }, 1350);

    setTimeout(() => {
      setSparkPhase(null);
      setSparkProgress(100);
      setJobs((prev) =>
        prev.map((j, idx) =>
          idx === 0
            ? {
                ...j,
                execMs: 1520 + Math.floor(Math.random() * 450),
                lastRun: 'Just now',
              }
            : j
        )
      );
    }, 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            Big Data Pipeline & Live Stream
          </h1>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Lambda-style ingestion, Parquet data lake partitioning, and Spark MapReduce job execution monitor.
          </p>
        </div>

        <button
          onClick={onToggleStream}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold text-white shadow-xs transition ${
            isStreaming
              ? 'bg-amber-600 hover:bg-amber-700'
              : 'bg-indigo-600 hover:bg-indigo-700'
          }`}
        >
          {isStreaming ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          {isStreaming ? 'Pause Live Order Stream' : 'Start Live Order Stream'}
        </button>
      </div>

      {/* 5-Stage Big Data Architecture Flow */}
      <Card>
        <CardHeader
          title="5-Stage Big Data Architecture Flow"
          subtitle="Click any stage to inspect cluster topology, storage format, and processing semantics"
        />
        <div className="p-5">
          <div className="flex flex-col items-stretch gap-3 lg:flex-row lg:items-center">
            {PIPELINE_STAGES.map((stage, idx) => {
              const Icon = stage.icon;
              const isSelected = selectedStage.id === stage.id;
              return (
                <React.Fragment key={stage.id}>
                  <button
                    onClick={() => setSelectedStage(stage)}
                    className={`flex flex-1 flex-col items-start rounded-xl border p-3.5 text-left transition ${
                      isSelected
                        ? 'border-indigo-500 bg-indigo-50/70 ring-2 ring-indigo-500/20 dark:border-indigo-500 dark:bg-indigo-950/50'
                        : 'border-slate-200 bg-slate-50/60 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-800/40'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                          isSelected
                            ? 'bg-indigo-600 text-white'
                            : 'bg-white text-slate-600 shadow-2xs dark:bg-slate-900 dark:text-slate-300'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <span className="text-[10px] font-semibold text-slate-400">
                        STAGE 0{idx + 1}
                      </span>
                    </div>
                    <div className="mt-2.5 text-xs font-bold text-slate-900 dark:text-white">
                      {stage.title}
                    </div>
                    <div className="mt-0.5 text-[11px] font-medium text-indigo-600 dark:text-indigo-400">
                      {stage.tech}
                    </div>
                    <div className="mt-1 text-[10px] text-slate-500 dark:text-slate-400">
                      {stage.metric}
                    </div>
                  </button>

                  {idx < PIPELINE_STAGES.length - 1 && (
                    <div className="hidden shrink-0 items-center justify-center lg:flex">
                      <ArrowRight
                        className={`h-4 w-4 ${
                          isStreaming
                            ? 'animate-flow text-emerald-500'
                            : 'text-slate-300 dark:text-slate-600'
                        }`}
                      />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>

          <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300">
            <span className="font-semibold text-slate-900 dark:text-white">
              {selectedStage.title}:{' '}
            </span>
            {selectedStage.desc}
          </div>
        </div>
      </Card>

      {/* Live Stream Metrics + Event Feed */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Stream Throughput
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
              {isStreaming ? streamStats.eventsPerSec : 0}
            </span>
            <span className="text-xs text-slate-500">events / sec</span>
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Live Revenue Tick (Session)
          </div>
          <div className="mt-1.5 text-2xl font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
            {formatINR(streamStats.liveRevenue, { compact: false })}
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Active Kafka / Parquet Partitions
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-indigo-600 tabular-nums dark:text-indigo-400">
              {streamStats.activePartitions}
            </span>
            <span className="text-xs text-slate-500">
              ({formatNumber(streamStats.totalStreamed)} streamed)
            </span>
          </div>
        </Card>
      </div>

      {/* Live Feed + Spark Job Monitor */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <CardHeader
            title="Live Kafka Order Feed"
            subtitle={
              isStreaming
                ? 'Streaming 1–3 simulated checkout events per second'
                : 'Stream paused — click Start Live Order Stream to resume'
            }
          />
          <div className="max-h-80 overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-slate-50 dark:bg-slate-800">
                <tr className="border-b border-slate-100 text-slate-500 dark:border-slate-700 dark:text-slate-400">
                  <th className="px-4 py-2 font-semibold">Order ID</th>
                  <th className="px-4 py-2 font-semibold">Time</th>
                  <th className="px-4 py-2 font-semibold">Product</th>
                  <th className="px-4 py-2 font-semibold">Partition</th>
                  <th className="px-4 py-2 text-right font-semibold">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums dark:divide-slate-800/80">
                {liveEvents.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-slate-400">
                      No live events yet. Click "Start Live Order Stream" above.
                    </td>
                  </tr>
                ) : (
                  liveEvents.map((ev) => (
                    <tr key={ev.order_id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                      <td className="px-4 py-2 font-mono text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                        {ev.order_id}
                      </td>
                      <td className="px-4 py-2 text-slate-500 dark:text-slate-400">
                        {ev.timestamp}
                      </td>
                      <td className="max-w-[150px] truncate px-4 py-2 font-medium text-slate-800 dark:text-slate-200">
                        {ev.product_name}
                      </td>
                      <td className="px-4 py-2 font-mono text-[10px] text-slate-500 dark:text-slate-400">
                        {ev.partition}
                      </td>
                      <td className="px-4 py-2 text-right font-semibold text-emerald-600 dark:text-emerald-400">
                        {formatINR(ev.revenue, { compact: false })}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader
            title="Spark / MapReduce Job Monitor"
            subtitle="Recent batch DAG executions and shuffle telemetry"
            action={
              <button
                onClick={handleRerunSpark}
                disabled={Boolean(sparkPhase)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 disabled:opacity-60 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300"
              >
                {sparkPhase ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" />
                )}
                {sparkPhase ? `Running: ${sparkPhase}...` : 'Re-run Spark Batch Job'}
              </button>
            }
          />
          {sparkPhase && (
            <div className="border-b border-slate-100 bg-indigo-50/50 px-5 py-3 dark:border-slate-800 dark:bg-indigo-950/30">
              <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                <span>Executing Stage: {sparkPhase}</span>
                <span className="tabular-nums">{sparkProgress}%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-indigo-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-indigo-600 transition-all duration-500"
                  style={{ width: `${sparkProgress}%` }}
                />
              </div>
            </div>
          )}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                  <th className="px-4 py-2.5 font-semibold">Job Name</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Partitions</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Shuffle R/W</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Duration</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums dark:divide-slate-800/80">
                {jobs.map((j) => (
                  <tr key={j.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/30">
                    <td className="px-4 py-3">
                      <div className="font-mono text-[11px] font-semibold text-slate-900 dark:text-slate-100">
                        {j.name}
                      </div>
                      <div className="text-[10px] text-slate-400">{j.lastRun}</div>
                    </td>
                    <td className="px-4 py-3 text-right text-slate-700 dark:text-slate-300">
                      {j.partitions}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-600 dark:text-slate-300">
                      {j.shuffleReadMB} / {j.shuffleWriteMB} MB
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-slate-900 dark:text-slate-100">
                      {formatNumber(j.execMs)} ms
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                        <CheckCircle2 className="h-3 w-3" />
                        {j.stage}
                      </span>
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
