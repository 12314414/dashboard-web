import { useState } from "react";
import { FileText, Download, RefreshCw } from "lucide-react";
import { api } from "../lib/api";

type ReportResp = { markdown: string; chars: number };

export default function ReportPanel() {
  const [md, setMd] = useState("");
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    const r = await api.report<ReportResp>();
    setMd(r.markdown);
    setLoading(false);
  };

  const download = () => {
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "industry_report.md"; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-card p-5 shadow-card">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText size={18} className="text-brand" />
          <h3 className="font-semibold">行业分析报告</h3>
        </div>
        <div className="flex gap-2">
          <button
            onClick={load}
            className="flex items-center gap-1 px-3 py-1.5 rounded-chip bg-indigo-50 text-brand text-xs hover:bg-brand hover:text-white"
          >
            <RefreshCw size={12} /> {loading ? "生成中…" : "生成报告"}
          </button>
          {md && (
            <button
              onClick={download}
              className="flex items-center gap-1 px-3 py-1.5 rounded-chip bg-slate-50 text-sub text-xs hover:text-ink"
            >
              <Download size={12} /> 下载
            </button>
          )}
        </div>
      </div>

      {md ? (
        <pre className="mt-3 whitespace-pre-wrap text-sm bg-slate-50 rounded-chip p-4 max-h-72 overflow-auto">
          {md}
        </pre>
      ) : (
        <p className="mt-3 text-sm text-sub">点击"生成报告"从 Python pipeline 拉取结构化分析报告。</p>
      )}
    </div>
  );
}
