"""
Streamlit 入口：对话式交互
运行：streamlit run src/app.py
"""
from __future__ import annotations
import sys
from pathlib import Path

# 让 `src` 包可被 import
ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

import streamlit as st
from src.execution.pipeline import AnalysisPipeline

st.set_page_config(page_title="商业分析智能体", layout="wide")
st.title("📊 新能源汽车行业 · 综合商业分析智能体")

if "pipeline" not in st.session_state:
    st.session_state.pipeline = AnalysisPipeline()
if "history" not in st.session_state:
    st.session_state.history = []

with st.sidebar:
    st.header("分析框架")
    framework = st.selectbox("选择框架", ["PEST", "SWOT", "PORTER5"])
    st.info("首次运行将自动下载中文 embedding 模型 (~100MB)")

user_input = st.chat_input("输入行业/企业名称，例如：新能源汽车行业")

if user_input:
    st.chat_message("user").write(user_input)
    with st.spinner("正在规划、检索、计算、生成…"):
        try:
            result = st.session_state.pipeline.run(user_input, framework)
            st.session_state.history.append((user_input, result))
        except ValueError as e:
            st.error(f"输入被拦截：{e}")
            st.stop()

    with st.chat_message("assistant"):
        st.success(f"✅ 完成：证据 {result.evidence_count} 条，"
                  f"指标 {len(result.metrics)} 个，"
                  f"图表 {len(result.chart_paths)} 张")
        st.subheader("子问题树")
        for q in result.questions:
            st.write(f"- [{q.dimension}] {q.question}  "
                     f"_{q.priority}_")
        st.subheader("关键指标")
        for m in result.metrics:
            st.metric(m.name, f"{m.value}{m.unit}")
        st.subheader("图表")
        for p in result.chart_paths:
            st.image(str(p))
        if result.flagged_unverified:
            st.warning(f"⚠️ 以下结论证据不足，已标记『待核实』："
                      f"{result.flagged_unverified}")
        st.subheader("完整报告")
        st.code(result.report_path.read_text(encoding="utf-8")[:3000] + "…")
        st.download_button("下载 report.md",
                          result.report_path.read_text(encoding="utf-8"),
                          file_name="report.md")
