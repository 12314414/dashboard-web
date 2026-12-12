"""
测试：追问下钻 (build_why) + 报告生成 (build_report)
运行：pytest tests/test_pipeline_api.py -v
"""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

# api_server.py 仅在 __main__ 启动 http server，import 安全
from api_server import build_why, build_report  # noqa: E402


# ============ ① 追问下钻：正常路径 ============
def test_14_why_margin_returns_structured_causes():
    """正常：问比亚迪毛利率 → 必须含归因 + 证据需求"""
    r = build_why("margin")
    assert r["metric"] == "比亚迪毛利率"
    assert isinstance(r["current"], float)
    assert r["current"] > 0
    assert len(r["causes"]) >= 3
    assert len(r["evidence_needed"]) >= 1


def test_15_why_cagr_returns_causes():
    """正常：问 CAGR"""
    r = build_why("cagr")
    assert r["metric"] == "市场规模 CAGR"
    assert r["current"] == 77.83   # 与 metrics_calc 复算一致
    assert len(r["causes"]) >= 2


def test_16_why_cr4_returns_causes():
    """正常：问 CR4"""
    r = build_why("cr4")
    assert r["metric"] == "行业集中度 CR4"
    assert r["current"] == 83.5
    assert "证据" not in r["causes"][0]   # 归因必须非空、非占位


# ============ ② 追问下钻：边界 / 未知输入 ============
def test_17_why_unknown_metric_fallback():
    """边界：未知指标 → 应返回空归因 + 默认消息"""
    r = build_why("gdp")
    assert r["metric"] == "gdp"
    assert r["causes"] == []
    assert r["evidence_needed"] == []
    assert "暂无归因数据" in r["message"]


def test_18_why_empty_metric_fallback():
    """边界：空字符串指标"""
    r = build_why("")
    assert r["causes"] == []


# ============ ③ 报告生成 ============
def test_19_report_contains_key_metrics():
    """正常：报告必须包含 4 个关键指标 + 可复算公式"""
    r = build_report()
    md = r["markdown"]
    assert "CAGR" in md
    assert "CR4" in md
    assert "比亚迪平均毛利率" in md
    assert "特斯拉平均毛利率" in md
    # 可复算公式必须出现（课程硬指标）
    assert "(1280/128)^(1/4)" in md
    assert "83.5%" in md


def test_20_report_mentions_data_sources():
    """正常：报告必须标注数据来源（防幻觉）"""
    md = build_report()["markdown"]
    assert "market_size_nev.csv" in md
    assert "market_share_2024.csv" in md
    assert "gross_margin_sample.csv" in md


def test_21_report_chars_above_threshold():
    """边界：报告字数 ≥ 200 字（API 版本下限）"""
    r = build_report()
    assert r["chars"] >= 200
