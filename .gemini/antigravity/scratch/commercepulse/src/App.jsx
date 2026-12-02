import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  generateSyntheticDataset,
  generateLiveOrder,
  parseCSVDataset,
} from './data/dataEngine';
import {
  filterTransactions,
  computeOverviewAnalytics,
  computeRFMSegments,
  computeProductAndBasket,
} from './data/analytics';
import { Sidebar } from './components/Sidebar';
import { TopHeader } from './components/TopHeader';
import { OverviewTab } from './tabs/OverviewTab';
import { CustomerIntelligenceTab } from './tabs/CustomerIntelligenceTab';
import { ProductBasketTab } from './tabs/ProductBasketTab';
import { PipelineLiveTab } from './tabs/PipelineLiveTab';
import { DataLakeTab } from './tabs/DataLakeTab';

const DEFAULT_FILTERS = {
  dateRange: 'all',
  category: 'All',
  region: 'All',
  paymentMode: 'All',
};

export function App() {
  const [dataset, setDataset] = useState(() => generateSyntheticDataset(25000));
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  // Live Stream state (Tab 4 + Header Pill)
  const [isStreaming, setIsStreaming] = useState(false);
  const [liveEvents, setLiveEvents] = useState([]);
  const [streamStats, setStreamStats] = useState({
    eventsPerSec: 0,
    liveRevenue: 0,
    totalStreamed: 0,
    activePartitions: 12,
  });
  const seqRef = useRef(10001);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    if (!isStreaming) return;
    const timer = setInterval(() => {
      const batchSize = 1 + Math.floor(Math.random() * 3); // 1–3 orders/sec
      const newOrders = [];
      let batchRev = 0;
      for (let i = 0; i < batchSize; i++) {
        const order = generateLiveOrder(seqRef.current++);
        newOrders.push(order);
        batchRev += order.revenue;
      }

      setLiveEvents((prev) => [...newOrders, ...prev].slice(0, 40));
      setStreamStats((prev) => ({
        eventsPerSec: batchSize,
        liveRevenue: prev.liveRevenue + batchRev,
        totalStreamed: prev.totalStreamed + batchSize,
        activePartitions: 12,
      }));
    }, 1000);

    return () => clearInterval(timer);
  }, [isStreaming]);

  const { filtered, prevPeriod } = useMemo(
    () => filterTransactions(dataset.rows, filters),
    [dataset.rows, filters]
  );

  const overviewAnalytics = useMemo(
    () => computeOverviewAnalytics(filtered, prevPeriod),
    [filtered, prevPeriod]
  );

  const rfmData = useMemo(() => computeRFMSegments(filtered), [filtered]);
  const productData = useMemo(() => computeProductAndBasket(filtered), [filtered]);

  const handleUploadCSV = (csvText, fileName) => {
    const parsed = parseCSVDataset(csvText, fileName);
    setDataset(parsed);
    setFilters(DEFAULT_FILTERS);
  };

  const handleResetDataset = () => {
    setDataset(generateSyntheticDataset(25000));
    setFilters(DEFAULT_FILTERS);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
        isStreaming={isStreaming}
      />

      <div
        className={`flex min-h-screen flex-col transition-all duration-200 ${
          sidebarCollapsed ? 'pl-[72px]' : 'pl-[72px] md:pl-64'
        }`}
      >
        <TopHeader
          filters={filters}
          setFilters={setFilters}
          onResetFilters={() => setFilters(DEFAULT_FILTERS)}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          isStreaming={isStreaming}
          onToggleStream={() => setIsStreaming((s) => !s)}
          filteredCount={filtered.length}
          totalCount={dataset.rows.length}
          isCustomDataset={dataset.quality.isCustom}
        />

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-6">
          {activeTab === 'overview' && (
            <OverviewTab analytics={overviewAnalytics} darkMode={darkMode} />
          )}
          {activeTab === 'customers' && (
            <CustomerIntelligenceTab rfmData={rfmData} darkMode={darkMode} />
          )}
          {activeTab === 'products' && (
            <ProductBasketTab productData={productData} darkMode={darkMode} />
          )}
          {activeTab === 'pipeline' && (
            <PipelineLiveTab
              isStreaming={isStreaming}
              onToggleStream={() => setIsStreaming((s) => !s)}
              liveEvents={liveEvents}
              streamStats={streamStats}
            />
          )}
          {activeTab === 'datalake' && (
            <DataLakeTab
              filteredRows={filtered}
              qualityMeta={dataset.quality}
              onUploadCSV={handleUploadCSV}
              onResetDataset={handleResetDataset}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
