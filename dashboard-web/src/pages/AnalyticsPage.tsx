/**
 * Analytics 页：把 Dashboard 上「只能看」的结论变成「可以自己算」的分析台
 *
 * 三个可交互块：
 *   1. 指标对比台 —— 任选两个指标同图（双 Y 轴），验证相关性
 *   2. 区间重算   —— 自定义起止年份，CAGR / 累计增幅随之重算并展示代入过程
 *   3. 集中度测算 —— 勾选企业实时算 CRn，明确分子分母
 * 底部明细表可导出 CSV（带 source / as_of 列，满足「数字可回溯」）
 */
import { useMemo, useState } from "react";
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend,
} from "recharts";
import { Download, SlidersHorizontal, Gauge, Table2 } from "lucide-react";
import {
  marketSize, marketShare2024, grossMargin,
  shareCaliber, cagrValue, periodYears,
} from "../data/industry";
import { cagrPct, growthPct, sumOf, r2, fmt } from "../lib/calc";

/* ------------------------------ 指标定义 ------------------------------ */

type SeriesKey = "size" | "sales" | "byd" | "tsla";

const SERIES: { key: SeriesKey; label: string; unit: string; color: string }[] = [
  { key: "size",  label: "市场规模",      unit: "亿元", color: "#4F46E5" },
  { key: "sales", label: "销量",          unit: "万辆", color: "#0EA5E9" },
  { key: "byd",   label: "比亚迪毛利率",  unit: "%",    color: "#10B981" },
  { key: "tsla",  label: "特斯拉毛利率",  unit: "%",    color: "#F59E0B" },
];

/** 某指标在某年的取值；缺年份返回 null（图表断线，不插值编造） */
function valueOf(key: SeriesKey, year: number): number | null {
  if (key === "size") {
    const row = marketSize.find((r) => r.year === year);
    return row ? r2(row.sizeBillionYuan * 10) : null;
  }
  if (key === "sales") {
    const row = marketSize.find((r) => r.year === year);
    return row ? r2(row.salesMillion * 100) : null;
  }
  const company = key === "byd" ? "比亚迪" : "特斯拉";
  const row = grossMargin.find((r) => r.company === company && r.year === year);
  return row ? row.pct : null;
}

const YEARS = marketSize.map((r) => r.year);

