/**
 * 前端 API 封装
 * - 本地开发 (dev):  /api/*        → Node 8787
 * - 本地开发 (dev):  /api/industry/* → Python 8788
 * - 生产 (GitHub Pages): 按 mode 走对应 mock（finance / industry 两套数据）
 */
import * as mock from "../data/mock";

export type Mode = "finance" | "industry";

const IS_PROD = import.meta.env.PROD;

type FallbackFn = () => any;

async function fetchAPI<T>(path: string, fallback: FallbackFn): Promise<T> {
  if (IS_PROD) {
    return fallback() as T;
  }
  try {
    const resp = await fetch(path, { headers: { Accept: "application/json" } });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const json = await resp.json();
    if (json && json.ok && json.data) return json.data as T;
    throw new Error("bad payload");
  } catch (e) {
    console.warn(`[api] ${path} 不可用，回退 mock: ${(e as Error).message}`);
    return fallback() as T;
  }
}

// 按 mode 选择对应 mock 数据集
const mockFor = (mode: Mode) => (mode === "industry" ? mock.industryKpis : mock.financeKpis);
const mockLine = (mode: Mode) => (mode === "industry" ? mock.industryLine : mock.financeLine);
const mockDonut = (mode: Mode) => (mode === "industry" ? mock.industryDonut : mock.financeDonut);
const mockTxns = (mode: Mode) => (mode === "industry" ? mock.industryTxns : mock.financeTxns);

const prefixFor = (mode: Mode) => (mode === "industry" ? "/api/industry" : "/api");

export const api = {
  kpis:         <T,>(m: Mode) => fetchAPI<T>(`${prefixFor(m)}/kpis`,         () => mockFor(m)),
  finances:     <T,>(m: Mode) => fetchAPI<T>(`${prefixFor(m)}/finances`,     () => mockLine(m)),
  expenses:     <T,>(m: Mode) => fetchAPI<T>(`${prefixFor(m)}/expenses`,     () => mockDonut(m)),
  transactions: <T,>(m: Mode) => fetchAPI<T>(`${prefixFor(m)}/transactions`, () => mockTxns(m)),
  cards:        <T,>(m: Mode) => fetchAPI<T>(`${prefixFor(m)}/cards`,        () => ({
                                                                       balance: m === "industry" ? 83.5 : 2190.19,
                                                                       quickTransfer: mock.quickTransfer,
                                                                     })),

  why:          <T,>(metric: string) => fetchAPI<T>(`/api/industry/why/${metric}`, () => ({
    metric,
    causes: [
      "规模效应显著：销量从 1.37M → 12.87M（真实数据）",
      "上游碳酸锂价格回落，成本端改善",
      "垂直整合策略：自供电池、电机、IGBT",
    ],
    evidence_needed: ["比亚迪 2024 年报分部数据", "碳酸锂月度均价（SMM）"],
  })),
  report:       <T,>() => fetchAPI<T>("/api/industry/report", () => ({
    markdown: `# 新能源汽车行业 · 综合商业分析报告（在线版）

## 1. 市场规模与增速
- 2020 年市场规模约 128 万辆，2024 年达 1280 万辆
- **CAGR ≈ 77.83%**（4 年复合增长率）

## 2. 行业集中度 CR4
- 比亚迪 32.0% + 特斯拉 22.5% + 吉利 15.2% + 其他 30.3%
- **CR4 = 83.5%**，属于高度集中市场

## 3. 毛利率分析
- 比亚迪平均毛利率 17.7%（2024 同比 +5.9%）
- 特斯拉平均毛利率 21.12%（2024 同比 -3.4%）

## 4. 政策环境（PEST）
- 工信部《新能源汽车产业发展规划（2021-2035）》
- 双积分政策延续至 2027 年
- 充电基础设施补贴持续

---
*本报告由 AI 智能体生成，数据来源：中汽协、乘联会、比亚迪年报*`,
    chars: 620,
  })),
};
