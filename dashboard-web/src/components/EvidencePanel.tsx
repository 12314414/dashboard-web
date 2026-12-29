import { ExternalLink, ShieldCheck, AlertTriangle } from "lucide-react";
import { evidence } from "../data/industry";

/**
 * 证据链面板：
 * 每条证据强制展示「发布主体 + 发布时间 + 链接 + 置信度 + 核对状态」，
 * 未核实的条目显式标注，对应作业「证据不足须标注待核实」的要求。
 */
export default function EvidencePanel() {
  const verified = evidence.filter((e) => e.status === "已核对").length;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-card p-5 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold text-ink dark:text-slate-100 flex items-center gap-2">
          <ShieldCheck size={16} strokeWidth={1.8} className="text-brand" />
          证据链（{evidence.length} 条）
        </h3>
        <span className="text-[11px] text-sub">
          已核对 {verified} / 待核实 {evidence.length - verified}
        </span>
      </div>

      <div className="mt-4 space-y-2">
        {evidence.map((e) => (
          <div
            key={e.id}
            className="rounded-chip border border-slate-100 dark:border-slate-700 px-3 py-2.5 hover:bg-slate-50/70 dark:hover:bg-slate-700/40 transition"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs text-ink dark:text-slate-200 leading-snug">
                <span className="font-mono text-brand mr-1">[{e.id}]</span>
                {e.title}
              </p>
              <span
                className={`shrink-0 text-[10px] px-1.5 py-0.5 rounded-chip font-medium ${
                  e.confidence === "高"
                    ? "bg-emerald-50 text-ok dark:bg-emerald-500/10"
                    : "bg-amber-50 text-warn dark:bg-amber-500/10"
                }`}
              >
                {e.confidence}置信
              </span>
            </div>

            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-sub">
              <span>{e.publisher}</span>
              <span>{e.pubDate}</span>
              <a
                href={e.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-brand hover:underline"
              >
                {e.linkLevel}
                <ExternalLink size={10} strokeWidth={2} />
              </a>
              {e.status !== "已核对" && (
                <span className="inline-flex items-center gap-1 text-warn">
                  <AlertTriangle size={10} strokeWidth={2} />
                  {e.status}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      <p className="mt-3 text-[11px] text-sub leading-relaxed">
        「机构官网」链接指向数据发布机构主页，具体报告页需人工核对后替换为深链；未核对条目不参与结论引用。
      </p>
    </div>
  );
}
