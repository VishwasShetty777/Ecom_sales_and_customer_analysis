import { REFERENCE_DATE_MS } from './dataEngine.js';

const DAY_MS = 86400000;

export function filterTransactions(rows, filters) {
  const { dateRange, category, region, paymentMode } = filters;

  const daysLimit =
    dateRange === '7d'
      ? 7
      : dateRange === '30d'
        ? 30
        : dateRange === '90d'
          ? 90
          : 365;

  const currentCutoff = REFERENCE_DATE_MS - daysLimit * DAY_MS;
  const prevCutoff = REFERENCE_DATE_MS - daysLimit * 2 * DAY_MS;

  const filtered = [];
  const prevPeriod = [];

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    if (category !== 'All' && r.category !== category) continue;
    if (region !== 'All' && r.region !== region) continue;
    if (paymentMode !== 'All' && r.payment_mode !== paymentMode) continue;

    const ms = Date.parse(r.order_date);
    if (dateRange === 'all') {
      filtered.push(r);
      // Compare recent 180d vs prior 180d for "All 12M" trend context
      if (ms < REFERENCE_DATE_MS - 180 * DAY_MS) {
        prevPeriod.push(r);
      }
    } else {
      if (ms >= currentCutoff) {
        filtered.push(r);
      } else if (ms >= prevCutoff && ms < currentCutoff) {
        prevPeriod.push(r);
      }
    }
  }

  return { filtered, prevPeriod };
}

export function computeOverviewAnalytics(rows, prevRows) {
  let totalRevenue = 0;
  let totalProfit = 0;
  const uniqueCustomers = new Set();

  const monthMap = new Map();
  const catMap = new Map();
  const payMap = new Map();
  const regionMap = new Map();
  const cityMap = new Map();

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    totalRevenue += r.revenue;
    totalProfit += r.profit;
    uniqueCustomers.add(r.customer_id);

    // Month bucket YYYY-MM
    const ym = r.order_date.slice(0, 7);
    let m = monthMap.get(ym);
    if (!m) {
      m = { month: ym, revenue: 0, profit: 0, orders: 0 };
      monthMap.set(ym, m);
    }
    m.revenue += r.revenue;
    m.profit += r.profit;
    m.orders += 1;

    // Category
    let c = catMap.get(r.category);
    if (!c) {
      c = { category: r.category, revenue: 0, profit: 0, orders: 0 };
      catMap.set(r.category, c);
    }
    c.revenue += r.revenue;
    c.profit += r.profit;
    c.orders += 1;

    // Payment Mode
    let p = payMap.get(r.payment_mode);
    if (!p) {
      p = { mode: r.payment_mode, orders: 0, revenue: 0 };
      payMap.set(r.payment_mode, p);
    }
    p.orders += 1;
    p.revenue += r.revenue;

    // Region
    let reg = regionMap.get(r.region);
    if (!reg) {
      reg = { region: r.region, revenue: 0, profit: 0, orders: 0 };
      regionMap.set(r.region, reg);
    }
    reg.revenue += r.revenue;
    reg.profit += r.profit;
    reg.orders += 1;

    // City
    let ct = cityMap.get(r.city);
    if (!ct) {
      ct = { city: r.city, region: r.region, revenue: 0, orders: 0 };
      cityMap.set(r.city, ct);
    }
    ct.revenue += r.revenue;
    ct.orders += 1;
  }

  const totalOrders = rows.length;
  const aov = totalOrders > 0 ? totalRevenue / totalOrders : 0;
  const profitMargin = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;

  // Previous period comparison
  let prevRev = 0;
  let prevProf = 0;
  const prevCust = new Set();
  for (let i = 0; i < prevRows.length; i++) {
    prevRev += prevRows[i].revenue;
    prevProf += prevRows[i].profit;
    prevCust.add(prevRows[i].customer_id);
  }
  const prevOrders = prevRows.length;
  const prevAov = prevOrders > 0 ? prevRev / prevOrders : 0;
  const prevMargin = prevRev > 0 ? (prevProf / prevRev) * 100 : 0;

  const pctDelta = (curr, prev) => {
    if (!prev || prev === 0) return 0;
    return Number((((curr - prev) / prev) * 100).toFixed(1));
  };

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthlyTrend = Array.from(monthMap.values())
    .sort((a, b) => a.month.localeCompare(b.month))
    .map((m) => {
      const [yr, mo] = m.month.split('-');
      return {
        ...m,
        label: `${monthNames[Number(mo) - 1] || mo} '${yr.slice(2)}`,
      };
    });

  const categoryBreakdown = Array.from(catMap.values()).sort(
    (a, b) => b.revenue - a.revenue
  );

  const paymentBreakdown = Array.from(payMap.values())
    .sort((a, b) => b.orders - a.orders)
    .map((p) => ({
      ...p,
      share: totalOrders > 0 ? Number(((p.orders / totalOrders) * 100).toFixed(1)) : 0,
    }));

  const regionBreakdown = Array.from(regionMap.values()).sort(
    (a, b) => b.revenue - a.revenue
  );

  const topCities = Array.from(cityMap.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 6);

  return {
    kpis: {
      totalRevenue,
      totalOrders,
      aov,
      activeCustomers: uniqueCustomers.size,
      profitMargin,
      deltas: {
        revenue: pctDelta(totalRevenue, prevRev),
        orders: pctDelta(totalOrders, prevOrders),
        aov: pctDelta(aov, prevAov),
        customers: pctDelta(uniqueCustomers.size, prevCust.size),
        margin: Number((profitMargin - prevMargin).toFixed(1)),
      },
    },
    monthlyTrend,
    categoryBreakdown,
    paymentBreakdown,
    regionBreakdown,
    topCities,
  };
}

