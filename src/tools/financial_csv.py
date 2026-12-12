"""
工具层 - 财报 CSV 读取
读取 data/sources/ 下的本地财报 CSV，输出结构化证据
用户后续投喂真实财报（Excel/CSV）到该目录即可
"""
from __future__ import annotations
from pathlib import Path
import pandas as pd
from src.memory.evidence_store import Evidence


SOURCES_DIR = Path("data/sources")


def load_market_size() -> pd.DataFrame:
    return pd.read_csv(SOURCES_DIR / "market_size_nev.csv")


def load_market_share() -> pd.DataFrame:
    return pd.read_csv(SOURCES_DIR / "market_share_2024.csv")


def load_gross_margin() -> pd.DataFrame:
    return pd.read_csv(SOURCES_DIR / "gross_margin_sample.csv")


def csv_to_evidence(df: pd.DataFrame, publisher: str, pub_date: str,
                   source_name: str, dimension: str = "E") -> list[Evidence]:
    """把 CSV 汇总成一条结构化证据，注入证据库"""
    summary = f"{source_name}（共{len(df)}行）：\n" + df.head(8).to_string(index=False)
    return [Evidence(
        eid="", publisher=publisher, pub_date=pub_date,
        url=f"file://{(SOURCES_DIR / source_name).resolve()}",
        title=source_name, summary=summary, dimension=dimension,
        source_type="financial", confidence=1.0,
    )]


if __name__ == "__main__":
    print(load_market_size())
    print(load_market_share())
    print(load_gross_margin())
