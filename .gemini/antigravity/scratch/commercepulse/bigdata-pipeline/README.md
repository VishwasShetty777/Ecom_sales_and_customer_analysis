# CommercePulse — Big Data Architecture & PySpark ETL

This directory contains the reference **PySpark ETL pipeline** (`pyspark_ecommerce_etl.py`) corresponding to the in-browser analytics engine in the CommercePulse web application.

## Architecture Overview (Lambda / Medallion Pattern)

```text
E-Commerce Events (Web/App)
        │
        ▼
Apache Kafka (Topic: orders.raw.v1, 12 Partitions)
        │
        ▼
HDFS / Parquet Data Lake (Bronze -> Silver, Snappy Compressed)
   Partitioned by: region=<zone>/order_month=<YYYY-MM>
        │
        ▼
Apache Spark 3.5 Processing (PySpark DataFrames + Windowing)
   ├── Daily_Sales_Rollup (Map -> Shuffle -> Reduce)
   ├── RFM_Aggregation_Job (ntile(5) Window Quintiles)
   └── MarketBasket_FPGrowth (Co-occurrence / Support, Confidence, Lift)
        │
        ▼
Analytics Serving Layer (CommercePulse React + Recharts UI)
```

## Key Big Data Concepts Demonstrated

1. **Volume & Velocity**:
   - Deterministic 25,000-transaction dataset in the UI paired with a simulated 1–3 events/sec Kafka stream.
   - Partitioned Parquet storage (`partitionBy("region", "order_month")`) enables predicate pushdown and minimizes disk I/O during OLAP queries.
2. **Veracity (Data Quality)**:
   - Schema enforcement (`StructType`), duplicate `order_id` removal (`dropDuplicates`), and null imputation (`fillna`) before promoting records from Bronze to Silver.
3. **MapReduce & Windowing**:
   - Distributed `groupBy` aggregations for category/regional rollups.
   - Spark `Window.orderBy(...).ntile(5)` for Recency, Frequency, and Monetary (RFM) customer segmentation into *Champions*, *Loyal Customers*, *Potential Loyalists*, *At-Risk*, and *Hibernating*.
4. **Market Basket Analysis**:
   - Daily customer-basket co-occurrence mining using Support %, Confidence %, and Lift metrics.

> **Note for Viva / Demo**: The React frontend runs 100% client-side with zero external Hadoop/Spark runtime dependencies so the demo launches reliably with `npm install && npm run dev`.
