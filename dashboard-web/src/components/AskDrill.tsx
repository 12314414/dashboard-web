import { useState } from "react";
import { HelpCircle, ChevronRight, AlertCircle } from "lucide-react";
import { api } from "../lib/api";

type WhyResp = {
  metric: string; current?: number; delta?: number;
  causes: string[]; evidence_needed: string[];
};

const QUESTIONS = [
  { label: "为什么毛利率变化？", key: "margin" },
  { label: "为什么 CAGR 这么高？", key: "cagr" },
  { label: "为什么 CR4 集中？", key: "cr4" },
];

export default function AskDrill() {
  const [result, setResult] = useState<WhyResp | null>(null);
  const [loading, setLoading] = useState(false);

  const ask = async (key: string) => {
    setLoading(true);
    const r = await api.why<WhyResp>(key);
    setResult(r);
    setLoading(false);
  };

  return (
    <div className="bg-white rounded-card p-5 shadow-card">
      <div className="flex items-center gap-2">
        <HelpCircle size={18} className="text-brand" />
        <h3 className="font-semibold">追问下钻</h3>
        <span className="text-xs text-sub">Why-drill</span>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {QUESTIONS.map((q) => (
          <button
            key={q.key}
            onClick={() => ask(q.key)}
            className="px-3 py-1.5 rounded-chip bg-indigo-50 text-brand text-xs font-medium hover:bg-brand hover:text-white transition"
          >
            {q.label}
          </button>
        ))}
      </div>

      {loading && <p className="mt-4 text-sm text-sub">归因计算中…</p>}

      {result && !loading && (
        <div className="mt-4 space-y-3">
          <div className="flex items-center gap-2 text-sm">
            <span className="font-semibold">{result.metric}</span>
            {result.current !== undefined && (
              <span className="text-sub">当前值 {result.current}</span>
            )}
            {result.delta !== undefined && (
              <span className={result.delta >= 0 ? "text-ok" : "text-warn"}>
                {result.delta >= 0 ? "+" : ""}{result.delta}
              </span>
            )}
          </div>

          <div>
            <p className="text-xs text-sub mb-1">结构化归因</p>
            <ul className="space-y-1.5">
              {result.causes.map((c, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <ChevronRight size={14} className="text-brand mt-1 shrink-0" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>

          {result.evidence_needed?.length > 0 && (
            <div className="rounded-chip bg-amber-50 p-3">
              <p className="text-xs text-warn font-semibold flex items-center gap-1">
                <AlertCircle size={14} /> 需追加的证据
              </p>
              <ul className="mt-1 text-xs text-sub list-disc list-inside">
                {result.evidence_needed.map((e, i) => (
                  <li key={i}>{e}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
