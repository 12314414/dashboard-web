/**
 * 前端 API 封装
 *
 * 数据接口（kpis / finances / expenses / transactions / cards）
 *   - 本地开发 (dev)：/api/* → Node 8787，/api/industry/* → Python 8788
 *   - 生产 (GitHub Pages)：无后端，直接走 finance / industry 两套 mock
 *
 * AI 接口（why / report）
 *   - 优先：本地 Python 后端（仅 dev）
 *   - 其次：Supabase Edge Function `ai-chat`（服务端持有 DEEPSEEK_API_KEY）
 *   - 兜底：本地 mock，保证页面永不崩
 */
import * as mock from "../data/mock";
import { cagrValue, cr4Value, bydMargin, teslaMargin } from "../data/industry";

export type Mode = "finance" | "industry";

const IS_PROD = import.meta.env.PROD;

// Supabase 项目地址（去掉用户可能带上的 /rest/v1/ 后缀）
const SB_URL = (import.meta.env.VITE_SUPABASE_URL || "")
  .trim()
  .replace(/\/+$/, "")
  .replace(/\/rest\/v1$/, "")
  .replace(/\/+$/, "");
const SB_KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY || "").trim();

/** 是否具备真实 AI 能力（配置了 Supabase 函数） */
export const aiEnabled = Boolean(SB_URL && SB_KEY);

type FallbackFn = () => any;
type ChatMsg = { role: "system" | "user" | "assistant"; content: string };

/* ------------------------------ 基础请求 ------------------------------ */

async function fetchAPI<T>(path: string, fallback: FallbackFn): Promise<T> {
  if (IS_PROD) return fallback() as T;
  const local = await tryLocal<T>(path);
  return local !== null ? local : (fallback() as T);
}

async function tryLocal<T>(path: string): Promise<T | null> {
  if (IS_PROD) return null;
  try {
    const resp = await fetch(path, { headers: { Accept: "application/json" } });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const json = await resp.json();
    if (json && json.ok && json.data) return json.data as T;
    return null;
  } catch (e) {
    console.warn(`[api] ${path} 不可用，回退 mock: ${(e as Error).message}`);
    return null;
  }
}

/* ------------------------------ AI 调用 ------------------------------ */

