"""
规划层：框架分解器
- 调用 LLM（DeepSeek）将 PEST/SWOT/PORTER5 拆成子问题树
- 若 LLM 不可用，自动回退到本地 Mock 树，保证全流程可跑通
"""
from __future__ import annotations
import json
import os
from dataclasses import dataclass, asdict
from pathlib import Path

# 简易 LLM 封装（避免引入 LangChain）
from src.perception.llm_client import LLMClient


@dataclass
class SubQuestion:
    id: str
    dimension: str
    question: str
    retrieval_query: str
    priority: str


PROMPT_PATH = Path(__file__).parent / "prompts" / "framework_prompt.md"


class FrameworkDecomposer:
    def __init__(self, llm: LLMClient | None = None):
        self.llm = llm or LLMClient()
        self.prompt_tpl = PROMPT_PATH.read_text(encoding="utf-8")

    def decompose(self, target: str, framework: str = "PEST") -> list[SubQuestion]:
        prompt = self.prompt_tpl.replace("{target}", target).replace(
            "{framework_name}", framework)
        try:
            raw = self.llm.chat(prompt)
            data = json.loads(raw)
            items = data.get("sub_questions", [])
            if not items:
                raise ValueError("LLM 返回空子问题")
            return [SubQuestion(**item) for item in items]
        except Exception as e:
            # 离线/异常回退：返回 Mock 子问题树，保证主链路可跑
            print(f"[FrameworkDecomposer] LLM 不可用，使用 Mock 子问题树: {e}")
            return self._mock_tree(target, framework)

    # -------- Mock 兜底 --------
    def _mock_tree(self, target: str, framework: str) -> list[SubQuestion]:
        base = [
            ("P", f"{target} 2024 年中国新能源汽车购置税/补贴政策变化",
             "新能源汽车 购置税 补贴 2024"),
            ("P", f"{target} 双积分政策对行业竞争格局的影响",
             "双积分 新能源汽车 政策"),
            ("E", f"{target} 国内新能源车市场规模与渗透率",
             "新能源汽车 市场规模 渗透率 2024"),
            ("E", f"{target} 上游碳酸锂价格波动对毛利率的影响",
             "碳酸锂 价格 新能源 毛利率"),
            ("S", f"{target} 消费者对新能源车的接受度与消费偏好",
             "新能源汽车 消费者 调研 偏好"),
            ("S", f"{target} 充电基础设施覆盖率与续航焦虑",
             "充电桩 覆盖率 续航焦虑"),
            ("T", f"{target} 电池技术（固态/磷酸铁锂）的迭代",
             "固态电池 磷酸铁锂 技术"),
            ("T", f"{target} 智能驾驶 L2+/L3 落地节奏",
             "智能驾驶 L3 政策 落地"),
        ]
        out = []
        for i, (dim, q, kw) in enumerate(base, 1):
            out.append(SubQuestion(
                id=f"Q{i}", dimension=dim, question=q,
                retrieval_query=kw,
                priority="high" if i <= 3 else "medium"))
        return out


if __name__ == "__main__":
    d = FrameworkDecomposer()
    for q in d.decompose("新能源汽车行业"):
        print(q)
