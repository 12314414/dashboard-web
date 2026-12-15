/**
 * 前端 API 封装
 * - 本地开发 (dev):  /api/*        → Node 8787
 * - 本地开发 (dev):  /api/industry/* → Python 8788
 * - 生产 (GitHub Pages): 自动回退 mock（无后端）
 * - 未来接入 Supabase Functions 后：通过 NEXT_PUBLIC_AI_PROXY_URL 走中转
 */
import * as mock from "../data/mock";

export type Mode = "finance" | "industry";

// 生产环境（GitHub Pages）直接走 mock，不走后端
const IS_PROD = import.meta.env.PROD;

type FallbackFn = () => any;

async function fetchAPI<T>(path: string, fallback: FallbackFn): Promise<T> {
  // 生产环境直接返回 mock，避免无效请求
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

const prefixFor = (mode: Mode) => (mode === "industry" ? "/api/industry" : "/api");

export const api = {
  kpis:         <T,>(m: Mode) => fetchAPI<T>(`${prefixFor(m)}/kpis`,         () => mock.kpis),
  finances:     <T,>(m: Mode) => fetchAPI<T>(`${prefixFor(m)}/finances`,     () => mock.lineSeries),
  expenses:     <T,>(m: Mode) => fetchAPI<T>(`${prefixFor(m)}/expenses`,     () => mock.donutSeries),
  transactions: <T,>(m: Mode) => fetchAPI<T>(`${prefixFor(m)}/transactions`, () => mock.transactions),
  cards:        <T,>(m: Mode) => fetchAPI<T>(`${prefixFor(m)}/cards`,        () => ({
                                                                       balance: 2190.19,
                                                                       quickTransfer: mock.quickTransfer,
                                                                     })),

  // 仅行业模式
  why:          <T,>(metric: string) => fetchAPI<T>(`/api/industry/why/${metric}`, () => ({
                                                                               metric, causes: [], evidence_needed: [],
                                                                             })),
  report:       <T,>() => fetchAPI<T>("/api/industry/report", () => ({ markdown: "（mock 报告）", chars: 0 })),
};
