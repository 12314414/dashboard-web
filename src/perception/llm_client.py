"""
LLM 统一客户端：DeepSeek Chat Compat API
- 若环境变量缺失 → 自动切换 MockLLM 模式（离线可跑、可测试）
- 关键设计：空返回时带诊断信息，不静默失败（既往经验坑）
"""
from __future__ import annotations
import os
import json
import time
from dotenv import load_dotenv

load_dotenv()


class LLMClient:
    def __init__(self):
        self.api_key = os.getenv("DEEPSEEK_API_KEY", "")
        self.base_url = os.getenv("DEEPSEEK_BASE_URL", "https://api.deepseek.com")
        self.model = os.getenv("DEEPSEEK_MODEL", "deepseek-chat")
        self.temperature = float(os.getenv("LLM_TEMPERATURE", "0.2"))
        self.max_tokens = int(os.getenv("LLM_MAX_TOKENS", "2048"))
        self.mock_mode = not self.api_key

    def chat(self, prompt: str, system: str = "你是严谨的商业分析助手") -> str:
        if self.mock_mode:
            return self._mock_reply(prompt)
        try:
            from openai import OpenAI
            client = OpenAI(api_key=self.api_key, base_url=self.base_url)
            resp = client.chat.completions.create(
                model=self.model,
                messages=[{"role": "system", "content": system},
                          {"role": "user", "content": prompt}],
                temperature=self.temperature,
                max_tokens=self.max_tokens,
            )
            content = resp.choices[0].message.content or ""
            if not content.strip():
                raise RuntimeError(f"LLM 返回空, model={self.model}, "
                                   f"prompt_len={len(prompt)}")
            return content
        except Exception as e:
            print(f"[LLMClient] 调用失败，回退 Mock: {e}")
            return self._mock_reply(prompt)

    # -------- 离线 Mock --------
    def _mock_reply(self, prompt: str) -> str:
        """模拟 LLM：识别 Prompt 类型，返回对应结构化占位"""
        if "sub_questions" in prompt or "retrieval_query" in prompt:
            # 框架分解 → 直接返回空，让 decomposer 走 mock 树
            return "{}"
        if "证据" in prompt or "PEST" in prompt:
            return ("# 新能源汽车行业分析报告（Mock 模式）\n\n"
                    "⚠️待核实: Mock 模式下未调用真实 LLM，报告为占位文本。"
                    "请配置 DEEPSEEK_API_KEY 后重新运行。\n")
        return "{}"


if __name__ == "__main__":
    llm = LLMClient()
    print("mode =", "MOCK" if llm.mock_mode else "LIVE")
    print(llm.chat("你好"))
