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
    label: "比亚迪毛利率",
    current: 19.3,
    delta: 5.9,
    context: "2020-2024 年比亚迪平均毛利率由 13.4% 升至 19.3%，同期销量由 1.37 百万辆增至 12.87 百万辆。",
  },
  cagr: {
    label: "市场规模 CAGR",
    current: 77.83,
    context: "新能源汽车市场规模由 2020 年 128 万辆增至 2024 年 1280 万辆，4 年复合增长率 77.83%。",
  },
  cr4: {
    label: "行业集中度 CR4",
    current: 83.5,
    context: "2024 年 CR4 = 83.5%，其中比亚迪 32.0%、特斯拉中国 22.5%、吉利 15.2%，其余合计约 30.3%。",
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

## 1. 市场规模与增速
- 2020 年约 128 万辆，2024 年约 1280 万辆
- **CAGR ≈ 77.83%**（4 年复合增长率）

## 2. 行业集中度 CR4
- 比亚迪 32.0% + 特斯拉中国 22.5% + 吉利 15.2% + 其他 30.3%
- **CR4 = 83.5%**，属高度集中市场

## 3. 毛利率分析
- 比亚迪平均毛利率 17.7%（2024 同比 +5.9%）
- 特斯拉平均毛利率 21.12%（2024 同比 -3.4%）

## 4. 政策环境（PEST）
- 工信部《新能源汽车产业发展规划（2021-2035）》
- 双积分政策延续，充电基础设施补贴持续

---
*本报告由 AI 智能体生成；数据来源：中汽协、乘联会、比亚迪年报*`,
  chars: 620,
};

/* ------------------------------ API ------------------------------ */

export const api = {
  /* 数据接口 */
  kpis:         <T,>(m: Mode) => fetchAPI<T>(`${prefixFor(m)}/kpis`,         () => mockFor(m)),
  finances:     <T,>(m: Mode) => fetchAPI<T>(`${prefixFor(m)}/finances`,     () => mockLine(m)),
  expenses:     <T,>(m: Mode) => fetchAPI<T>(`${prefixFor(m)}/expenses`,     () => mockDonut(m)),
  transactions: <T,>(m: Mode) => fetchAPI<T>(`${prefixFor(m)}/transactions`, () => mockTxns(m)),
  cards:        <T,>(m: Mode) => fetchAPI<T>(`${prefixFor(m)}/cards`,        () => ({
    balance: m === "industry" ? 83.5 : 2190.19,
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
          "你是新能源汽车行业分析师。严格基于给定数据撰写中文分析报告，禁止编造数字；每条结论后标注数据来源，例如 [来源：比亚迪2024年报]。使用 Markdown 输出，含 5 个以上小节。",
      },
      {
        role: "user",
        content:
          "基于以下事实撰写行业分析报告：\n" +
          "1) 市场规模 2020 年 128 万辆、2024 年 1280 万辆，CAGR 77.83%；\n" +
          "2) 2024 年市占率：比亚迪 32.0%、特斯拉中国 22.5%、吉利 15.2%，CR4 = 83.5%；\n" +
          "3) 比亚迪 2020-2024 平均毛利率 17.7%（2024 同比 +5.9%），特斯拉平均 21.12%（2024 同比 -3.4%）；\n" +
          "4) 政策：工信部《新能源汽车产业发展规划（2021-2035）》、双积分政策、充电基础设施补贴。\n\n" +
          "要求：包含市场规模与增速、竞争格局（CR4）、毛利率归因、PEST 政策环境、风险与结论五个部分，正文 1200 字以上。",
      },
    ], 0.4);

    if (text && text.length > 200) {
      return { markdown: text, chars: text.length } as T;
    }
    return FALLBACK_REPORT as T;
  },
};
