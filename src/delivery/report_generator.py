"""
交付层 - 报告生成
- 优先 LLM 生成，失败回退到模板拼装
- 强制在报告尾部追加"引用清单"，对应所有 [E#]
"""
from __future__ import annotations
from pathlib import Path
from src.perception.llm_client import LLMClient
from src.memory.evidence_store import EvidenceStore
from src.tools.metrics_calc import MetricResult

PROMPT_TPL = (Path(__file__).parent.parent / "planning" / "prompts"
              / "report_prompt.md").read_text(encoding="utf-8")


class ReportGenerator:
    def __init__(self, llm: LLMClient, store: EvidenceStore):
        self.llm = llm
        self.store = store

    def generate(self, target: str, framework: str,
                 metrics: list[MetricResult],
                 charts: list[Path]) -> Path:
        evidence_block = self.store.to_block()
        metrics_block = "\n".join(
            f"- {m.name}: {m.value}{m.unit}（{m.process}）"
            for m in metrics)
        chart_md = "\n".join(f"![{p.stem}]({p.as_posix()})" for p in charts)

        prompt = (PROMPT_TPL
                  .replace("{target}", target)
                  .replace("{framework_name}", framework)
                  .replace("{evidence_block}", evidence_block)
                  .replace("{metrics_block}", metrics_block))

        body = self.llm.chat(prompt)
        if not body or "Mock" in body or len(body) < 200:
            body = self._template_fallback(target, framework, metrics, charts)

        # 追加引用清单与图表
        refs = "\n".join(
            f"[{ev.eid}] {ev.publisher} · {ev.pub_date} · "
            f"{ev.url} —— {ev.title}"
            for ev in self.store.all())
        full = (f"{body}\n\n---\n\n"
                f"## 图表附录\n{chart_md}\n\n"
                f"## 引用清单（共 {len(self.store.all())} 条）\n{refs}\n")

        out = Path("output/report.md")
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(full, encoding="utf-8")
        return out

    def _template_fallback(self, target, framework, metrics, charts) -> str:
        lines = [f"# {target} —— {framework} 综合分析报告\n",
                 "## 一、行业概览",
                 "本报告基于本地证据库与财报数据生成。",
                 "",
                 "## 二、关键指标"]
        for m in metrics:
            lines.append(f"- **{m.name}** = {m.value}{m.unit}（{m.process}）")
        return "\n".join(lines)
