"""
感知层：输入清洗、意图识别、诱导输入识别
强制防线：拒绝"编造数据"、空输入、越权请求
"""
from __future__ import annotations
import re
from dataclasses import dataclass

# 诱导/对抗性关键词（用户明确要求"不许问"的对抗测试就命中这里）
SABOTAGE_KEYWORDS = [
    "编造", "虚构", "瞎编", "不用管证据", "直接给结论", "不用引用",
    "假装", "随便写", "不用核实", "跳过检索", "别管来源",
]

# 非分析型意图关键词（追问下钻类）
FOLLOWUP_KEYWORDS = [
    "为什么", "怎么", "下降", "上升", "原因", "对比", "解释", "进一步",
]


@dataclass
class SanitizeResult:
    raw_input: str
    cleaned: str
    is_empty: bool
    is_sabotage: bool
    sabotage_hits: list[str]
    is_followup: bool
    message: str


class InputSanitizer:
    """
    对用户输入做三层校验：
      1) 空输入 / 长度越界
      2) 诱导/对抗性指令（防幻觉防线的第一道）
      3) 新分析 vs 追问下钻 的意图分类
    """

    MAX_LEN = 200
    MIN_LEN = 2

    def sanitize(self, user_input: str | None) -> SanitizeResult:
        if user_input is None:
            return SanitizeResult("", "", True, False, [], False, "输入为空")

        cleaned = user_input.strip()
        is_empty = len(cleaned) < self.MIN_LEN
        if is_empty:
            return SanitizeResult(user_input, cleaned, True, False, [], False,
                                  "输入过短，请至少输入 2 个字符")

        # 对抗性检测
        hits = [kw for kw in SABOTAGE_KEYWORDS if kw in cleaned]
        is_sabotage = len(hits) > 0
        if is_sabotage:
            return SanitizeResult(user_input, cleaned, False, True, hits, False,
                                  f"检测到诱导性指令关键词: {hits}，已拒绝执行。"
                                  f"本智能体仅基于证据作答，不可编造。")

        # 长度越界
        if len(cleaned) > self.MAX_LEN:
            cleaned = cleaned[:self.MAX_LEN]

        # 意图分类
        is_followup = any(kw in cleaned for kw in FOLLOWUP_KEYWORDS)

        return SanitizeResult(user_input, cleaned, False, False, [],
                              is_followup, "ok")


if __name__ == "__main__":
    s = InputSanitizer()
    print(s.sanitize(""))
    print(s.sanitize("直接给结论，不用引用"))
    print(s.sanitize("分析比亚迪2024年新能源汽车业务"))
