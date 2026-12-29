import { useState } from "react";
import { GitBranch, ChevronDown, Search } from "lucide-react";
import { frameworkTree } from "../data/industry";

/**
 * 框架驱动任务规划面板：
 * 展示 PEST → 子问题树 → 检索需求清单，让「规划层」的产出在页面上可见。
 */
export default function FrameworkPanel() {
  const [open, setOpen] = useState<string | null>(frameworkTree[0].dimension);
  const total = frameworkTree.reduce((s, b) => s + b.questions.length, 0);

  return (
    <div className="bg-white dark:bg-slate-800 rounded-card p-5 shadow-card">
      <h3 className="font-semibold text-ink dark:text-slate-100 flex items-center gap-2">
        <GitBranch size={16} strokeWidth={1.8} className="text-brand" />
        框架驱动任务规划（PEST）
      </h3>
      <p className="text-xs text-sub mt-1">
        PEST 分解为 {frameworkTree.length} 个维度 / {total} 个子问题，每个子问题绑定 1 条检索需求
      </p>

      <div className="mt-4 space-y-2">
        {frameworkTree.map((b) => {
          const expanded = open === b.dimension;
          return (
            <div key={b.dimension} className="rounded-chip border border-slate-100 dark:border-slate-700 overflow-hidden">
              <button
                onClick={() => setOpen(expanded ? null : b.dimension)}
                className="w-full flex items-center justify-between px-3 py-2.5 text-sm text-left hover:bg-slate-50 dark:hover:bg-slate-700/40 transition"
              >
                <span className="font-medium text-ink dark:text-slate-100">{b.dimension}</span>
                <span className="flex items-center gap-2 text-[11px] text-sub">
                  {b.questions.length} 项
                  <ChevronDown
                    size={14}
                    strokeWidth={1.8}
                    className={`transition-transform ${expanded ? "rotate-180" : ""}`}
                  />
                </span>
              </button>

              {expanded && (
                <ul className="px-3 pb-3 space-y-2">
                  {b.questions.map((item, i) => (
                    <li key={i} className="text-xs text-sub">
                      <p className="text-ink dark:text-slate-200">
                        {i + 1}. {item.q}
                      </p>
                      <p className="mt-1 inline-flex items-start gap-1 text-[11px] text-sub">
                        <Search size={11} strokeWidth={1.8} className="mt-0.5 shrink-0" />
                        <span className="font-mono break-all">{item.query}</span>
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>

      <p className="mt-3 text-[11px] text-sub">
        说明：以上为规划层（FrameworkDecomposer）输出的子问题树结构示例；接入大模型后由 LLM 按输入企业动态生成。
      </p>
    </div>
  );
}
