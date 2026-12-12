"""
反思层 - 引用核验
校验报告中所有 [E#] 标记是否真实存在于证据库
"""
from __future__ import annotations
import re
from dataclasses import dataclass
from src.memory.evidence_store import EvidenceStore


@dataclass
class CitationReport:
    cited_ids: list[str]
    valid_ids: list[str]
    invalid_ids: list[str]       # 引用了不存在的 E# → 幻觉
    coverage: float              # 有效引用 / 总引用


class CitationChecker:
    def __init__(self, store: EvidenceStore):
        self.store = store
        self.pattern = re.compile(r"\[E\d+\]")

    def check(self, report_text: str) -> CitationReport:
        cited = self.pattern.findall(report_text)
        cited_ids = [c.strip("[]") for c in cited]
        valid, invalid = [], []
        for eid in cited_ids:
            if self.store.get(eid):
                valid.append(eid)
            else:
                invalid.append(eid)
        coverage = (len(valid) / len(cited_ids)) if cited_ids else 0.0
        return CitationReport(cited_ids=cited_ids, valid_ids=valid,
                              invalid_ids=invalid, coverage=round(coverage, 3))


if __name__ == "__main__":
    store = EvidenceStore()
    store.reset()
    from src.memory.evidence_store import Evidence
    store.add(Evidence(eid="", publisher="X", pub_date="2024-01-01",
                      url="u", title="t", summary="s"))
    text = "结论A [E1] 结论B [E99]"
    print(CitationChecker(store).check(text))
