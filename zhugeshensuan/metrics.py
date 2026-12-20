import sqlite3
from collections import defaultdict
from datetime import date, datetime
from zoneinfo import ZoneInfo

from .database import sqlite_connection

SHANGHAI = ZoneInfo("Asia/Shanghai")
ALLOWED_METRICS = frozenset(
    {
        "almanac_results",
        "oracle_results",
    }
)

ENDPOINT_METRICS = {
    ("divination.get_gua_info", "POST"): "oracle_results",
    ("oracle_en_api.ask", "POST"): "oracle_results",
    ("huangli_api.get_huangli", "GET"): "almanac_results",
    ("huangli_api.get_week_huangli", "GET"): "almanac_results",
    ("huangli_en_api.daily_almanac", "GET"): "almanac_results",
    ("huangli_en_api.week_almanac", "GET"): "almanac_results",
}


class DailyMetricsStore:
    """Store daily aggregate product counters without request or user data."""

    def __init__(self, runtime_db):
        self.runtime_db = runtime_db
        self._init_db()

    def _init_db(self):
        with sqlite_connection(self.runtime_db) as connection:
            connection.execute("""
                CREATE TABLE IF NOT EXISTS daily_product_metrics (
                    metric_date TEXT NOT NULL,
                    metric_name TEXT NOT NULL,
                    event_count INTEGER NOT NULL DEFAULT 0 CHECK(event_count >= 0),
                    PRIMARY KEY (metric_date, metric_name)
                )
                """)

    def increment(self, metric_name, *, count=1, now=None):
        if metric_name not in ALLOWED_METRICS:
            raise ValueError(f"unsupported aggregate metric: {metric_name}")
        if isinstance(count, bool) or not isinstance(count, int) or count < 1:
            raise ValueError("metric count must be a positive integer")
        metric_date = (now or datetime.now(SHANGHAI)).astimezone(SHANGHAI).date().isoformat()
        with sqlite_connection(self.runtime_db) as connection:
            connection.execute(
                """
                INSERT INTO daily_product_metrics (metric_date, metric_name, event_count)
                VALUES (?, ?, ?)
                ON CONFLICT(metric_date, metric_name)
                DO UPDATE SET event_count=event_count + excluded.event_count
                """,
                (metric_date, metric_name, count),
            )

    def summarize_range(self, start_date: date, end_date_exclusive: date) -> dict:
        """Aggregate product tool usage and global AI requests without personal data."""
        start_str = start_date.isoformat()
        end_str = end_date_exclusive.isoformat()
        daily_map: dict[str, dict[str, int]] = defaultdict(
            lambda: {
                "oracle_results": 0,
                "almanac_results": 0,
                "ai_requests": 0,
                "total_actions": 0,
            }
        )
        with sqlite_connection(self.runtime_db) as connection:
            rows = connection.execute(
                """
                SELECT metric_date, metric_name, event_count
                FROM daily_product_metrics
                WHERE metric_date >= ? AND metric_date < ?
                ORDER BY metric_date ASC
                """,
                (start_str, end_str),
            ).fetchall()
            for metric_date, metric_name, event_count in rows:
                if metric_name in ALLOWED_METRICS:
                    daily_map[metric_date][metric_name] += int(event_count or 0)

            has_ai_table = connection.execute(
                "SELECT 1 FROM sqlite_master WHERE type='table' AND name='ai_daily_usage'"
            ).fetchone()
            if has_ai_table:
                ai_rows = connection.execute(
                    """
                    SELECT usage_date, request_count
                    FROM ai_daily_usage
                    WHERE scope = 'global' AND subject = 'all'
                      AND usage_date >= ? AND usage_date < ?
                    ORDER BY usage_date ASC
                    """,
                    (start_str, end_str),
                ).fetchall()
                for usage_date, request_count in ai_rows:
                    daily_map[usage_date]["ai_requests"] += int(request_count or 0)

        daily = []
        for day in sorted(daily_map):
            item = daily_map[day]
            item["total_actions"] = (
                item["oracle_results"] + item["almanac_results"] + item["ai_requests"]
            )
            daily.append({"date": day, **item})

        totals = {
            "oracle_results": sum(item["oracle_results"] for item in daily),
            "almanac_results": sum(item["almanac_results"] for item in daily),
            "ai_requests": sum(item["ai_requests"] for item in daily),
        }
        totals["total_actions"] = (
            totals["oracle_results"] + totals["almanac_results"] + totals["ai_requests"]
        )
        return {"totals": totals, "daily": daily}

    def check_ready(self):
        try:
            with sqlite_connection(self.runtime_db) as connection:
                connection.execute("SELECT 1 FROM daily_product_metrics LIMIT 1").fetchone()
            return True
        except sqlite3.Error:
            return False
