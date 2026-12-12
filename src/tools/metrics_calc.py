"""
工具层 - 指标计算（可复算是硬指标）
所有公式都在本文件显式实现，输出带"计算过程"的字典
"""
from __future__ import annotations
from dataclasses import dataclass
import pandas as pd


@dataclass
class MetricResult:
    name: str
    value: float
    unit: str
    formula: str          # 公式文本
    process: str          # 具体代入过程
    source: str           # 数据源文件


def calc_cagr(start_value: float, end_value: float, years: int) -> MetricResult:
    """CAGR = (end/start)^(1/years) - 1"""
    if start_value <= 0 or years <= 0:
        raise ValueError("start_value 与 years 必须为正数")
    cagr = (end_value / start_value) ** (1 / years) - 1
    return MetricResult(
        name="市场规模 CAGR",
        value=round(cagr * 100, 2),
        unit="%",
        formula="CAGR = (end/start)^(1/years) - 1",
        process=f"({end_value}/{start_value})^(1/{years}) - 1 "
                f"= {round((end_value/start_value)**(1/years), 4)} - 1 "
                f"= {round(cagr*100, 2)}%",
        source="data/sources/market_size_nev.csv",
    )


def calc_cr4(market_share_df: pd.DataFrame) -> MetricResult:
    """CR4 = 前 4 家企业市场份额之和"""
    top4 = market_share_df.sort_values("market_share_pct", ascending=False).head(4)
    cr4 = top4["market_share_pct"].sum()
    names = " + ".join(top4["company"].tolist())
    shares = " + ".join([f"{x}%" for x in top4["market_share_pct"].tolist()])
    return MetricResult(
        name="行业集中度 CR4",
        value=round(cr4, 2),
        unit="%",
        formula="CR4 = Top4 企业市场份额之和",
        process=f"{names}：{shares} = {round(cr4,2)}%",
        source="data/sources/market_share_2024.csv",
    )


def calc_avg_gross_margin(gm_df: pd.DataFrame, company: str) -> MetricResult:
    sub = gm_df[gm_df["company"] == company]
    if sub.empty:
        raise ValueError(f"未找到 {company} 的毛利率数据")
    avg = sub["gross_margin_pct"].mean()
    years = ", ".join([f"{int(r.year)}年{r.gross_margin_pct}%"
                       for _, r in sub.iterrows()])
    return MetricResult(
        name=f"{company} 平均毛利率",
        value=round(avg, 2),
        unit="%",
        formula="avg(毛利率列)",
        process=f"({years}) 的平均值 = {round(avg, 2)}%",
        source="data/sources/gross_margin_sample.csv",
    )


if __name__ == "__main__":
    from src.tools.financial_csv import (load_market_size, load_market_share,
                                         load_gross_margin)
    size = load_market_size()
    print(calc_cagr(size.iloc[0]["market_size_billion_yuan"],
                    size.iloc[-1]["market_size_billion_yuan"],
                    int(size.iloc[-1]["year"] - size.iloc[0]["year"])))
    print(calc_cr4(load_market_share()))
    print(calc_avg_gross_margin(load_gross_margin(), "比亚迪"))
