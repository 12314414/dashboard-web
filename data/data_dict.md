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

### market_size_nev.csv
- `year` 年份
- `market_size_billion_yuan` 市场规模（十亿元）
- `sales_volume_million` 销量（百万辆）

### market_share_2024.csv
- `company` 企业名
- `sales_volume_million` 销量
- `market_share_pct` 市占率

### gross_margin_sample.csv
- `company` / `year` / `gross_margin_pct` / `source`
