# 数据字典（Data Dictionary）

> 本文件定义智能体读写的所有结构化数据，保证"指标可复算、证据可溯源"。

## 1. Evidence（证据）

| 字段 | 类型 | 说明 | 示例 |
|---|---|---|---|
| eid | str | 全局唯一引用编号 `E1`/`E2`… | `E1` |
| publisher | str | 发布主体（强制） | 工业和信息化部 |
| pub_date | str | 发布时间 YYYY-MM-DD（强制） | 2024-01-10 |
| url | str | 来源链接或 `file://` 路径（强制） | https://... |
| title | str | 标题 | 关于…公告 |
| summary | str | ≤500 字摘要 | … |
| dimension | str | PEST 维度 | P/E/S/T |
| source_type | str | web/pdf/financial/policy/stat | policy |
| confidence | float | 0~1 置信度 | 1.0 |

## 2. SubQuestion（子问题）

| 字段 | 类型 | 说明 |
|---|---|---|
| id | str | `Q1`… |
| dimension | str | PEST 维度 |
| question | str | 可检索的自然语言问题 |
| retrieval_query | str | 关键词（用于检索） |
| priority | str | high/medium/low |

## 3. MetricResult（指标结果）

| 字段 | 类型 | 说明 |
|---|---|---|
| name | str | 指标名 |
| value | float | 数值 |
| unit | str | % / 亿元 / 万辆 |
| formula | str | 公式文本 |
| process | str | 代入过程（可复算） |
| source | str | 数据源文件路径 |

## 4. 数据源 CSV

> **单位口径**：`market_size_billion_yuan` 单位为**十亿元**，页面展示统一换算为**亿元**（×10）。
> 每份 CSV 均含 `source` / `source_url` / `as_of` 三列，满足「标注发布主体与发布时间」的强制要求。
> `source_url` 当前为机构官网，具体报告页需人工核对后替换为深链；未核对的证据在前端标注「待核实」。

### market_size_nev.csv

| 字段 | 说明 |
|---|---|
| year | 年份 |
| market_size_billion_yuan | 市场规模（十亿元） |
| sales_volume_million | 销量（百万辆） |
| note | 口径说明 |
| source | 发布主体（中国汽车工业协会） |
| source_url | 机构官网 |
| as_of | 数据发布日 |

### market_share_2024.csv

| 字段 | 说明 |
|---|---|
| company | 企业名 |
| sales_volume_million | 销量（百万辆） |
| market_share_pct | 市占率（%） |
| by_year | 数据年份 |
| source | 发布主体（乘联会） |
| source_url | 机构官网 |
| as_of | 数据发布日 |

### gross_margin_sample.csv

- `company` / `year` / `gross_margin_pct` / `source`

## 5. 前端单一数据源

`dashboard-web/src/data/industry.ts` 是前端唯一数值来源，与上述 CSV 逐行一致；
CAGR / CR4 / 平均毛利率均由该文件现算，组件禁止硬编码结果，避免"页面数字与数据文件不一致"。

## 6. 数据核验记录

**统计口径**：市占率与 CR4 统一采用**新能源乘用车零售口径（乘联会）**，不与批发、产量口径混用。

| 数据项 | 取值 | 核验状态 | 依据 / 待办 |
|---|---|---|---|
| 2024 年新能源汽车销量 | 12.87 百万辆（1286.6 万辆） | ✅ 已核对 | 工信部《2024 年 12 月汽车工业经济运行情况》 |
| 2020 年新能源汽车销量 | 1.37 百万辆 | ⚠️ 待核实 | 需补官方原文链接 |
| 市场规模 | 1280 → 12800 亿元 | ⚠️ 待核实 | 原表头单位为 billion，按 ×10 换算为亿元，需确认口径 |
| 各企业市占率 | 比亚迪 25.4% 等 | ⚠️ 待核实 | 需与乘联会零售榜原始表格逐行核对 |
| 毛利率 | 比亚迪 13.4~19.3% / 特斯拉 25.1~17.9% | ⚠️ 待核实 | 与年报量级接近，需逐项核对分部数据 |

> 使用约束：标记「待核实」的数字不得作为报告结论的唯一依据；页面证据链同步保留核对状态，未核对条目不参与结论引用。
