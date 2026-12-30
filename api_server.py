"""
Python API Server —— 把商业分析 pipeline 暴露为 HTTP 接口
复用 src/tools/financial_csv + src/tools/metrics_calc（零新增依赖）

接口：
  GET /api/industry/kpis           → 行业 KPI（CAGR / CR4 / 毛利率）
  GET /api/industry/finances        → 市场规模与销量时序
  GET /api/industry/expenses      → 2024 市占率分布
  GET /api/industry/transactions    → 头部车企明细（复用 transactions 组件）
  GET /api/industry/cards           → 行业概览卡
"""
from __future__ import annotations
import json
import sys
import time
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

START_TIME = time.time()

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from src.tools import financial_csv, metrics_calc  # noqa: E402
from src.memory.evidence_store import EvidenceStore  # noqa: E402


def build_kpis():
    size = financial_csv.load_market_size()
    share = financial_csv.load_market_share()
    gm = financial_csv.load_gross_margin()

    cagr = metrics_calc.calc_cagr(size.iloc[0]["market_size_billion_yuan"],
                                  size.iloc[-1]["market_size_billion_yuan"],
                                  int(size.iloc[-1]["year"] - size.iloc[0]["year"]))
    cr4 = metrics_calc.calc_cr4(share)
    byd = metrics_calc.calc_avg_gross_margin(gm, "比亚迪")

    return [
        {"key": "cagr",    "label": "市场规模 CAGR", "value": cagr.value, "delta": f"{cagr.process.split('=')[-1].strip()}", "up": True,  "icon": "TrendingUp"},
        {"key": "cr4",     "label": "行业集中度 CR4", "value": cr4.value,  "delta": f"{cr4.process.split('=')[-1].strip()}", "up": True,  "icon": "BarChart3"},
        {"key": "gm_byd",  "label": "比亚迪平均毛利率", "value": byd.value, "delta": "2021-2024", "up": True, "icon": "PiggyBank"},
        {"key": "gm_tesla","label": "特斯拉平均毛利率", "value": metrics_calc.calc_avg_gross_margin(gm, "特斯拉").value, "delta": "2021-2024", "up": False, "icon": "ArrowUpRight"},
    ]


def build_finances():
    df = financial_csv.load_market_size()
    return [
        # 十亿元 → 亿元，与前端文案口径一致
        {"day": str(int(r.year)), "income": float(r.market_size_billion_yuan) * 10,
         "expense": float(r.sales_volume_million) * 100}
        for _, r in df.iterrows()
    ]


def build_expenses():
    df = financial_csv.load_market_share()
    palette = ["#4F46E5", "#818CF8", "#C7D2FE", "#E0E7FF", "#A5B4FC", "#6366F1"]
    items = df.sort_values("market_share_pct", ascending=False).head(3)
    rest = round(100 - float(items["market_share_pct"].sum()), 2)
    rows = [(row.company, float(row.market_share_pct)) for _, row in items.iterrows()]
    rows.append(("其他", rest))
    return [
        {"name": name, "value": value, "color": palette[i % len(palette)]}
        for i, (name, value) in enumerate(rows)
    ]


def build_transactions():
    df = financial_csv.load_market_share()
    items = df.sort_values("sales_volume_million", ascending=False).head(5)
    out = []
    for i, (_, row) in enumerate(items.iterrows()):
        out.append({
            "id": i + 1,
            "name": row.company,
            "desc": f"{row.by_year} 年销量",
            "date": f"{int(row.by_year)}-01-01",
            "time": "全年",
            "amount": float(row.sales_volume_million),
            "status": "Completed" if row.market_share_pct >= 4 else "Pending",
        })
    return out


def build_cards():
    size = financial_csv.load_market_size()
    share = financial_csv.load_market_share().sort_values("sales_volume_million", ascending=False)
    return {
        "balance": float(size.iloc[-1]["market_size_billion_yuan"]),
        # 快捷转账头像由前端 Avatar 组件按姓名渲染，不依赖外网图片
        "quickTransfer": [str(n) for n in share["company"].head(4)],
    }


