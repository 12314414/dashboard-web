"""
记忆层 - 证据库
每条证据强制携带：发布主体 / 发布时间 / 来源链接 / 内容摘要 / 引用编号 [E#]
防幻觉核心：所有结论只能引用这里存在的编号
"""
from __future__ import annotations
import json
import os
import threading
from dataclasses import dataclass, asdict, field
from pathlib import Path
from datetime import datetime


@dataclass
class Evidence:
    eid: str                    # E1, E2, ...
    publisher: str              # 发布主体
    pub_date: str               # 发布时间 YYYY-MM-DD
    url: str                    # 来源链接（本地来源用 file://...）
    title: str
    summary: str
    dimension: str = ""        # PEST 维度
    source_type: str = "web"   # web / pdf / financial / policy
    confidence: float = 1.0    # 0~1，财报=1.0，新闻=0.7


class EvidenceStore:
    def __init__(self, db_path: str = "data/evidence.json"):
        self.db_path = Path(db_path)
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._lock = threading.Lock()
        self._items: list[Evidence] = []
        self._load()

    def _load(self):
        if self.db_path.exists():
            data = json.loads(self.db_path.read_text(encoding="utf-8"))
            self._items = [Evidence(**x) for x in data]

    def _save(self):
        self.db_path.write_text(
            json.dumps([asdict(x) for x in self._items],
                       ensure_ascii=False, indent=2),
            encoding="utf-8")

    def add(self, ev: Evidence) -> Evidence:
        with self._lock:
            if not ev.eid:
                ev.eid = f"E{len(self._items) + 1}"
            self._items.append(ev)
            self._save()
        return ev

    def get(self, eid: str) -> Evidence | None:
        for x in self._items:
            if x.eid == eid:
                return x
        return None

    def all(self) -> list[Evidence]:
        return list(self._items)

    def reset(self):
        with self._lock:
            self._items = []
            self._save()

    def to_block(self, max_each: int = 6) -> str:
        """把证据库格式化成 Prompt 可注入的上下文块（防幻觉关键）"""
        lines = []
        for ev in self._items[:max_each * 4]:
            lines.append(
                f"[{ev.eid}] {ev.publisher} | {ev.pub_date} | {ev.url}\n"
                f"    摘要: {ev.summary}")
        return "\n".join(lines) if lines else "（暂无证据）"


if __name__ == "__main__":
    store = EvidenceStore()
    store.add(Evidence(eid="", publisher="工业和信息化部", pub_date="2024-01-01",
                       url="https://example.gov.cn/notice", title="2024 购置税政策",
                       summary="2024-2025 年免征购置税", dimension="P",
                       source_type="policy", confidence=1.0))
    print(store.to_block())
