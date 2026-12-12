# 新能源汽车行业 · 综合商业分析智能体

## 一、技术栈
- LLM：**DeepSeek-V3**（OpenAI Chat Compat API）
- Embedding：本地 **BAAI/bge-small-zh-v1.5**
- 向量库：**ChromaDB**（本地持久化）
- 计算/图表：**pandas + matplotlib**
- UI：**Streamlit**
- 测试：**pytest**
- **不使用** LangChain / LlamaIndex（遵循极简偏好）

## 二、快速开始
```powershell
# 1) 安装依赖
pip install -r requirements.txt

# 2) 配置 API Key（不配置也能跑，会进入 Mock 模式）
copy .env.example .env
# 编辑 .env 填入 DEEPSEEK_API_KEY

# 3) 启动对话界面
streamlit run src/app.py

# 4) 跑测试
pytest tests/ -v
```

## 三、目录索引
- 感知层：[input_sanitizer.py](src/perception/input_sanitizer.py)、[llm_client.py](src/perception/llm_client.py)
- 规划层：[framework_decomposer.py](src/planning/framework_decomposer.py) + [prompts/](src/planning/prompts/)
- 记忆层：[evidence_store.py](src/memory/evidence_store.py)、[vector_store.py](src/memory/vector_store.py)
- 工具层：[web_search.py](src/tools/web_search.py)、[pdf_loader.py](src/tools/pdf_loader.py)、[financial_csv.py](src/tools/financial_csv.py)、[metrics_calc.py](src/tools/metrics_calc.py)
- 执行层：[pipeline.py](src/execution/pipeline.py)、[chart_renderer.py](src/execution/chart_renderer.py)
- 反思层：[citation_checker.py](src/reflection/citation_checker.py)、[hallucination_guard.py](src/reflection/hallucination_guard.py)
- 交付层：[report_generator.py](src/delivery/report_generator.py)
- 入口：[app.py](src/app.py)
- 测试：[tests/test_agent.py](tests/test_agent.py)（13 条用例）
- 数据字典：[data/data_dict.md](data/data_dict.md)

## 四、防幻觉三层防线
1. **输入层**：诱导关键词（"编造/不用引用"）直接拦截。
2. **生成层**：Prompt 强制要求每条结论带 `[E#]`，缺失数字的结论须以 `⚠️待核实:` 开头。
3. **反思层**：报告生成后扫描所有 `[E#]`，凡引用了证据库不存在的编号 → 判为幻觉；含数字但无引用的句子 → 自动标注"待核实"。
