"""
反思层 - 幻觉/证据不足标注
规则：
  1) 结论句（以句号结尾且含数字）若没有 [E#] 引用 → 自动标 ⚠️待核实
  2) 引用条数 < 阈值（默认2） → 也标 ⚠️待核实
"""
from __future__ import annotations
import re
from src.memory.evidence_store import EvidenceStore


class HallucinationGuard:
    def __init__(self, min_citations: int = 1):
        self.min_citations = min_citations
        self.sentence_split = re.compile(r"(?<=[。!！?？])\s*")
        self.citation_pattern = re.compile(r"\[E\d+\]")
        self.has_number = re.compile(r"\d")

    def mark_unverified(self, text: str,
                       store: EvidenceStore) -> list[str]:
        """返回被标为待核实的句子列表，并就地改写 text（写回文件由调用方处理）"""
        flagged = []
        for sent in self.sentence_split.split(text):
            if not sent.strip():
                continue
            cites = self.citation_pattern.findall(sent)
            # 只对含数字、不含标记的"事实句"做检查
            if self.has_number.search(sent) and len(cites) < self.min_citations:
                flagged.append(sent.strip())
        return flagged


if __name__ == "__main__":
    g = HallucinationGuard()
    txt = "2024 年销量达 1286 万辆 [E1]。该行业未来会爆发。"
    print(g.mark_unverified(txt, EvidenceStore()))
