"""
执行层 - 图表渲染
matplotlib + 中文字体适配（Windows 优先 SimHei / Microsoft YaHei）
"""
from __future__ import annotations
from pathlib import Path
import matplotlib
matplotlib.use("Agg")               # 无 GUI 环境
import matplotlib.pyplot as plt
import pandas as pd

# 中文字体兜底
plt.rcParams["font.sans-serif"] = ["Microsoft YaHei", "SimHei",
                                   "PingFang SC", "DejaVu Sans"]
plt.rcParams["axes.unicode_minus"] = False

OUT_DIR = Path("output/charts")
OUT_DIR.mkdir(parents=True, exist_ok=True)


def chart_market_size(df: pd.DataFrame) -> Path:
    fig, ax1 = plt.subplots(figsize=(8, 4.5))
    ax1.bar(df["year"].astype(str), df["market_size_billion_yuan"],
            color="#4C8BF5", label="市场规模(十亿元)")
    ax1.set_ylabel("市场规模（十亿元）", color="#4C8BF5")
    ax2 = ax1.twinx()
    ax2.plot(df["year"].astype(str), df["sales_volume_million"],
             color="#F5A623", marker="o", label="销量(百万辆)")
    ax2.set_ylabel("销量（百万辆）", color="#F5A623")
    plt.title("中国新能源汽车市场规模与销量（2020-2024）")
    fig.tight_layout()
    p = OUT_DIR / "market_size.png"
    fig.savefig(p, dpi=120)
    plt.close(fig)
    return p


def chart_market_share(df: pd.DataFrame) -> Path:
    fig, ax = plt.subplots(figsize=(7, 5))
    # 合并"其他"切片，避免饼图过碎
    top = df.sort_values("market_share_pct", ascending=False)
    ax.pie(top["market_share_pct"], labels=top["company"],
           autopct="%1.1f%%", startangle=90,
           colors=plt.cm.Paired.colors)
    ax.set_title("2024 年中国新能源乘用车市场份额")
    fig.tight_layout()
    p = OUT_DIR / "market_share.png"
    fig.savefig(p, dpi=120)
    plt.close(fig)
    return p


def chart_gross_margin(df: pd.DataFrame) -> Path:
    fig, ax = plt.subplots(figsize=(8, 4.5))
    for company, sub in df.groupby("company"):
        sub = sub.sort_values("year")
        ax.plot(sub["year"], sub["gross_margin_pct"], marker="o", label=company)
    ax.set_xlabel("年份")
    ax.set_ylabel("毛利率 (%)")
    ax.set_title("比亚迪 vs 特斯拉 毛利率走势（2021-2024）")
    ax.legend()
    ax.grid(alpha=0.3)
    fig.tight_layout()
    p = OUT_DIR / "gross_margin.png"
    fig.savefig(p, dpi=120)
    plt.close(fig)
    return p


if __name__ == "__main__":
    from src.tools.financial_csv import (load_market_size, load_market_share,
                                         load_gross_margin)
    print(chart_market_size(load_market_size()))
    print(chart_market_share(load_market_share()))
    print(chart_gross_margin(load_gross_margin()))
