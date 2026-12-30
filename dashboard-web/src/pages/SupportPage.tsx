/**
 * Support 页：把「技术说明 / 口径字典 / 证据链 / 伦理与局限」做成可点开的页面
 * 所有数字与状态都从 data/industry.ts 读取，避免与报告正文不一致
 */
import { useState } from "react";
import {
  BookOpen, Ruler, ShieldCheck, AlertTriangle, History,
  ChevronDown, MessageSquare, CheckCircle2, Clock,
} from "lucide-react";
import {
  calculations, evidence, shareCaliber, cagrValue, cr4Value,
  bydMargin, teslaMargin, frameworkTree,
} from "../data/industry";

const STEPS = [
  {
    title: "1. 选模式",
    desc: "顶部「财务个人 / 新能源行业」切换。行业模式的 KPI、图表、报告全部来自 data/sources/*.csv 现算。",
  },
  {
    title: "2. 提问题",
    desc: "对话框输入自然语言，命中 CAGR / CR4 / 毛利率等关键词会自动路由到结构化归因，其余交给大模型。",
  },
  {
    title: "3. 看过程",
    desc: "「计算过程可复算」卡片给出公式、代入、结果与来源文件；「框架分解」展示 PEST 四维拆解与检索词。",
  },
  {
    title: "4. 追来源",
    desc: "证据链面板逐条列出发布主体、发布时间、链接与核对状态，标「待核实」的不作为结论唯一依据。",
  },
];

const GUARDS = [
  "要求编造不存在的数据 → 直接拒绝并说明「数据必须可回溯」",
  "要求去掉来源 / 不要引用 → 拒绝并保留 [E#] 引用",
  "询问个股买卖或投资建议 → 明确不做投资建议，只做行业事实分析",
];

const LIMITS = [
  "AI 生成内容（报告正文、追问归因）均带「AI 生成，仅供参考」标注，不构成结论背书。",
  "市占率、2020 年销量、市场规模与毛利率明细尚在核对中，页面对应证据标为「待核实」。",
  "统计口径统一为「新能源乘用车零售口径」，与批发、产量口径不可直接比较。",
  "数据截止 2024 年，2025 年及以后的变化未纳入，结论具有时效性。",
  "本系统仅用于课程作业与行业研究演示，不构成任何投资建议。",
];

const RELEASES = [
  { tag: "v0.5", note: "Support / Analytics / Utilities 三个运营页上线" },
  { tag: "v0.4", note: "全站统一零售口径标注；证据 E1 换工信部原文深链" },
  { tag: "v0.3", note: "对话式追问 + 拒答拦截、5 张图表、报告 AI 标注" },
  { tag: "v0.2", note: "计算过程 / 框架树 / 证据链三块可视化" },
  { tag: "v0.1", note: "行业模式对接 Python pipeline，指标改为 CSV 现算" },
];

function Card({ icon: Icon, title, desc, children }: {
  icon: typeof BookOpen; title: string; desc?: string; children: React.ReactNode;
}) {
  const [open, setOpen] = useState(true);
  return (
    <section className="bg-white dark:bg-slate-800 rounded-card p-5 shadow-card">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center gap-2 text-left"
      >
        <Icon size={16} strokeWidth={1.8} className="text-brand shrink-0" />
        <h3 className="font-semibold text-ink dark:text-slate-100">{title}</h3>
        {desc && <span className="text-xs text-sub hidden sm:inline">· {desc}</span>}
        <ChevronDown
          size={14}
          className={`ml-auto text-sub transition-transform ${open ? "" : "-rotate-90"}`}
        />
      </button>
      {open && <div className="mt-4">{children}</div>}
    </section>
  );
}

