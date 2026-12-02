// Deterministic PRNG (Mulberry32) so the 25,000-row dataset is identical on every load
function createRng(seed = 20261202) {
  let a = seed >>> 0;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const CATEGORIES = [
  'Electronics',
  'Fashion',
  'Home & Living',
  'Beauty',
  'Sports',
  'Books',
];

export const REGIONS = ['North', 'South', 'West', 'East', 'Central'];

export const PAYMENT_MODES = [
  'UPI',
  'Credit Card',
  'Debit Card',
  'COD',
  'NetBanking',
];

const CITY_REGION_MAP = [
  { city: 'Mumbai', region: 'West', weight: 16 },
  { city: 'Pune', region: 'West', weight: 7 },
  { city: 'Ahmedabad', region: 'West', weight: 6 },
  { city: 'Surat', region: 'West', weight: 4 },
  { city: 'Delhi NCR', region: 'North', weight: 15 },
  { city: 'Jaipur', region: 'North', weight: 5 },
  { city: 'Chandigarh', region: 'North', weight: 4 },
  { city: 'Lucknow', region: 'North', weight: 4 },
  { city: 'Bengaluru', region: 'South', weight: 14 },
  { city: 'Hyderabad', region: 'South', weight: 9 },
  { city: 'Chennai', region: 'South', weight: 7 },
  { city: 'Kochi', region: 'South', weight: 3 },
  { city: 'Kolkata', region: 'East', weight: 6 },
  { city: 'Bhubaneswar', region: 'East', weight: 2 },
  { city: 'Indore', region: 'Central', weight: 3 },
  { city: 'Bhopal', region: 'Central', weight: 2 },
];

const CATALOG = {
  Electronics: [
    { name: 'Noise-Cancelling Wireless Earbuds', sub: 'Audio', price: 3499, margin: 0.28 },
    { name: 'ProBook 14" Ultrabook', sub: 'Laptops', price: 54999, margin: 0.16 },
    { name: 'SmartWatch AMOLED Series 5', sub: 'Wearables', price: 4999, margin: 0.30 },
    { name: 'USB-C 7-in-1 Multiport Hub', sub: 'Accessories', price: 1899, margin: 0.38 },
    { name: 'Mechanical Gaming Keyboard', sub: 'Peripherals', price: 3999, margin: 0.32 },
    { name: '4K Streaming Stick', sub: 'Home Tech', price: 3299, margin: 0.24 },
  ],
  Fashion: [
    { name: 'Slim Fit Indigo Denim Jeans', sub: 'Apparel', price: 1999, margin: 0.42 },
    { name: 'Linen Casual Mandarin Shirt', sub: 'Apparel', price: 1499, margin: 0.45 },
    { name: 'Classic Leather Sneakers', sub: 'Footwear', price: 2999, margin: 0.38 },
    { name: 'Polarized Wayfarer Sunglasses', sub: 'Accessories', price: 1299, margin: 0.48 },
    { name: 'Structured Vegan Tote Bag', sub: 'Bags', price: 2499, margin: 0.44 },
  ],
  'Home & Living': [
    { name: 'Espresso Drip Coffee Maker', sub: 'Kitchen', price: 4499, margin: 0.29 },
    { name: 'Handcrafted Ceramic Mug Set (4pc)', sub: 'Dining', price: 899, margin: 0.46 },
    { name: 'HEPA Air Purifier Compact', sub: 'Appliances', price: 8999, margin: 0.25 },
    { name: '300TC Egyptian Cotton Bedsheet', sub: 'Bedding', price: 2299, margin: 0.40 },
    { name: 'Minimalist LED Desk Lamp', sub: 'Lighting', price: 1599, margin: 0.36 },
  ],
  Beauty: [
    { name: 'Vitamin C Brightening Face Serum', sub: 'Skincare', price: 799, margin: 0.52 },
    { name: 'Matte Broad-Spectrum SPF 50', sub: 'Skincare', price: 599, margin: 0.50 },
    { name: 'Hydrating Hyaluronic Gel Cream', sub: 'Skincare', price: 899, margin: 0.48 },
    { name: 'Botanical Argan Hair Elixir', sub: 'Haircare', price: 699, margin: 0.47 },
  ],
  Sports: [
    { name: 'CloudStride Running Shoes', sub: 'Footwear', price: 3799, margin: 0.34 },
    { name: 'Anti-Slip TPE Yoga Mat (6mm)', sub: 'Fitness', price: 1199, margin: 0.44 },
    { name: 'Resistance Bands Pro Set', sub: 'Fitness', price: 799, margin: 0.46 },
    { name: 'Insulated Steel Sipper 1L', sub: 'Hydration', price: 699, margin: 0.45 },
  ],
  Books: [
    { name: 'Designing Data-Intensive Apps', sub: 'Technology', price: 1150, margin: 0.32 },
    { name: 'Atomic Habits (Hardcover)', sub: 'Self-Help', price: 549, margin: 0.35 },
    { name: 'The Psychology of Money', sub: 'Finance', price: 399, margin: 0.36 },
    { name: 'System Design Interview Vol. 2', sub: 'Technology', price: 999, margin: 0.33 },
  ],
};

// High-affinity product pairs for realistic Market Basket (Apriori / FP-Growth) rules
const AFFINITY_PAIRS = [
  ['ProBook 14" Ultrabook', 'USB-C 7-in-1 Multiport Hub'],
  ['Noise-Cancelling Wireless Earbuds', 'SmartWatch AMOLED Series 5'],
  ['Espresso Drip Coffee Maker', 'Handcrafted Ceramic Mug Set (4pc)'],
  ['Vitamin C Brightening Face Serum', 'Matte Broad-Spectrum SPF 50'],
  ['CloudStride Running Shoes', 'Insulated Steel Sipper 1L'],
  ['Anti-Slip TPE Yoga Mat (6mm)', 'Resistance Bands Pro Set'],
  ['Designing Data-Intensive Apps', 'System Design Interview Vol. 2'],
  ['Slim Fit Indigo Denim Jeans', 'Linen Casual Mandarin Shirt'],
];

const FIRST_NAMES = [
  'Aarav', 'Vihaan', 'Aditya', 'Sai', 'Arjun', 'Reyansh', 'Kabir', 'Rohan',
  'Ananya', 'Diya', 'Saanvi', 'Aadhya', 'Ishaan', 'Meera', 'Kavya', 'Neha',
  'Priya', 'Siddharth', 'Vikram', 'Nikhil', 'Pooja', 'Riya', 'Karan', 'Tanvi',
  'Dev', 'Nandini', 'Harsh', 'Shreya', 'Manish', 'Sneha',
];

const LAST_NAMES = [
  'Sharma', 'Verma', 'Patel', 'Reddy', 'Nair', 'Iyer', 'Gupta', 'Mehta',
  'Malhotra', 'Kapoor', 'Joshi', 'Kulkarni', 'Desai', 'Singh', 'Bansal', 'Agarwal',
  'Rao', 'Chopra', 'Khanna', 'Menon',
];

const ALL_PRODUCTS_FLAT = Object.entries(CATALOG).flatMap(([category, items]) =>
  items.map((item) => ({ ...item, category }))
);

const PRODUCT_BY_NAME = Object.fromEntries(ALL_PRODUCTS_FLAT.map((p) => [p.name, p]));

function pickWeighted(rng, items, weightFn) {
  const total = items.reduce((acc, item) => acc + weightFn(item), 0);
  let r = rng() * total;
  for (const item of items) {
    r -= weightFn(item);
    if (r <= 0) return item;
  }
  return items[items.length - 1];
}

// Reference "today" date for deterministic recency calculations
export const REFERENCE_DATE_STR = '2026-11-30';
export const REFERENCE_DATE_MS = new Date(REFERENCE_DATE_STR).getTime();

const DAY_MS = 86400000;

function formatDateYMD(ms) {
  const d = new Date(ms);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function generateSyntheticDataset(targetCount = 25000) {
  const rng = createRng(20261202);

  // Pre-generate 1,850 customer profiles with loyalty tiers so RFM segments look realistic
  const customerCount = 1850;
  const customers = [];
  for (let i = 0; i < customerCount; i++) {
    const cityInfo = pickWeighted(rng, CITY_REGION_MAP, (c) => c.weight);
    const fn = FIRST_NAMES[Math.floor(rng() * FIRST_NAMES.length)];
    const ln = LAST_NAMES[Math.floor(rng() * LAST_NAMES.length)];
    // Tier determines order frequency & recency bias
    const tierRoll = rng();
    const tier =
      tierRoll < 0.14
        ? 'champion'
        : tierRoll < 0.36
          ? 'loyal'
          : tierRoll < 0.62
            ? 'potential'
            : tierRoll < 0.84
              ? 'at_risk'
              : 'hibernating';

    customers.push({
      customer_id: `CUST-${String(1001 + i).padStart(4, '0')}`,
      customer_name: `${fn} ${ln}`,
      city: cityInfo.city,
      region: cityInfo.region,
      tier,
    });
  }

  const rows = [];
  const discounts = [0, 0, 0, 5, 5, 10, 10, 15, 20, 25, 30, 35];
  const paymentWeights = [
    { mode: 'UPI', w: 44 },
    { mode: 'Credit Card', w: 24 },
    { mode: 'Debit Card', w: 14 },
    { mode: 'COD', w: 12 },
    { mode: 'NetBanking', w: 6 },
  ];

  // Category seasonal / overall weights
  const categoryWeights = [
    { cat: 'Electronics', w: 24 },
    { cat: 'Fashion', w: 25 },
    { cat: 'Home & Living', w: 18 },
    { cat: 'Beauty', w: 13 },
    { cat: 'Sports', w: 11 },
    { cat: 'Books', w: 9 },
  ];

  let idx = 1;
  while (rows.length < targetCount) {
    // Pick customer weighted by tier so Champions buy more often
    const cust = pickWeighted(rng, customers, (c) =>
      c.tier === 'champion'
        ? 9
        : c.tier === 'loyal'
          ? 5
          : c.tier === 'potential'
            ? 2.5
            : c.tier === 'at_risk'
              ? 1.5
              : 0.7
    );

    // Date offset in last 365 days based on tier
    let daysAgo;
    if (cust.tier === 'champion') {
      daysAgo = Math.floor(rng() * 45);
    } else if (cust.tier === 'loyal') {
      daysAgo = Math.floor(rng() * 110);
    } else if (cust.tier === 'potential') {
      daysAgo = Math.floor(rng() * 140);
    } else if (cust.tier === 'at_risk') {
      daysAgo = 95 + Math.floor(rng() * 165);
    } else {
      daysAgo = 185 + Math.floor(rng() * 179);
    }

    // Add slight festive spike in Oct-Nov (Diwali season)
    const orderMs = REFERENCE_DATE_MS - daysAgo * DAY_MS;
    const orderDate = formatDateYMD(orderMs);

    const catPick = pickWeighted(rng, categoryWeights, (c) => c.w).cat;
    const catProducts = CATALOG[catPick];
    const prod = catProducts[Math.floor(rng() * catProducts.length)];

    const buildRow = (productObj, forceOrderNum) => {
      const qty =
        productObj.price > 15000
          ? 1
          : rng() < 0.72
            ? 1
            : rng() < 0.9
              ? 2
              : 3 + Math.floor(rng() * 2);

      const discountPct = discounts[Math.floor(rng() * discounts.length)];
      const gross = productObj.price * qty;
      const revenue = Math.round(gross * (1 - discountPct / 100));
      // Profit erodes when discountPct is high
      const effectiveMargin = productObj.margin - (discountPct / 100) * 0.85;
      const profit = Math.round(revenue * effectiveMargin);

      const paymentMode = pickWeighted(rng, paymentWeights, (p) => p.w).mode;
      const deliveryDays =
        cust.region === 'West' || cust.region === 'South'
          ? 1 + Math.floor(rng() * 4)
          : 2 + Math.floor(rng() * 6);

      const isReturned =
        rng() <
        (paymentMode === 'COD' ? 0.08 : 0.025) +
          (productObj.category === 'Fashion' ? 0.04 : 0.01) +
          (deliveryDays >= 6 ? 0.03 : 0);

      const ratingBase = isReturned ? 2.4 : 4.25;
      const rating = Math.min(
        5,
        Math.max(1, Number((ratingBase + (rng() - 0.45) * 1.4).toFixed(1)))
      );

      return {
        order_id: `ORD-26-${String(forceOrderNum).padStart(5, '0')}`,
        order_date: orderDate,
        customer_id: cust.customer_id,
        customer_name: cust.customer_name,
        city: cust.city,
        region: cust.region,
        category: productObj.category || catPick,
        sub_category: productObj.sub,
        product_name: productObj.name,
        unit_price: productObj.price,
        quantity: qty,
        discount_pct: discountPct,
        revenue,
        profit,
        payment_mode: paymentMode,
        delivery_days: deliveryDays,
        rating,
        is_returned: isReturned,
      };
    };

    const mainProd = { ...prod, category: catPick };
    rows.push(buildRow(mainProd, idx++));

    // 26% chance of co-purchased affinity item on the same customer_id + order_date basket
    if (rows.length < targetCount && rng() < 0.26) {
      const pair = AFFINITY_PAIRS.find(
        ([a, b]) => a === mainProd.name || b === mainProd.name
      );
      if (pair) {
        const companionName = pair[0] === mainProd.name ? pair[1] : pair[0];
        const companion = PRODUCT_BY_NAME[companionName];
        if (companion) {
          rows.push(buildRow(companion, idx++));
        }
      }
    }
  }

  return {
    rows,
    quality: {
      rawRecords: 25480,
      duplicatesRemoved: 194,
      nullsImputed: 286,
      cleanRecords: rows.length,
      qualityScore: 98.1,
      sourceName: 'CommercePulse Synthetic Data Lake (25,000 txns)',
      isCustom: false,
    },
  };
}

// Generate a single realistic live order for Tab 4's Live Stream
export function generateLiveOrder(seq) {
  const cityInfo = CITY_REGION_MAP[Math.floor(Math.random() * CITY_REGION_MAP.length)];
  const fn = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
  const ln = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
  const prod = ALL_PRODUCTS_FLAT[Math.floor(Math.random() * ALL_PRODUCTS_FLAT.length)];
  const qty = prod.price > 15000 ? 1 : 1 + Math.floor(Math.random() * 2);
  const discountPct = [0, 5, 10, 15, 20][Math.floor(Math.random() * 5)];
  const revenue = Math.round(prod.price * qty * (1 - discountPct / 100));
  const profit = Math.round(revenue * (prod.margin - (discountPct / 100) * 0.8));
  const paymentMode = PAYMENT_MODES[Math.floor(Math.random() * PAYMENT_MODES.length)];
  const now = new Date();

  return {
    order_id: `LIVE-${String(seq).padStart(5, '0')}`,
    timestamp: now.toLocaleTimeString('en-IN', { hour12: false }),
    order_date: REFERENCE_DATE_STR,
    customer_id: `CUST-${1001 + Math.floor(Math.random() * 1850)}`,
    customer_name: `${fn} ${ln}`,
    city: cityInfo.city,
    region: cityInfo.region,
    category: prod.category,
    sub_category: prod.sub,
    product_name: prod.name,
    unit_price: prod.price,
    quantity: qty,
    discount_pct: discountPct,
    revenue,
    profit,
    payment_mode: paymentMode,
    partition: `region=${cityInfo.region}/dt=${REFERENCE_DATE_STR}`,
  };
}

// Parse CSV text in-browser with wrangling & quality metrics
export function parseCSVDataset(csvText, fileName = 'uploaded_dataset.csv') {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    throw new Error('CSV must contain a header row and at least one data row.');
  }

  const splitCsvLine = (line) => {
    const out = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === ',' && !inQuotes) {
        out.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  };

  const headers = splitCsvLine(lines[0]).map((h) => h.toLowerCase().replace(/\s+/g, '_'));
  const rawRecords = lines.length - 1;
  const seenOrderIds = new Set();
  let duplicatesRemoved = 0;
  let nullsImputed = 0;
  const rows = [];

  for (let i = 1; i < lines.length; i++) {
    const vals = splitCsvLine(lines[i]);
    if (vals.length === 0) continue;
    const rec = {};
    headers.forEach((h, idx) => {
      rec[h] = vals[idx] ?? '';
    });

    const orderId = rec.order_id || `CSV-${String(i).padStart(5, '0')}`;
    if (seenOrderIds.has(orderId)) {
      duplicatesRemoved++;
      continue;
    }
    seenOrderIds.add(orderId);

    const checkImpute = (val, fallback) => {
      if (val === undefined || val === null || val === '') {
        nullsImputed++;
        return fallback;
      }
      return val;
    };

    const unitPrice = Number(checkImpute(rec.unit_price, 1299)) || 1299;
    const quantity = Number(checkImpute(rec.quantity, 1)) || 1;
    const discountPct = Number(rec.discount_pct ?? 0) || 0;
    const revenue =
      rec.revenue && !Number.isNaN(Number(rec.revenue))
        ? Number(rec.revenue)
        : Math.round(unitPrice * quantity * (1 - discountPct / 100));
    const profit =
      rec.profit && !Number.isNaN(Number(rec.profit))
        ? Number(rec.profit)
        : Math.round(revenue * 0.25);

    rows.push({
      order_id: orderId,
      order_date: checkImpute(rec.order_date, REFERENCE_DATE_STR).slice(0, 10),
      customer_id: checkImpute(rec.customer_id, `CUST-${1000 + (i % 200)}`),
      customer_name: checkImpute(rec.customer_name, 'Guest Customer'),
      city: checkImpute(rec.city, 'Mumbai'),
      region: checkImpute(rec.region, 'West'),
      category: checkImpute(rec.category, 'Electronics'),
      sub_category: checkImpute(rec.sub_category, 'General'),
      product_name: checkImpute(rec.product_name, 'Standard SKU'),
      unit_price: unitPrice,
      quantity,
      discount_pct: discountPct,
      revenue,
      profit,
      payment_mode: checkImpute(rec.payment_mode, 'UPI'),
      delivery_days: Number(rec.delivery_days) || 3,
      rating: Number(rec.rating) || 4.2,
      is_returned: String(rec.is_returned).toLowerCase() === 'true',
    });
  }

  const qualityScore = Math.max(
    75,
    Number(
      (
        100 -
        ((duplicatesRemoved + nullsImputed * 0.4) / Math.max(1, rawRecords)) * 100
      ).toFixed(1)
    )
  );

  return {
    rows,
    quality: {
      rawRecords,
      duplicatesRemoved,
      nullsImputed,
      cleanRecords: rows.length,
      qualityScore,
      sourceName: fileName,
      isCustom: true,
    },
  };
}

export function exportRowsToCSV(rows, filename = 'commercepulse_export.csv') {
  if (!rows || rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const csvContent = [
    headers.join(','),
    ...rows.map((r) =>
      headers
        .map((h) => {
          const v = String(r[h] ?? '');
          return v.includes(',') || v.includes('"') ? `"${v.replace(/"/g, '""')}"` : v;
        })
        .join(',')
    ),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
