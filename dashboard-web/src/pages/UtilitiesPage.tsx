/**
 * Utilities 页：把分析过程做成可操作的小工具
 *
 *   1. CAGR 计算器   —— 任意输入现算，公式 + 代入 + 结果三段式
 *   2. 单位换算      —— 十亿元 / 亿元 / 万亿元，辆 / 万辆 / 百万辆
 *   3. CSV 校验器    —— 按数据字典字段表校验列名、类型、空值
 *   4. 报告导出      —— 由本地数据生成 Markdown / Word（.doc），不经大模型
 */
import { useMemo, useState } from "react";
import { Calculator, ArrowLeftRight, FileCheck2, FileDown, Upload } from "lucide-react";
import {
  marketSize, marketShare2024, grossMargin, calculations,
  cagrValue, cr4Value, bydMargin, teslaMargin, shareCaliber,
  firstSizeYiYuan, lastSizeYiYuan, periodYears,
} from "../data/industry";
import {
  cagrPct, convertUnit, MONEY_UNITS, VOLUME_UNITS, fmt,
  validateCsv, buildDocHtml, type CsvField,
} from "../lib/calc";

/* ------------------------------ 校验用的字段表（与 data/data_dict.md 一致） ------------------------------ */

const SCHEMAS: { key: string; label: string; fields: CsvField[] }[] = [
  {
    key: "size",
    label: "market_size_nev.csv（市场规模）",
    fields: [
      { name: "year", type: "number" },
      { name: "market_size_billion_yuan", type: "number" },
      { name: "sales_volume_million", type: "number" },
      { name: "note", type: "string" },
      { name: "source", type: "string" },
      { name: "source_url", type: "string" },
      { name: "as_of", type: "string" },
    ],
  },
  {
    key: "share",
    label: "market_share_2024.csv（市占率）",
    fields: [
      { name: "company", type: "string" },
      { name: "sales_volume_million", type: "number" },
      { name: "market_share_pct", type: "number" },
      { name: "by_year", type: "number" },
      { name: "source", type: "string" },
      { name: "source_url", type: "string" },
      { name: "as_of", type: "string" },
    ],
  },
  {
    key: "margin",
    label: "gross_margin_sample.csv（毛利率）",
    fields: [
      { name: "company", type: "string" },
      { name: "year", type: "number" },
      { name: "gross_margin_pct", type: "number" },
    ],
  },
];

/** 由本地数据拼出的确定性报告（不含任何模型生成内容） */
const REPORT_MD = `# 新能源汽车行业 · 数据分析报告

> 本报告由前端根据 data/sources/*.csv 现算生成，未经大模型改写，所有数字均可复算。

## 一、市场规模
${marketSize[0].year} 年 ${firstSizeYiYuan} 亿元，${marketSize[marketSize.length - 1].year} 年 ${lastSizeYiYuan} 亿元，
${periodYears} 年复合增长率 **${cagrValue}%**。

## 二、竞争格局
口径：${shareCaliber}。
${[...marketShare2024]
  .sort((a, b) => b.sharePct - a.sharePct)
  .slice(0, 4)
  .map((r) => `- ${r.company}：${r.sharePct}%`)
  .join("\n")}
- **CR4 = ${cr4Value}%**

## 三、毛利率
- 比亚迪 ${bydMargin.rows[0].year}-${bydMargin.rows[bydMargin.rows.length - 1].year} 平均 ${bydMargin.value}%
- 特斯拉 同期平均 ${teslaMargin.value}%

## 四、计算过程
${calculations.map((c) => `### ${c.title}\n- 公式：${c.formula}\n- 代入：${c.subst}\n- 结果：${c.result}\n- 来源：${c.source}`).join("\n\n")}