const SEGMENT_META = {
  Champions: {
    color: '#4F46E5',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800',
    action: 'Offer early-access VIP launches, exclusive loyalty perks & referral rewards.',
  },
  'Loyal Customers': {
    color: '#10B981',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
    action: 'Upsell higher-margin bundles & enroll in annual Prime-style membership.',
  },
  'Potential Loyalists': {
    color: '#0EA5E9',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800',
    action: 'Send personalized category recommendations & 10% second-order nudge.',
  },
  'At-Risk': {
    color: '#F59E0B',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
    action: 'Trigger automated win-back campaign with time-limited ₹300 voucher.',
  },
  Hibernating: {
    color: '#F43F5E',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800',
    action: 'Run low-cost reactivation email/WhatsApp drip; suppress paid retargeting.',
  },
};

export function computeRFMSegments(rows) {
  if (!rows.length) {
    return {
      segmentSummary: [],
      scatterData: [],
      vipCustomers: [],
      totalCustomers: 0,
    };
  }

  const custMap = new Map();
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const ms = Date.parse(r.order_date);
    let c = custMap.get(r.customer_id);
    if (!c) {
      c = {
        customer_id: r.customer_id,
        customer_name: r.customer_name,
        city: r.city,
        region: r.region,
        lastOrderMs: ms,
        frequency: 0,
        monetary: 0,
      };
      custMap.set(r.customer_id, c);
    }
    if (ms > c.lastOrderMs) c.lastOrderMs = ms;
    c.frequency += 1;
    c.monetary += r.revenue;
  }

  const customers = Array.from(custMap.values()).map((c) => ({
    ...c,
    recencyDays: Math.max(1, Math.round((REFERENCE_DATE_MS - c.lastOrderMs) / DAY_MS)),
  }));

  const n = customers.length;
  // Rank-based quintile scoring (1..5)
  const byRecency = [...customers].sort((a, b) => b.recencyDays - a.recencyDays); // higher days = lower R score
  const byFreq = [...customers].sort((a, b) => a.frequency - b.frequency);
  const byMon = [...customers].sort((a, b) => a.monetary - b.monetary);

  byRecency.forEach((c, idx) => {
    c.rScore = Math.min(5, Math.floor((idx / n) * 5) + 1);
  });
  byFreq.forEach((c, idx) => {
    c.fScore = Math.min(5, Math.floor((idx / n) * 5) + 1);
  });
  byMon.forEach((c, idx) => {
    c.mScore = Math.min(5, Math.floor((idx / n) * 5) + 1);
  });

  const segmentTotals = new Map(
    Object.keys(SEGMENT_META).map((seg) => [
      seg,
      {
        segment: seg,
        count: 0,
        revenue: 0,
        sumRecency: 0,
        sumFreq: 0,
        ...SEGMENT_META[seg],
      },
    ])
  );

  let totalRevenue = 0;

  for (let i = 0; i < customers.length; i++) {
    const c = customers[i];
    totalRevenue += c.monetary;
    const fmAvg = (c.fScore + c.mScore) / 2;

    let segment = 'Potential Loyalists';
    if (c.rScore >= 4 && fmAvg >= 4) {
      segment = 'Champions';
    } else if (c.rScore >= 3 && fmAvg >= 3) {
      segment = 'Loyal Customers';
    } else if (c.rScore >= 3 && fmAvg < 3) {
      segment = 'Potential Loyalists';
    } else if (c.rScore === 2 || (c.rScore === 1 && fmAvg >= 3)) {
      segment = 'At-Risk';
    } else {
      segment = 'Hibernating';
    }

    c.segment = segment;
    c.rfmScore = `${c.rScore}${c.fScore}${c.mScore}`;

    const bucket = segmentTotals.get(segment);
    bucket.count += 1;
    bucket.revenue += c.monetary;
    bucket.sumRecency += c.recencyDays;
    bucket.sumFreq += c.frequency;
  }

  const segmentSummary = Array.from(segmentTotals.values()).map((s) => ({
    segment: s.segment,
    count: s.count,
    revenue: s.revenue,
    revenueShare: totalRevenue > 0 ? Number(((s.revenue / totalRevenue) * 100).toFixed(1)) : 0,
    avgRecency: s.count > 0 ? Math.round(s.sumRecency / s.count) : 0,
    avgFrequency: s.count > 0 ? Number((s.sumFreq / s.count).toFixed(1)) : 0,
    avgSpend: s.count > 0 ? Math.round(s.revenue / s.count) : 0,
    color: s.color,
    badgeClass: s.badgeClass,
    action: s.action,
  }));

  // Sample up to 240 customers evenly for crisp ScatterPlot performance
  const step = Math.max(1, Math.floor(customers.length / 240));
  const scatterData = [];
  for (let i = 0; i < customers.length; i += step) {
    const c = customers[i];
    scatterData.push({
      customer_id: c.customer_id,
      customer_name: c.customer_name,
      recencyDays: c.recencyDays,
      monetary: c.monetary,
      frequency: c.frequency,
      segment: c.segment,
    });
  }

  const vipCustomers = [...customers]
    .sort((a, b) => b.monetary - a.monetary)
    .slice(0, 60);

  return {
    segmentSummary,
    scatterData,
    vipCustomers,
    totalCustomers: customers.length,
  };
}