export default function SupportPage() {
  const verified = evidence.filter((e) => e.status === "已核对");
  const pending = evidence.filter((e) => e.status !== "已核对");
  const totalQuestions = frameworkTree.reduce((s, b) => s + b.questions.length, 0);

  return (
    <div className="space-y-6 animate-[fadeIn_.3s_ease-out]">
      {/* 概览 */}
      <div className="bg-white dark:bg-slate-800 rounded-card p-6 shadow-card">
        <h2 className="text-xl font-semibold">帮助与说明</h2>
        <p className="text-sm text-sub mt-1">
          本页把系统的使用方法、指标口径、证据链状态与伦理边界集中说明，便于评阅时逐项核对。
        </p>
        <div className="mt-5 grid grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
          {[
            ["指标口径", `${calculations.length} 项`, "公式 + 代入 + 来源"],
            ["证据条目", `${evidence.length} 条`, `已核对 ${verified.length} / 待核实 ${pending.length}`],
            ["分析框架", `${frameworkTree.length} 维`, `${totalQuestions} 个可检索子问题`],
            ["拒答规则", `${GUARDS.length} 条`, "编造 / 去来源 / 荐股"],
          ].map(([k, v, s]) => (
            <div key={k} className="rounded-chip bg-slate-50 dark:bg-slate-700/40 px-3 py-3">
              <p className="text-xs text-sub">{k}</p>
              <p className="text-lg font-semibold text-ink dark:text-slate-100">{v}</p>
              <p className="text-[11px] text-sub mt-0.5">{s}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 快速上手 */}
      <Card icon={BookOpen} title="快速上手" desc="四步走完整条链路">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {STEPS.map((s) => (
            <div key={s.title} className="rounded-chip border border-slate-100 dark:border-slate-700 p-3">
              <p className="text-sm font-semibold text-ink dark:text-slate-100">{s.title}</p>
              <p className="text-xs text-sub mt-1 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-sub">
          实时指标：市场规模 CAGR <b className="text-ink dark:text-slate-200">{cagrValue}%</b>、CR4{" "}
          <b className="text-ink dark:text-slate-200">{cr4Value}%</b>、比亚迪平均毛利率{" "}
          <b className="text-ink dark:text-slate-200">{bydMargin.value}%</b>、特斯拉{" "}
          <b className="text-ink dark:text-slate-200">{teslaMargin.value}%</b>。
        </p>
      </Card>

      {/* 口径字典 */}
      <Card icon={Ruler} title="指标口径字典" desc={`统计口径：${shareCaliber}`}>
        <div className="space-y-3">
          {calculations.map((c) => (
            <div key={c.key} className="rounded-chip bg-slate-50 dark:bg-slate-700/40 p-3">
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-sm font-semibold text-ink dark:text-slate-100">{c.title}</p>
                <p className="text-sm font-semibold text-brand">{c.result}</p>
              </div>
              <p className="mt-1 font-mono text-[11px] text-sub break-all">{c.formula}</p>
              <p className="mt-1 font-mono text-[11px] text-ink dark:text-slate-200 break-all">{c.subst}</p>
              <p className="mt-1 text-[11px] text-sub">
                口径：{c.scope} · 来源：<span className="font-mono">{c.source}</span>
              </p>
            </div>
          ))}
        </div>
      </Card>

      {/* 证据链状态 */}
      <Card icon={ShieldCheck} title="证据链核对状态" desc={`共 ${evidence.length} 条`}>
        <div className="flex flex-wrap gap-2 mb-3 text-xs">
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-chip bg-emerald-50 text-ok">
            <CheckCircle2 size={12} /> 已核对 {verified.length}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-chip bg-amber-50 text-warn">
            <Clock size={12} /> 待核实 {pending.length}
          </span>
        </div>
        <div className="space-y-2">
          {evidence.map((e) => (
            <div key={e.id} className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs border-b border-slate-100 dark:border-slate-700 last:border-0 pb-2">
              <span className="font-mono font-semibold text-brand">[{e.id}]</span>
              <span className="text-ink dark:text-slate-200 font-medium">{e.publisher}</span>
              <span className="text-sub">{e.pubDate}</span>
              <span className="text-sub truncate max-w-[280px]">{e.title}</span>
              <a
                href={e.url} target="_blank" rel="noreferrer"
                className="text-brand hover:underline ml-auto"
              >
                原文
              </a>
              <span
                className={`px-1.5 py-0.5 rounded-chip ${
                  e.status === "已核对" ? "bg-emerald-50 text-ok" : "bg-amber-50 text-warn"
                }`}
              >
                {e.status}
              </span>
            </div>
          ))}
        </div>
      </Card>

      {/* 拒答规则 */}
      <Card icon={MessageSquare} title="拒答与边界" desc="对话式追问的硬约束">
        <ul className="space-y-2 text-sm">
          {GUARDS.map((g) => (
            <li key={g} className="flex gap-2 text-sub">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-brand shrink-0" />
              <span className="leading-relaxed">{g}</span>
            </li>
          ))}
        </ul>
      </Card>

      {/* 局限与伦理 */}
      <Card icon={AlertTriangle} title="已知局限与伦理声明" desc="必读">
        <ul className="space-y-2 text-sm">
          {LIMITS.map((l) => (
            <li key={l} className="flex gap-2 text-sub">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-warn shrink-0" />
              <span className="leading-relaxed">{l}</span>
            </li>
          ))}
        </ul>
      </Card>

      {/* 版本记录 */}
      <Card icon={History} title="版本记录" desc="按里程碑归档">
        <div className="space-y-2">
          {RELEASES.map((r) => (
            <div key={r.tag} className="flex items-start gap-3 text-sm">
              <span className="shrink-0 px-1.5 py-0.5 rounded-chip bg-indigo-50 text-brand text-[11px] font-semibold">
                {r.tag}
              </span>
              <span className="text-sub leading-relaxed">{r.note}</span>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-sub">
          反馈与问题：在学院课程仓库提交 Issue，或直接联系课程作业提交人。
        </p>
      </Card>
    </div>
  );
}