async function callAI(messages: ChatMsg[], temperature = 0.3): Promise<string | null> {
  if (!aiEnabled) return null;
  try {
    const resp = await fetch(`${SB_URL}/functions/v1/ai-chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SB_KEY,
        Authorization: `Bearer ${SB_KEY}`,
      },
      body: JSON.stringify({ messages, temperature }),
      signal: AbortSignal.timeout(120_000),
    });
    const json = await resp.json().catch(() => null);
    if (json?.ok && typeof json.content === "string" && json.content.trim()) {
      return json.content.trim();
    }
    console.warn("[ai] 调用失败:", json?.error || `HTTP ${resp.status}`);
    return null;
  } catch (e) {
    console.warn("[ai] 异常:", (e as Error).message);
    return null;
  }
}

/** 从模型输出中提取 JSON（容忍 ```json 包裹与前后多余文字） */
function parseJsonLoose(text: string): any | null {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const raw = (fenced ? fenced[1] : text).trim();
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    return JSON.parse(raw.slice(start, end + 1));
  } catch {
    return null;
  }
}

/* ------------------------------ mock 数据 ------------------------------ */

const mockFor = (mode: Mode) => (mode === "industry" ? mock.industryKpis : mock.financeKpis);
const mockLine = (mode: Mode) => (mode === "industry" ? mock.industryLine : mock.financeLine);
const mockDonut = (mode: Mode) => (mode === "industry" ? mock.industryDonut : mock.financeDonut);
const mockTxns = (mode: Mode) => (mode === "industry" ? mock.industryTxns : mock.financeTxns);

const prefixFor = (mode: Mode) => (mode === "industry" ? "/api/industry" : "/api");

/* ------------------------------ 指标元数据 ------------------------------ */

type MetricMeta = { label: string; current: number; delta?: number; context: string };

const METRIC_META: Record<string, MetricMeta> = {
  margin: {
    label: "比亚迪平均毛利率",
    current: bydMargin.value,
    delta: 5.9,
    context:
      `比亚迪 2021-2024 年平均毛利率 ${bydMargin.value}%，由 13.4% 升至 19.3%（+5.9pp）；` +
      "同期销量由 1.37 百万辆增至 12.87 百万辆。来源：比亚迪 2021-2024 年年报。",
  },
  cagr: {
    label: "市场规模 CAGR",
    current: cagrValue,
    context:
      `新能源汽车市场规模由 2020 年 1280 亿元增至 2024 年 12800 亿元（约 1.28 万亿元），4 年复合增长率 ${cagrValue}%；` +
      "同期销量由 1.37 百万辆增至 12.87 百万辆。来源：中汽协年度产销数据。",
  },
  cr4: {
    label: "行业集中度 CR4",
    current: cr4Value,
    context:
      `2024 年 CR4 = ${cr4Value}%，其中比亚迪 25.4%、吉利新能源 5.4%、特斯拉中国 5.1%、长安新能源 4.8%，` +
      "其余合计 59.3%。来源：乘联会 2024 年零售份额数据。",
  },
};

const FALLBACK_WHY = (metric: string) => ({
  metric,
  causes: [
    "规模效应显著：销量从 1.37M → 12.87M，单位固定成本被摊薄",
    "上游碳酸锂价格回落，电池成本端改善",
    "垂直整合策略：自供电池、电机、IGBT 降低外采成本",
  ],
  evidence_needed: ["比亚迪 2024 年报分部数据", "碳酸锂月度均价（SMM/百川盈孚）"],
});

const FALLBACK_REPORT = {
  markdown: `# 新能源汽车行业 · 综合商业分析报告

> AI 生成，仅供参考。所有数字均可回溯至 data/sources/*.csv 及文末引用编号。

## 1. 市场规模与增速
2020 年市场规模 1280 亿元，2024 年增至 12800 亿元（约 1.28 万亿元），4 年复合增长率 **${cagrValue}%** [E1]；
同期销量由 1.37 百万辆增至 12.87 百万辆。

## 2. 竞争格局与集中度
2024 年市占率：比亚迪 25.4%、吉利新能源 5.4%、特斯拉中国 5.1%、长安新能源 4.8% [E2]，
**CR4 = ${cr4Value}%**，属中等集中市场，尚未形成寡头格局。

## 3. 毛利率分析
比亚迪 2021-2024 年平均毛利率 **${bydMargin.value}%**，由 13.4% 升至 19.3% [E5]；
特斯拉平均 **${teslaMargin.value}%**，由 25.1% 降至 17.9% [E6]。

## 4. 政策环境（PEST）
- 购置税减免政策延续 [E3]
- 充电基础设施体系持续完善 [E4]
- 双积分政策持续约束燃油车产能

## 5. 风险与结论
- 价格战压缩毛利空间，需跟踪月度终端折扣
- 上游碳酸锂价格波动影响成本 [E8]
- 结论：行业仍处渗透率提升期，但盈利分化加剧

## 引用
[E1] 中国汽车工业协会，2024 年中国汽车工业产销数据，2025-01-13
[E2] 乘联会，2024 年乘用车市场零售与份额数据，2025-02-08
[E3] 工业和信息化部，购置税减免政策公告，2024-01-10
[E4] 国务院办公厅，充电基础设施指导意见，2023-06-20
[E5] 比亚迪，2024 年年度报告，2025-03-26
[E6] Tesla, Inc.，2024 Form 10-K，2025-01-29
[E7] 公安部交通管理局，2024 年机动车保有量，2025-01-15
[E8] 上海有色网，2024 年碳酸锂价格走势，2024-12-30`,
  chars: 900,
};

/* ------------------------------ API ------------------------------ */

export const api = {
  /* 数据接口 */
  kpis:         <T,>(m: Mode) => fetchAPI<T>(`${prefixFor(m)}/kpis`,         () => mockFor(m)),
  finances:     <T,>(m: Mode) => fetchAPI<T>(`${prefixFor(m)}/finances`,     () => mockLine(m)),
  expenses:     <T,>(m: Mode) => fetchAPI<T>(`${prefixFor(m)}/expenses`,     () => mockDonut(m)),
  transactions: <T,>(m: Mode) => fetchAPI<T>(`${prefixFor(m)}/transactions`, () => mockTxns(m)),
  cards:        <T,>(m: Mode) => fetchAPI<T>(`${prefixFor(m)}/cards`,        () => ({
    balance: m === "industry" ? cr4Value : 2190.19,
    quickTransfer: mock.quickTransfer,
  })),

  /* 追问下钻：本地 Python → Supabase AI → mock */
  why: async <T,>(metric: string): Promise<T> => {
    const local = await tryLocal<any>(`/api/industry/why/${metric}`);
    if (local && Array.isArray(local.causes)) return local as T;

    const meta = METRIC_META[metric];
    if (meta) {
      const text = await callAI([
        {
          role: "system",
          content:
            "你是严谨的商业分析师。只基于给定数据归因，不得编造数字；证据不足时把缺口写进 evidence_needed。只输出 JSON，不要任何解释文字。",
        },
        {
          role: "user",
          content:
            `指标：${meta.label}，当前值 ${meta.current}` +
            (meta.delta !== undefined ? `，变化 ${meta.delta}` : "") +
            `。已知背景：${meta.context}\n\n` +
            `请输出严格 JSON：{"causes":["3-4 条带数据支撑的结构化归因"],"evidence_needed":["2-3 条需追加核实的证据"]}`,
        },
      ]);

      const parsed = text ? parseJsonLoose(text) : null;
      if (parsed && Array.isArray(parsed.causes) && parsed.causes.length > 0) {
        return {
          metric: meta.label,
          current: meta.current,
          delta: meta.delta,
          causes: parsed.causes.map((c: unknown) => String(c)),
          evidence_needed: Array.isArray(parsed.evidence_needed)
            ? parsed.evidence_needed.map((e: unknown) => String(e))
            : [],
        } as T;
      }
    }

    return FALLBACK_WHY(metric) as T;
  },

  /* 报告生成：本地 Python → Supabase AI → mock */
  report: async <T,>(): Promise<T> => {
    const local = await tryLocal<any>("/api/industry/report");
    if (local && typeof local.markdown === "string" && local.markdown.length > 100) return local as T;

    const text = await callAI([
      {
        role: "system",
        content:
          "你是新能源汽车行业分析师。严格基于给定数据撰写中文分析报告，禁止编造数字；每条结论后用编号引用标注来源（[E1]-[E8]），文末列出引用清单。开头必须标注「AI 生成，仅供参考」。使用 Markdown 输出，含 5 个以上小节。",
      },
      {
        role: "user",
        content:
          "基于以下事实撰写行业分析报告：\n" +
          `1) 市场规模 2020 年 1280 亿元、2024 年 12800 亿元（约 1.28 万亿元），CAGR ${cagrValue}% [E1]；销量 1.37→12.87 百万辆；\n` +
          `2) 2024 年市占率：比亚迪 25.4%、吉利新能源 5.4%、特斯拉中国 5.1%、长安新能源 4.8%，CR4 = ${cr4Value}% [E2]；\n` +
          `3) 比亚迪 2021-2024 平均毛利率 ${bydMargin.value}%（13.4%→19.3%）[E5]，特斯拉平均 ${teslaMargin.value}%（25.1%→17.9%）[E6]；\n` +
          "4) 政策：购置税减免延续 [E3]、充电基础设施指导意见 [E4]、双积分政策。\n\n" +
          "要求：包含市场规模与增速、竞争格局（CR4）、毛利率归因、PEST 政策环境、风险与结论五个部分，正文 1200 字以上，每条结论必须带 [E#] 引用。",
      },
    ], 0.4);

    if (text && text.length > 200) {
      return { markdown: text, chars: text.length } as T;
    }
    return FALLBACK_REPORT as T;
  },

  chat: async (messages: { role: string; content: string }[]): Promise<string> => {
    const text = await callAI(messages as ChatMsg[]);
    if (text) return text;
    return "（离线演示）当前未连接大模型服务。可点击上方快捷追问，查看基于本地 CSV 现算的归因与证据。";
  },
};
