"""
执行层 - 主 pipeline 编排
串联：感知 → 规划 → 检索 → 指标 → 反思 → 生成
"""
from __future__ import annotations
from dataclasses import dataclass
from pathlib import Path

from src.perception.input_sanitizer import InputSanitizer, SanitizeResult
from src.perception.llm_client import LLMClient
from src.planning.framework_decomposer import FrameworkDecomposer
from src.memory.evidence_store import EvidenceStore, Evidence
from src.memory.vector_store import VectorStore
from src.tools import web_search, financial_csv, metrics_calc
from src.execution import chart_renderer
from src.reflection.citation_checker import CitationChecker
from src.reflection.hallucination_guard import HallucinationGuard
from src.delivery.report_generator import ReportGenerator


@dataclass
class PipelineResult:
    sanitize: SanitizeResult
    questions: list
    evidence_count: int
    metrics: list
    chart_paths: list
    report_path: Path
    flagged_unverified: list


class AnalysisPipeline:
    def __init__(self):
        self.sanitizer = InputSanitizer()
        self.llm = LLMClient()
        self.decomposer = FrameworkDecomposer(self.llm)
        self.evidence_store = EvidenceStore()
        self.vector_store = VectorStore()
        self.citation_checker = CitationChecker(self.evidence_store)
        self.guard = HallucinationGuard()
        self.reporter = ReportGenerator(self.llm, self.evidence_store)

    def run(self, user_input: str, framework: str = "PEST") -> PipelineResult:
        # ① 感知
        res = self.sanitizer.sanitize(user_input)
        if res.is_empty or res.is_sabotage:
            raise ValueError(res.message)

        # ② 规划
        questions = self.decomposer.decompose(res.cleaned, framework)

        # ③ 检索 + 证据入库
        self.evidence_store.reset()
        for q in questions:
            hits = web_search.search(q.retrieval_query, top_k=2)
            for ev in hits:
                ev.dimension = q.dimension
                self.evidence_store.add(ev)
        # 财报 CSV 证据注入
        for ev in financial_csv.csv_to_evidence(
                financial_csv.load_market_size(),
                publisher="行业统计数据", pub_date="2025-01-31",
                source_name="market_size_nev.csv"):
            self.evidence_store.add(ev)
        for ev in financial_csv.csv_to_evidence(
                financial_csv.load_market_share(),
                publisher="乘联会(二手整理)", pub_date="2025-02-08",
                source_name="market_share_2024.csv"):
            self.evidence_store.add(ev)

        self.vector_store.upsert_evidence(self.evidence_store.all())

        # ④ 指标计算
        size = financial_csv.load_market_size()
        share = financial_csv.load_market_share()
        gm = financial_csv.load_gross_margin()
        metrics = [
            metrics_calc.calc_cagr(size.iloc[0]["market_size_billion_yuan"],
                                  size.iloc[-1]["market_size_billion_yuan"],
                                  int(size.iloc[-1]["year"] - size.iloc[0]["year"])),
            metrics_calc.calc_cr4(share),
            metrics_calc.calc_avg_gross_margin(gm, "比亚迪"),
            metrics_calc.calc_avg_gross_margin(gm, "特斯拉"),
        ]

        # ⑤ 图表
        charts = [chart_renderer.chart_market_size(size),
                  chart_renderer.chart_market_share(share),
                  chart_renderer.chart_gross_margin(gm)]

        # ⑥ 报告生成
        report_path = self.reporter.generate(
            target=res.cleaned, framework=framework,
            metrics=metrics, charts=charts)

        # ⑦ 反思：引用核验 + 幻觉/证据不足标注
        text = report_path.read_text(encoding="utf-8")
        citation_report = self.citation_checker.check(text)
        unverified = self.guard.mark_unverified(text, self.evidence_store)

        return PipelineResult(
            sanitize=res, questions=questions,
            evidence_count=len(self.evidence_store.all()),
            metrics=metrics, chart_paths=charts,
            report_path=report_path, flagged_unverified=unverified)
