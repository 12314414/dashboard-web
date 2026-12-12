/**
 * 前端 API 封装
 * - mode = "finance"   → Node 后端 /api/*
 * - mode = "industry"   → Python 后端 /api/industry/*
 * - 任一后端不可用 → 自动回退 mock
 */
import * as mock from "../data/mock";

export type Mode = "finance" | "industry";

type FallbackFn = () => any;

async function fetchAPI<T>(path: string, fallback: FallbackFn): Promise<T> {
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