export default function AnalyticsPage() {
  const [a, setA] = useState<SeriesKey>("size");
  const [b, setB] = useState<SeriesKey>("sales");
  const [from, setFrom] = useState(YEARS[0]);
  const [to, setTo] = useState(YEARS[YEARS.length - 1]);

  // 集中度：默认勾选前 4 家（不含「其他」）
  const companies = useMemo(
    () => marketShare2024.filter((r) => r.company !== "其他"),
    []
  );
  const [picked, setPicked] = useState<string[]>(
    [...marketShare2024]
      .filter((r) => r.company !== "其他")
      .sort((x, y) => y.sharePct - x.sharePct)
      .slice(0, 4)
      .map((r) => r.company)
  );

  const chartData = useMemo(
    () => YEARS.map((y) => ({ year: String(y), [a]: valueOf(a, y), [b]: valueOf(b, y) })),
    [a, b]
  );

  const metaA = SERIES.find((s) => s.key === a)!;
  const metaB = SERIES.find((s) => s.key === b)!;

  /* ---------- 区间重算 ---------- */
  const range = useMemo(() => {
    const lo = Math.min(from, to);
    const hi = Math.max(from, to);
    const firstRow = marketSize.find((r) => r.year === lo);
    const lastRow = marketSize.find((r) => r.year === hi);
    if (!firstRow || !lastRow || lo === hi) return null;
    const years = hi - lo;
    return {
      lo, hi, years,
      sizeFirst: r2(firstRow.sizeBillionYuan * 10),
      sizeLast: r2(lastRow.sizeBillionYuan * 10),
      salesFirst: r2(firstRow.salesMillion * 100),
      salesLast: r2(lastRow.salesMillion * 100),
      sizeCagr: cagrPct(firstRow.sizeBillionYuan, lastRow.sizeBillionYuan, years),
      salesCagr: cagrPct(firstRow.salesMillion, lastRow.salesMillion, years),
      sizeGrowth: growthPct(firstRow.sizeBillionYuan, lastRow.sizeBillionYuan),
      salesGrowth: growthPct(firstRow.salesMillion, lastRow.salesMillion),
    };
  }, [from, to]);

  /* ---------- 集中度 ---------- */
  const cr = useMemo(() => {
    const rows = companies.filter((c) => picked.includes(c.company));
    const value = sumOf(rows.map((r) => r.sharePct));
    return { rows, value, rest: r2(100 - value) };
  }, [picked, companies]);

  /* ---------- 明细表导出 ---------- */
  const exportCsv = () => {
    const head = "year,market_size_yi_yuan,sales_wan,note,source,source_url,as_of";
    const body = marketSize
      .map((r) =>
        [
          r.year,
          r2(r.sizeBillionYuan * 10),
          r2(r.salesMillion * 100),
          "前端现算视图",
          "中国汽车工业协会",
          "https://www.caam.org.cn",
          "2025-01-13",
        ].join(",")
      )
      .join("\n");
    const blob = new Blob([`${head}\n${body}\n`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const el = document.createElement("a");
    el.href = url;
    el.download = "analytics_view.csv";
    el.click();
    URL.revokeObjectURL(url);
  };

  const toggle = (name: string) =>
    setPicked((p) => (p.includes(name) ? p.filter((x) => x !== name) : [...p, name]));

  return (
    <div className="space-y-6 animate-[fadeIn_.3s_ease-out]">
      {/* 说明 */}
      <div className="bg-white dark:bg-slate-800 rounded-card p-6 shadow-card">
        <h2 className="text-xl font-semibold">分析工作台</h2>
        <p className="text-sm text-sub mt-1">
          所有数值来自 <span className="font-mono text-xs">data/sources/*.csv</span>，改动筛选条件即时重算，
          不存在预先写死的结果。市占率口径：{shareCaliber}。
        </p>
      </div>

      {/* 指标对比台 */}
      <section className="bg-white dark:bg-slate-800 rounded-card p-5 shadow-card">
        <div className="flex flex-wrap items-center gap-3">
          <SlidersHorizontal size={16} className="text-brand" />
          <h3 className="font-semibold">指标对比台</h3>
          <div className="ml-auto flex flex-wrap items-center gap-2 text-sm">
            <select
              value={a}
              onChange={(e) => setA(e.target.value as SeriesKey)}
              className="border border-slate-200 dark:border-slate-600 rounded-chip px-2 py-1 bg-transparent"
            >
              {SERIES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
            </select>
            <span className="text-sub text-xs">VS</span>
            <select
              value={b}
              onChange={(e) => setB(e.target.value as SeriesKey)}
              className="border border-slate-200 dark:border-slate-600 rounded-chip px-2 py-1 bg-transparent"
            >
              {SERIES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
            </select>
          </div>
        </div>

        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis dataKey="year" tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
              <YAxis yAxisId="left" tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
              <Tooltip
                formatter={(v: number, name: string) => [`${fmt(v)}`, name]}
                contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #E2E8F0" }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line
                yAxisId="left" type="monotone" dataKey={a} name={`${metaA.label}（${metaA.unit}）`}
                stroke={metaA.color} strokeWidth={2.4} dot={{ r: 3 }} connectNulls={false}
              />
              <Line
                yAxisId="right" type="monotone" dataKey={b} name={`${metaB.label}（${metaB.unit}）`}
                stroke={metaB.color} strokeWidth={2.4} dot={{ r: 3 }} connectNulls={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-2 text-xs text-sub">
          左右双轴，单位不同不可直接比大小，只用于观察趋势是否同步。毛利率仅有 2021-2024 数据，缺年份保持断线。
        </p>
      </section>

      {/* 区间重算 */}
      <section className="bg-white dark:bg-slate-800 rounded-card p-5 shadow-card">
        <div className="flex flex-wrap items-center gap-3">
          <Gauge size={16} className="text-brand" />
          <h3 className="font-semibold">区间重算</h3>
          <div className="ml-auto flex items-center gap-2 text-sm">
            <select
              value={from} onChange={(e) => setFrom(Number(e.target.value))}
              className="border border-slate-200 dark:border-slate-600 rounded-chip px-2 py-1 bg-transparent"
            >
              {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
            <span className="text-sub text-xs">→</span>
            <select
              value={to} onChange={(e) => setTo(Number(e.target.value))}
              className="border border-slate-200 dark:border-slate-600 rounded-chip px-2 py-1 bg-transparent"
            >
              {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        </div>

        {range ? (
          <>
            <div className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                ["市场规模 CAGR", `${range.sizeCagr}%`, `${range.sizeFirst} → ${range.sizeLast} 亿元`],
                ["销量 CAGR", `${range.salesCagr}%`, `${range.salesFirst} → ${range.salesLast} 万辆`],
                ["市场规模累计增幅", `${range.sizeGrowth}%`, `${range.years} 年`],
                ["销量累计增幅", `${range.salesGrowth}%`, `${range.years} 年`],
              ].map(([k, v, s]) => (
                <div key={k} className="rounded-chip bg-slate-50 dark:bg-slate-700/40 px-3 py-3">
                  <p className="text-xs text-sub">{k}</p>
                  <p className="text-lg font-semibold text-ink dark:text-slate-100">{v}</p>
                  <p className="text-[11px] text-sub mt-0.5">{s}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 rounded-chip border border-slate-100 dark:border-slate-700 p-3 font-mono text-[11px] text-sub break-all">
              CAGR = ({range.sizeLast} ÷ {range.sizeFirst})^(1 ÷ {range.years}) − 1 = {range.sizeCagr}%
              <br />
              累计增幅 = ({range.sizeLast} − {range.sizeFirst}) ÷ {range.sizeFirst} = {range.sizeGrowth}%
            </div>
            {range.years !== periodYears && (
              <p className="mt-2 text-xs text-warn">
                注意：当前区间为 {range.years} 年，与报告基准区间（{periodYears} 年，CAGR {cagrValue}%）不同，引用时须标明区间。
              </p>
            )}
          </>
        ) : (
          <p className="mt-4 text-sm text-sub">起止年份相同，无法计算增长率，请选择不同年份。</p>
        )}
      </section>

      {/* 集中度测算 */}
      <section className="bg-white dark:bg-slate-800 rounded-card p-5 shadow-card">
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="font-semibold">集中度测算器</h3>
          <span className="text-xs text-sub">勾选企业 → 实时计算合计份额</span>
          <div className="ml-auto text-right">
            <p className="text-xs text-sub">CR{picked.length}</p>
            <p className="text-xl font-semibold text-brand">{cr.value}%</p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 lg:grid-cols-3 gap-2">
          {companies.map((c) => {
            const on = picked.includes(c.company);
            return (
              <label
                key={c.company}
                className={`flex items-center gap-2 px-3 py-2 rounded-chip text-sm cursor-pointer border transition ${
                  on
                    ? "border-brand bg-indigo-50 dark:bg-indigo-500/10 text-ink dark:text-slate-100"
                    : "border-slate-100 dark:border-slate-700 text-sub"
                }`}
              >
                <input
                  type="checkbox" checked={on} onChange={() => toggle(c.company)}
                  className="w-4 h-4 accent-indigo-600"
                />
                <span className="truncate">{c.company}</span>
                <span className="ml-auto font-mono text-xs">{c.sharePct}%</span>
              </label>
            );
          })}
        </div>

        <div className="mt-3 rounded-chip bg-slate-50 dark:bg-slate-700/40 p-3 text-[11px] font-mono text-sub break-all">
          CR{picked.length} = {cr.rows.length ? cr.rows.map((r) => `${r.company} ${r.sharePct}%`).join(" + ") : "（未选择）"}
          {" = "}
          {cr.value}%，其余企业合计 {cr.rest}%
        </div>
        <p className="mt-2 text-xs text-sub">
          分母为 2024 年中国新能源乘用车零售总量（{shareCaliber}）；「其他」为未单独列出的企业集合，不参与勾选以免重复计算。
        </p>
      </section>

      {/* 明细表 */}
      <section className="bg-white dark:bg-slate-800 rounded-card p-5 shadow-card">
        <div className="flex items-center gap-2">
          <Table2 size={16} className="text-brand" />
          <h3 className="font-semibold">年度明细</h3>
          <button
            onClick={exportCsv}
            className="ml-auto flex items-center gap-1 px-3 py-1.5 rounded-chip bg-indigo-50 text-brand text-xs hover:bg-brand hover:text-white"
          >
            <Download size={12} /> 导出 CSV
          </button>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-muted">
                <th className="text-left font-medium py-2">年份</th>
                <th className="text-right font-medium py-2">市场规模（亿元）</th>
                <th className="text-right font-medium py-2">销量（万辆）</th>
                <th className="text-right font-medium py-2">规模同比</th>
                <th className="text-right font-medium py-2">销量同比</th>
              </tr>
            </thead>
            <tbody>
              {marketSize.map((r, i) => {
                const prev = marketSize[i - 1];
                return (
                  <tr key={r.year} className="border-t border-slate-100 dark:border-slate-700">
                    <td className="py-2 font-medium">{r.year}</td>
                    <td className="py-2 text-right">{fmt(r2(r.sizeBillionYuan * 10))}</td>
                    <td className="py-2 text-right">{fmt(r2(r.salesMillion * 100))}</td>
                    <td className="py-2 text-right text-sub">
                      {prev ? `${growthPct(prev.sizeBillionYuan, r.sizeBillionYuan)}%` : "—"}
                    </td>
                    <td className="py-2 text-right text-sub">
                      {prev ? `${growthPct(prev.salesMillion, r.salesMillion)}%` : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-sub">
          来源：中国汽车工业协会（as_of 2025-01-13）；市场规模原始字段为十亿元，此处按 ×10 换算为亿元。
        </p>
      </section>
    </div>
  );
}
