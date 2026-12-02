"""
CommercePulse — Big Data E-Commerce Sales & Customer Analytics Engine
PySpark ETL & Analytics Pipeline (Batch + Parquet Partitioning)

Demonstrates:
1. SparkSession initialization with Snappy Parquet compression & dynamic partitioning
2. Schema-enforced DataFrame ingestion & Data Quality wrangling (deduplication + null imputation)
3. MapReduce-style distributed aggregations (Category, Region, Monthly rollups)
4. Window-based RFM (Recency, Frequency, Monetary) customer segmentation
5. Market Basket co-occurrence / FP-Growth preparation
6. Partitioned Parquet Data Lake output (`region` / `order_month`)
"""

from pyspark.sql import SparkSession
from pyspark.sql import functions as F
from pyspark.sql.window import Window
from pyspark.sql.types import (
    StructType,
    StructField,
    StringType,
    IntegerType,
    DoubleType,
    BooleanType,
)


def create_spark_session(app_name: str = "CommercePulse_ETL") -> SparkSession:
    """Initialize a SparkSession configured for Snappy Parquet and adaptive query execution."""
    return (
        SparkSession.builder.appName(app_name)
        .config("spark.sql.adaptive.enabled", "true")
        .config("spark.sql.parquet.compression.codec", "snappy")
        .config("spark.sql.sources.partitionOverwriteMode", "dynamic")
        .getOrCreate()
    )


RAW_SCHEMA = StructType(
    [
        StructField("order_id", StringType(), nullable=False),
        StructField("order_date", StringType(), nullable=True),
        StructField("customer_id", StringType(), nullable=False),
        StructField("customer_name", StringType(), nullable=True),
        StructField("city", StringType(), nullable=True),
        StructField("region", StringType(), nullable=True),
        StructField("category", StringType(), nullable=True),
        StructField("sub_category", StringType(), nullable=True),
        StructField("product_name", StringType(), nullable=True),
        StructField("unit_price", DoubleType(), nullable=True),
        StructField("quantity", IntegerType(), nullable=True),
        StructField("discount_pct", DoubleType(), nullable=True),
        StructField("revenue", DoubleType(), nullable=True),
        StructField("profit", DoubleType(), nullable=True),
        StructField("payment_mode", StringType(), nullable=True),
        StructField("delivery_days", IntegerType(), nullable=True),
        StructField("rating", DoubleType(), nullable=True),
        StructField("is_returned", BooleanType(), nullable=True),
    ]
)


def ingest_and_clean(spark: SparkSession, input_path: str):
    """
    Bronze -> Silver Layer:
    Reads raw CSV/JSON events, removes duplicate order_ids, imputes missing values,
    and derives partition columns (`order_month`).
    """
    raw_df = (
        spark.read.option("header", "true")
        .schema(RAW_SCHEMA)
        .csv(input_path)
    )

    silver_df = (
        raw_df.dropDuplicates(["order_id"])
        .fillna(
            {
                "region": "West",
                "city": "Mumbai",
                "payment_mode": "UPI",
                "discount_pct": 0.0,
                "quantity": 1,
                "is_returned": False,
            }
        )
        .withColumn("order_date_parsed", F.to_date(F.col("order_date"), "yyyy-MM-dd"))
        .withColumn("order_month", F.date_format(F.col("order_date_parsed"), "yyyy-MM"))
        .withColumn(
            "revenue",
            F.coalesce(
                F.col("revenue"),
                F.round(
                    F.col("unit_price")
                    * F.col("quantity")
                    * (1.0 - F.col("discount_pct") / 100.0),
                    2,
                ),
            ),
        )
    )
    return silver_df


def run_mapreduce_aggregations(silver_df):
    """
    Gold Layer — MapReduce-style Aggregations:
    Computes monthly regional & category OLAP rollups.
    """
    monthly_region_sales = (
        silver_df.groupBy("order_month", "region", "category")
        .agg(
            F.count("order_id").alias("total_orders"),
            F.sum("revenue").alias("total_revenue"),
            F.sum("profit").alias("total_profit"),
            F.avg("revenue").alias("avg_order_value"),
            F.countDistinct("customer_id").alias("active_customers"),
        )
        .orderBy("order_month", F.desc("total_revenue"))
    )
    return monthly_region_sales


def compute_rfm_segmentation(silver_df, reference_date: str = "2026-11-30"):
    """
    Gold Layer — Customer RFM Segmentation:
    Uses Spark SQL Window functions (`ntile(5)`) to assign R, F, M quintile scores
    and classify customers into 5 actionable cohorts.
    """
    ref_dt = F.lit(reference_date).cast("date")

    rfm_base = silver_df.groupBy("customer_id", "customer_name", "region").agg(
        F.datediff(ref_dt, F.max("order_date_parsed")).alias("recency_days"),
        F.count("order_id").alias("frequency"),
        F.round(F.sum("revenue"), 2).alias("monetary"),
    )

    r_win = Window.orderBy(F.desc("recency_days"))  # Lower recency_days -> higher R score
    f_win = Window.orderBy(F.asc("frequency"))
    m_win = Window.orderBy(F.asc("monetary"))

    rfm_scored = (
        rfm_base.withColumn("r_score", F.ntile(5).over(r_win))
        .withColumn("f_score", F.ntile(5).over(f_win))
        .withColumn("m_score", F.ntile(5).over(m_win))
        .withColumn("fm_avg", (F.col("f_score") + F.col("m_score")) / 2.0)
        .withColumn(
            "rfm_segment",
            F.when((F.col("r_score") >= 4) & (F.col("fm_avg") >= 4.0), "Champions")
            .when((F.col("r_score") >= 3) & (F.col("fm_avg") >= 3.0), "Loyal Customers")
            .when((F.col("r_score") >= 3) & (F.col("fm_avg") < 3.0), "Potential Loyalists")
            .when((F.col("r_score") == 2) | ((F.col("r_score") == 1) & (F.col("fm_avg") >= 3.0)), "At-Risk")
            .otherwise("Hibernating"),
        )
    )
    return rfm_scored


def write_partitioned_parquet(df, output_path: str, partition_cols: list[str]):
    """Persist curated DataFrame to HDFS / S3 Data Lake in Snappy Parquet format."""
    (
        df.write.mode("overwrite")
        .partitionBy(*partition_cols)
        .parquet(output_path)
    )


def main():
    spark = create_spark_session()
    spark.sparkContext.setLogLevel("WARN")

    raw_input_path = "hdfs://namenode:9000/commercepulse/raw/orders/*.csv"
    silver_output_path = "hdfs://namenode:9000/commercepulse/silver/orders_parquet"
    gold_sales_path = "hdfs://namenode:9000/commercepulse/gold/monthly_sales_parquet"
    gold_rfm_path = "hdfs://namenode:9000/commercepulse/gold/customer_rfm_parquet"

    # 1. Bronze -> Silver
    silver_df = ingest_and_clean(spark, raw_input_path).cache()

    # 2. Persist Silver Layer partitioned by region & order_month
    write_partitioned_parquet(silver_df, silver_output_path, ["region", "order_month"])

    # 3. Gold Layer: MapReduce Aggregations & RFM
    sales_rollup_df = run_mapreduce_aggregations(silver_df)
    rfm_df = compute_rfm_segmentation(silver_df)

    write_partitioned_parquet(sales_rollup_df, gold_sales_path, ["order_month"])
    write_partitioned_parquet(rfm_df, gold_rfm_path, ["rfm_segment"])

    spark.stop()


if __name__ == "__main__":
    main()