## 五、数据说明
- 市场规模原始字段单位为十亿元，展示时 ×10 换算为亿元。
- 市占率为零售口径，与批发口径不可直接比较。
- 标「待核实」的数据不得作为结论唯一依据。
`;

function Section({ icon: Icon, title, desc, children }: {
  icon: typeof Calculator; title: string; desc?: string; children: React.ReactNode;
}) {
  return (
    <section className="bg-white dark:bg-slate-800 rounded-card p-5 shadow-card">
      <div className="flex items-center gap-2">
        <Icon size={16} strokeWidth={1.8} className="text-brand shrink-0" />
        <h3 className="font-semibold text-ink dark:text-slate-100">{title}</h3>
        {desc && <span className="text-xs text-sub hidden sm:inline">· {desc}</span>}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

const inputCls =
  "border border-slate-200 dark:border-slate-600 rounded-chip px-2 py-1.5 bg-transparent text-sm w-full";

export default function UtilitiesPage() {
  /* ---------- CAGR 计算器 ---------- */
  const [firstVal, setFirstVal] = useState(String(firstSizeYiYuan));
  const [lastVal, setLastVal] = useState(String(lastSizeYiYuan));
  const [years, setYears] = useState(String(periodYears));

  const calc = useMemo(() => {
    const f = Number(firstVal);
    const l = Number(lastVal);
    const y = Number(years);
    const v = cagrPct(f, l, y);
    return { f, l, y, v, ok: Number.isFinite(v) };
  }, [firstVal, lastVal, years]);

  /* ---------- 单位换算 ---------- */
  const [amount, setAmount] = useState("1280");
  const [kind, setKind] = useState<"money" | "volume">("money");
  const [fromUnit, setFromUnit] = useState("十亿元");
  const [toUnit, setToUnit] = useState("亿元");

  const units = kind === "money" ? MONEY_UNITS : VOLUME_UNITS;
  const converted = convertUnit(Number(amount), fromUnit, toUnit, kind);

  const switchKind = (k: "money" | "volume") => {
    setKind(k);
    if (k === "money") { setFromUnit("十亿元"); setToUnit("亿元"); }
    else { setFromUnit("万辆"); setToUnit("辆"); }
  };

  /* ---------- CSV 校验器 ---------- */
  const [schemaKey, setSchemaKey] = useState("size");
  const [report, setReport] = useState<ReturnType<typeof validateCsv> | null>(null);
  const [fileName, setFileName] = useState("");

  const onFile = async (file?: File) => {
    if (!file) return;
    setFileName(file.name);
    const text = await file.text();
    const schema = SCHEMAS.find((s) => s.key === schemaKey)!;
    setReport(validateCsv(text, schema.fields));
  };

  /* ---------- 导出 ---------- */
  const download = (content: string, name: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-[fadeIn_.3s_ease-out]">
      <div className="bg-white dark:bg-slate-800 rounded-card p-6 shadow-card">
        <h2 className="text-xl font-semibold">分析工具集</h2>
        <p className="text-sm text-sub mt-1">
          四个独立小工具，用来复核系统给出的每个数字。默认值取自当前数据集，可任意改。
        </p>
      </div>

      {/* CAGR 计算器 */}
      <Section icon={Calculator} title="CAGR 计算器" desc="输入起止值与年数即时重算">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="text-xs text-sub">
            期初值
            <input value={firstVal} onChange={(e) => setFirstVal(e.target.value)} className={`mt-1 ${inputCls}`} />
          </label>
          <label className="text-xs text-sub">
            期末值
            <input value={lastVal} onChange={(e) => setLastVal(e.target.value)} className={`mt-1 ${inputCls}`} />
          </label>
          <label className="text-xs text-sub">
            年数
            <input value={years} onChange={(e) => setYears(e.target.value)} className={`mt-1 ${inputCls}`} />
          </label>
        </div>
        <div className="mt-3 rounded-chip bg-slate-50 dark:bg-slate-700/40 p-3 font-mono text-[11px] text-sub break-all">
          公式：CAGR = (期末值 ÷ 期初值)^(1 ÷ 年数) − 1
          <br />
          代入：({calc.l} ÷ {calc.f})^(1 ÷ {calc.y}) − 1
          <br />
          结果：{calc.ok ? `${calc.v}%` : "输入非法（需正数且年数大于 0）"}
        </div>
      </Section>

      {/* 单位换算 */}
      <Section icon={ArrowLeftRight} title="单位换算" desc="金额与销量两套口径">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <button
            onClick={() => switchKind("money")}
            className={`px-3 py-1.5 rounded-chip text-xs ${kind === "money" ? "bg-brand text-white" : "bg-slate-50 dark:bg-slate-700 text-sub"}`}
          >
            金额
          </button>
          <button
            onClick={() => switchKind("volume")}
            className={`px-3 py-1.5 rounded-chip text-xs ${kind === "volume" ? "bg-brand text-white" : "bg-slate-50 dark:bg-slate-700 text-sub"}`}
          >
            销量
          </button>
          <input
            value={amount} onChange={(e) => setAmount(e.target.value)}
            className="ml-2 border border-slate-200 dark:border-slate-600 rounded-chip px-2 py-1.5 bg-transparent w-32"
          />
          <select value={fromUnit} onChange={(e) => setFromUnit(e.target.value)} className={inputCls + " w-28"}>
            {units.map((u) => <option key={u} value={u}>{u}</option>)}
          </select>
          <span className="text-sub">→</span>
          <select value={toUnit} onChange={(e) => setToUnit(e.target.value)} className={inputCls + " w-28"}>
            {units.map((u) => <option key={u} value={u}>{u}</option>)}
          </select>
          <span className="ml-2 text-lg font-semibold text-brand">
            {Number.isFinite(converted) ? fmt(converted, 4) : "—"}
          </span>
        </div>
        <p className="mt-2 text-xs text-sub">
          换算基准：1 十亿元 = 10 亿元 = 0.001 万亿元；1 百万辆 = 100 万辆 = 1,000,000 辆。
        </p>
      </Section>

      {/* CSV 校验器 */}
      <Section icon={FileCheck2} title="CSV 校验器" desc="按数据字典检查列名、类型与空值">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <select
            value={schemaKey}
            onChange={(e) => { setSchemaKey(e.target.value); setReport(null); setFileName(""); }}
            className={inputCls + " max-w-md"}
          >
            {SCHEMAS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
          </select>
          <label className="flex items-center gap-1 px-3 py-1.5 rounded-chip bg-indigo-50 text-brand text-xs cursor-pointer hover:bg-brand hover:text-white">
            <Upload size={12} /> 选择 CSV
            <input
              type="file" accept=".csv,text/csv" className="hidden"
              onChange={(e) => onFile(e.target.files?.[0])}
            />
          </label>
          {fileName && <span className="text-xs text-sub truncate max-w-[200px]">{fileName}</span>}
        </div>

        {report && (
          <div className="mt-3 text-xs space-y-2">
            <div className="flex flex-wrap gap-2">
              <span className={`px-2 py-0.5 rounded-chip ${report.ok ? "bg-emerald-50 text-ok" : "bg-amber-50 text-warn"}`}>
                {report.ok ? "校验通过" : "存在问题"}
              </span>
              <span className="px-2 py-0.5 rounded-chip bg-slate-50 dark:bg-slate-700 text-sub">
                数据行 {report.rows}
              </span>
              {report.missing.length > 0 && (
                <span className="px-2 py-0.5 rounded-chip bg-amber-50 text-warn">
                  缺列：{report.missing.join("、")}
                </span>
              )}
              {report.extra.length > 0 && (
                <span className="px-2 py-0.5 rounded-chip bg-slate-50 dark:bg-slate-700 text-sub">
                  多余列：{report.extra.join("、")}
                </span>
              )}
            </div>
            {report.issues.length > 0 && (
              <div className="max-h-40 overflow-auto rounded-chip border border-slate-100 dark:border-slate-700">
                <table className="w-full">
                  <thead>
                    <tr className="text-muted">
                      <th className="text-left px-2 py-1">行</th>
                      <th className="text-left px-2 py-1">字段</th>
                      <th className="text-left px-2 py-1">值</th>
                      <th className="text-left px-2 py-1">原因</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.issues.slice(0, 50).map((it, i) => (
                      <tr key={i} className="border-t border-slate-100 dark:border-slate-700">
                        <td className="px-2 py-1">{it.row}</td>
                        <td className="px-2 py-1 font-mono">{it.field}</td>
                        <td className="px-2 py-1 text-sub">{it.value || "（空）"}</td>
                        <td className="px-2 py-1 text-warn">{it.reason}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {report.ok && (
              <p className="text-sub">列名与字段表一致，数值列均可解析，未发现空值。</p>
            )}
          </div>
        )}
      </Section>

      {/* 报告导出 */}
      <Section icon={FileDown} title="报告导出" desc="由本地数据生成，不经大模型">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => download(REPORT_MD, "industry_report.md", "text/markdown;charset=utf-8")}
            className="px-3 py-1.5 rounded-chip bg-indigo-50 text-brand text-xs hover:bg-brand hover:text-white"
          >
            下载 Markdown
          </button>
          <button
            onClick={() => download(buildDocHtml("新能源汽车行业数据分析报告", REPORT_MD), "industry_report.doc", "application/msword;charset=utf-8")}
            className="px-3 py-1.5 rounded-chip bg-indigo-50 text-brand text-xs hover:bg-brand hover:text-white"
          >
            下载 Word（.doc）
          </button>
        </div>
        <pre className="mt-3 max-h-64 overflow-auto whitespace-pre-wrap rounded-chip bg-slate-50 dark:bg-slate-700/40 p-3 text-[11px] leading-relaxed text-slate-700 dark:text-slate-200">
{REPORT_MD}
        </pre>
        <p className="mt-2 text-xs text-sub">
          Word 采用 .doc（HTML 版式）打包，双击即可用 Word 打开并继续编辑，不引入额外依赖。
          报告中的数字与页面完全一致，因为都来自同一份 industry.ts。
        </p>
      </Section>
    </div>
  );
}
