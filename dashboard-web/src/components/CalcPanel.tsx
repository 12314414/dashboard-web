import { Calculator, FileSpreadsheet } from "lucide-react";
import { calculations } from "../data/industry";

/**
 * 指标复算面板：把公式、代入值、结果、数据文件全部摊开，
 * 满足作业「计算过程须可复算」的硬性要求。
 */
export default function CalcPanel() {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-card p-5 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-ink dark:text-slate-100 flex items-center gap-2">
            <Calculator size={16} strokeWidth={1.8} className="text-brand" />
            指标计算与复算依据
          </h3>
          <p className="text-xs text-sub mt-1">
            以下数值均由 data/sources/*.csv 现算，可逐行复核
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {calculations.map((c) => (
          <div
            key={c.key}
            className="rounded-chip border border-slate-100 dark:border-slate-700 p-3 hover:bg-slate-50/70 dark:hover:bg-slate-700/40 transition"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-medium text-ink dark:text-slate-100">{c.title}</span>
              <span className="text-sm font-semibold text-brand shrink-0">{c.result}</span>
            </div>

            <p className="mt-2 text-[11px] text-sub">{c.formula}</p>
            <p className="mt-1 font-mono text-xs text-ink dark:text-slate-200 break-all">{c.subst}</p>

            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-sub">
              <span>{c.scope}</span>
              <span className="inline-flex items-center gap-1">
                <FileSpreadsheet size={12} strokeWidth={1.8} />
                {c.source}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
