import React, { useState, useMemo, useRef } from 'react';
import {
  UploadCloud,
  Download,
  RotateCcw,
  Search,
  CheckCircle2,
  AlertTriangle,
  FileSpreadsheet,
} from 'lucide-react';
import { Card, CardHeader } from '../components/Card';
import { formatINR, formatNumber } from '../utils/formatters';
import { exportRowsToCSV } from '../data/dataEngine';

export function DataLakeTab({
  filteredRows,
  qualityMeta,
  onUploadCSV,
  onResetDataset,
}) {
  const [dragOver, setDragOver] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const fileInputRef = useRef(null);
  const pageSize = 12;

  const handleFile = (file) => {
    if (!file) return;
    setUploadError('');
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        onUploadCSV(String(e.target.result || ''), file.name);
        setPage(1);
      } catch (err) {
        setUploadError(err.message || 'Failed to parse CSV file.');
      }
    };
    reader.readAsText(file);
  };

  const searchedRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return filteredRows;
    return filteredRows.filter(
      (r) =>
        r.order_id.toLowerCase().includes(q) ||
        r.customer_name.toLowerCase().includes(q) ||
        r.product_name.toLowerCase().includes(q) ||
        r.city.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q)
    );
  }, [filteredRows, search]);

  const totalPages = Math.max(1, Math.ceil(searchedRows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageRows = searchedRows.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            Data Lake & Quality (Veracity & CSV Ingestion)
          </h1>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Active source: <span className="font-semibold text-slate-700 dark:text-slate-200">{qualityMeta.sourceName}</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          {qualityMeta.isCustom && (
            <button
              onClick={() => {
                onResetDataset();
                setPage(1);
                setUploadError('');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset to Demo Dataset
            </button>
          )}
          <button
            onClick={() => exportRowsToCSV(searchedRows, 'commercepulse_filtered_report.csv')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700"
          >
            <Download className="h-3.5 w-3.5" />
            Export Filtered Report (CSV)
          </button>
        </div>
      </div>

      {/* Data Quality Summary Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <Card className="p-4">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Raw Records Ingested
          </div>
          <div className="mt-1.5 text-xl font-bold text-slate-900 tabular-nums dark:text-white">
            {formatNumber(qualityMeta.rawRecords)}
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Duplicates Removed
          </div>
          <div className="mt-1.5 text-xl font-bold text-amber-600 tabular-nums dark:text-amber-400">
            {formatNumber(qualityMeta.duplicatesRemoved)}
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Null Values Imputed
          </div>
          <div className="mt-1.5 text-xl font-bold text-indigo-600 tabular-nums dark:text-indigo-400">
            {formatNumber(qualityMeta.nullsImputed)}
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Clean Records Ready
          </div>
          <div className="mt-1.5 text-xl font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
            {formatNumber(qualityMeta.cleanRecords)}
          </div>
        </Card>
        <Card className="col-span-2 p-4 lg:col-span-1">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Data Quality Score
          </div>
          <div className="mt-1.5 flex items-center gap-1.5 text-xl font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
            <CheckCircle2 className="h-5 w-5" />
            {qualityMeta.qualityScore}%
          </div>
        </Card>
      </div>

      {/* Drag & Drop CSV Uploader */}
      <Card>
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
          onClick={() => fileInputRef.current?.click()}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition ${
            dragOver
              ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/30'
              : 'border-slate-200 hover:border-indigo-300 dark:border-slate-700 dark:hover:border-indigo-700'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
            <UploadCloud className="h-5 w-5" />
          </div>
          <p className="mt-2.5 text-xs font-semibold text-slate-900 dark:text-slate-100">
            Drag & drop a custom e-commerce CSV here, or click to browse
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Supports columns like order_id, order_date, customer_id, customer_name, city, region, category, product_name, unit_price, quantity, revenue, profit, payment_mode.
          </p>
          {uploadError && (
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-rose-50 px-3 py-1 text-xs font-medium text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
              <AlertTriangle className="h-3.5 w-3.5" />
              {uploadError}
            </div>
          )}
        </div>
      </Card>

      {/* Paginated Raw Transaction Preview */}
      <Card>
        <CardHeader
          title="Bronze / Silver Transaction Explorer"
          subtitle={`Showing ${formatNumber(searchedRows.length)} matching records`}
          action={
            <div className="relative">
              <Search className="pointer-events-none absolute top-2 left-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search order, SKU, city..."
                className="h-8 w-56 rounded-lg border border-slate-200 bg-white pr-3 pl-8 text-xs text-slate-800 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
          }
        />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                <th className="px-4 py-2.5 font-semibold">Order ID</th>
                <th className="px-4 py-2.5 font-semibold">Date</th>
                <th className="px-4 py-2.5 font-semibold">Customer</th>
                <th className="px-4 py-2.5 font-semibold">City</th>
                <th className="px-4 py-2.5 font-semibold">Category</th>
                <th className="px-4 py-2.5 font-semibold">Product</th>
                <th className="px-4 py-2.5 font-semibold">Payment</th>
                <th className="px-4 py-2.5 text-right font-semibold">Revenue</th>
                <th className="px-4 py-2.5 text-right font-semibold">Profit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums dark:divide-slate-800/80">
              {pageRows.map((r) => (
                <tr key={r.order_id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/30">
                  <td className="px-4 py-2.5 font-mono text-[11px] text-indigo-600 dark:text-indigo-400">
                    {r.order_id}
                  </td>
                  <td className="px-4 py-2.5 text-slate-500 dark:text-slate-400">
                    {r.order_date}
                  </td>
                  <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-slate-100">
                    {r.customer_name}
                  </td>
                  <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300">{r.city}</td>
                  <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300">{r.category}</td>
                  <td className="max-w-[180px] truncate px-4 py-2.5 text-slate-700 dark:text-slate-200">
                    {r.product_name}
                  </td>
                  <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300">
                    {r.payment_mode}
                  </td>
                  <td className="px-4 py-2.5 text-right font-semibold text-slate-900 dark:text-slate-100">
                    {formatINR(r.revenue, { compact: false })}
                  </td>
                  <td className="px-4 py-2.5 text-right font-medium text-emerald-600 dark:text-emerald-400">
                    {formatINR(r.profit, { compact: false })}
                  </td>
                </tr>
              ))}
              {pageRows.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-10 text-center text-slate-400">
                    <FileSpreadsheet className="mx-auto mb-2 h-6 w-6 opacity-50" />
                    No transactions match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <span className="tabular-nums">
            Page {safePage} of {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-md border border-slate-200 px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Previous
            </button>
            <button
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-md border border-slate-200 px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Next
            </button>
          </div>
        </div>
      </Card>
    </div>
  );
}