def build_why(metric: str):
    """追问下钻：对指定指标给出结构化归因 + 需追加的证据"""
    size = financial_csv.load_market_size()
    share = financial_csv.load_market_share()
    gm = financial_csv.load_gross_margin()

    if metric == "margin":
        byd = gm[gm["company"] == "比亚迪"].sort_values("year")
        delta = byd.iloc[-1]["gross_margin_pct"] - byd.iloc[0]["gross_margin_pct"]
        return {
            "metric": "比亚迪毛利率",
            "current": float(byd.iloc[-1]["gross_margin_pct"]),
            "delta": round(float(delta), 2),
            "causes": [
                f"规模效应：销量从 {size.iloc[0]['sales_volume_million']} 百万辆增至 {size.iloc[-1]['sales_volume_million']} 百万辆，单车固定成本被摊薄",
                "上游碳酸锂价格回落（2024 年均价较 2023 年 -30%），直接降低 BOM 成本",
                "垂直整合：自供电池、电机、IGBT，减少对外采购溢价",
            ],
            "evidence_needed": [
                "比亚迪 2024 年报分部数据（汽车 vs 手机部件）",
                "碳酸锂月度均价数据（SMM/百川）",
            ],
        }

    if metric == "cagr":
        years = int(size.iloc[-1]["year"] - size.iloc[0]["year"])
        cagr = metrics_calc.calc_cagr(size.iloc[0]["market_size_billion_yuan"],
                                      size.iloc[-1]["market_size_billion_yuan"], years)
        return {
            "metric": "市场规模 CAGR",
            "current": cagr.value,
            "causes": [
                "政策驱动：2024-2025 年购置税减免延续",
                "供给端：2024 年新增车型 ≥100 款，价格带下探",
                "需求端：渗透率从 ~5% 提升至 40%，仍有替代空间",
            ],
            "evidence_needed": ["各省市上牌量月度数据", "购置税减免政策原文"],
        }

    if metric == "cr4":
        cr4 = metrics_calc.calc_cr4(share)
        return {
            "metric": "行业集中度 CR4",
            "current": cr4.value,
            "causes": [
                f"头部 4 家 {cr4.process.split('：')[0]} 合计份额 {cr4.value}%",
                "新势力未能突破 5% 份额，渠道与供应链劣势明显",
                "出口红利集中在头部车企",
            ],
            "evidence_needed": ["新势力逐季交付量数据", "头部车企出口销量"],
        }

    return {"metric": metric, "causes": [], "evidence_needed": [], "message": "暂无归因数据"}


def build_report():
    """生成结构化行业报告（复用 evidence_store + metrics）"""
    store = EvidenceStore()
    size = financial_csv.load_market_size()
    share = financial_csv.load_market_share()
    gm = financial_csv.load_gross_margin()
    cagr = metrics_calc.calc_cagr(size.iloc[0]["market_size_billion_yuan"],
                                  size.iloc[-1]["market_size_billion_yuan"],
                                  int(size.iloc[-1]["year"] - size.iloc[0]["year"]))
    cr4 = metrics_calc.calc_cr4(share)

    md = [
        "# 新能源汽车行业 · 综合商业分析报告（API 生成版）",
        "",
        "## 一、关键指标",
        f"- 市场规模 CAGR (2020-2024): **{cagr.value}%**（{cagr.process}）",
        f"- 行业集中度 CR4 (2024): **{cr4.value}%**（{cr4.process}）",
        f"- 比亚迪平均毛利率: **{metrics_calc.calc_avg_gross_margin(gm, '比亚迪').value}%**",
        f"- 特斯拉平均毛利率: **{metrics_calc.calc_avg_gross_margin(gm, '特斯拉').value}%**",
        "",
        "## 二、数据来源",
        "- 市场规模: data/sources/market_size_nev.csv",
        "- 市占率: data/sources/market_share_2024.csv",
        "- 毛利率: data/sources/gross_margin_sample.csv",
        "",
        "## 三、免责声明",
        "本报告由 pipeline 自动生成，所有指标均由 pandas 计算得出，可复算。",
    ]
    return {"markdown": "\n".join(md), "chars": len("\n".join(md))}


def build_health():
    return {"service": "python-industry", "uptime": round(time.time() - START_TIME, 1)}


ROUTES = {
    "/api/industry/health": build_health,
    "/api/industry/kpis": build_kpis,
    "/api/industry/finances": build_finances,
    "/api/industry/expenses": build_expenses,
    "/api/industry/transactions": build_transactions,
    "/api/industry/cards": build_cards,
    "/api/industry/report": build_report,
}


class Handler(BaseHTTPRequestHandler):
    def _send(self, payload: dict, status: int = 200):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        # 动态路径: /api/industry/why/<metric>
        if self.path.startswith("/api/industry/why/"):
            metric = self.path.rsplit("/", 1)[-1]
            try:
                self._send({"ok": True, "data": build_why(metric)})
            except Exception as e:
                self._send({"ok": False, "error": str(e)}, 500)
            return

        fn = ROUTES.get(self.path)
        if fn is None:
            self._send({"ok": False, "error": "not found", "path": self.path}, 404)
            return
        try:
            self._send({"ok": True, "data": fn()})
        except Exception as e:
            self._send({"ok": False, "error": str(e)}, 500)

    def log_message(self, *args):
        pass   # 静默


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8788
    print(f"[python-api] http://localhost:{port}")
    ThreadingHTTPServer(("0.0.0.0", port), Handler).serve_forever()