export function computeProductAndBasket(rows) {
  const prodMap = new Map();
  const discountMap = new Map();
  const baskets = new Map();

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];

    // Product stats
    let p = prodMap.get(r.product_name);
    if (!p) {
      p = {
        product_name: r.product_name,
        category: r.category,
        sub_category: r.sub_category,
        units: 0,
        orders: 0,
        revenue: 0,
        profit: 0,
        ratingSum: 0,
      };
      prodMap.set(r.product_name, p);
    }
    p.units += r.quantity;
    p.orders += 1;
    p.revenue += r.revenue;
    p.profit += r.profit;
    p.ratingSum += r.rating;

    // Discount impact
    const dKey = r.discount_pct;
    let d = discountMap.get(dKey);
    if (!d) {
      d = { discountPct: dKey, orders: 0, revenue: 0, profit: 0 };
      discountMap.set(dKey, d);
    }
    d.orders += 1;
    d.revenue += r.revenue;
    d.profit += r.profit;

    // Basket grouping by customer_id + order_date
    const bKey = `${r.customer_id}|${r.order_date}`;
    let b = baskets.get(bKey);
    if (!b) {
      b = new Set();
      baskets.set(bKey, b);
    }
    b.add(r.product_name);
  }

  const products = Array.from(prodMap.values()).map((p) => ({
    ...p,
    marginPct: p.revenue > 0 ? Number(((p.profit / p.revenue) * 100).toFixed(1)) : 0,
    avgRating: p.orders > 0 ? Number((p.ratingSum / p.orders).toFixed(1)) : 0,
  }));

  const topByRevenue = [...products]
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 10);

  const topByProfit = [...products]
    .sort((a, b) => b.profit - a.profit)
    .slice(0, 10);

  const discountImpact = Array.from(discountMap.values())
    .sort((a, b) => a.discountPct - b.discountPct)
    .map((d) => ({
      discountLabel: `${d.discountPct}%`,
      discountPct: d.discountPct,
      orders: d.orders,
      marginPct: d.revenue > 0 ? Number(((d.profit / d.revenue) * 100).toFixed(1)) : 0,
      avgOrderProfit: d.orders > 0 ? Math.round(d.profit / d.orders) : 0,
    }));

  // Apriori-style pair co-occurrence
  const totalBaskets = baskets.size || 1;
  const itemCounts = new Map();
  const pairCounts = new Map();

  for (const itemsSet of baskets.values()) {
    const items = Array.from(itemsSet).sort();
    for (let i = 0; i < items.length; i++) {
      itemCounts.set(items[i], (itemCounts.get(items[i]) || 0) + 1);
      for (let j = i + 1; j < items.length; j++) {
        const pairKey = `${items[i]}|||${items[j]}`;
        pairCounts.set(pairKey, (pairCounts.get(pairKey) || 0) + 1);
      }
    }
  }

  const associationRules = [];
  for (const [pairKey, count] of pairCounts.entries()) {
    if (count < 5) continue;
    const [a, b] = pairKey.split('|||');
    const countA = itemCounts.get(a) || 1;
    const countB = itemCounts.get(b) || 1;

    const support = (count / totalBaskets) * 100;
    const confAtoB = (count / countA) * 100;
    const confBtoA = (count / countB) * 100;
    const probB = countB / totalBaskets;
    const lift = (count / countA) / probB;

    if (confAtoB >= confBtoA) {
      associationRules.push({
        id: pairKey,
        antecedent: a,
        consequent: b,
        supportPct: Number(support.toFixed(2)),
        confidencePct: Number(confAtoB.toFixed(1)),
        lift: Number(lift.toFixed(2)),
        coOccurrences: count,
      });
    } else {
      associationRules.push({
        id: pairKey,
        antecedent: b,
        consequent: a,
        supportPct: Number(support.toFixed(2)),
        confidencePct: Number(confBtoA.toFixed(1)),
        lift: Number(lift.toFixed(2)),
        coOccurrences: count,
      });
    }
  }

  associationRules.sort((a, b) => b.lift - a.lift);

  return {
    topByRevenue,
    topByProfit,
    discountImpact,
    associationRules: associationRules.slice(0, 16),
  };
}
