import { useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend,
} from "recharts";
import { Download, Inbox } from "lucide-react";
import { api, Mode } from "../lib/api";

type Point = { day: string; income: number; expense: number };

const RANGES = [
  { key: "7d", label: "7天", slice: 4 },
  { key: "30d", label: "30天", slice: 7 },
  { key: "1y", label: "1年", slice: 7 },
];

export default function FinancesLine({ mode }: { mode: Mode }) {
  const [data, setData] = useState<Point[]>([]);
  const [range, setRange] = useState("30d");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.finances<Point[]>(mode).then((d) => { setData(d); setLoading(false); });
  }, [mode]);

  const filtered = useMemo(() => {
    const r = RANGES.find((x) => x.key === range)!;
    return data.slice(-r.slice);
  }, [data, range]);

  const exportPng = () => {
    const svg = document.querySelector("#finances-svg svg");
    if (!svg) return;
    const serializer = new XMLSerializer();
    const str = serializer.serializeToString(svg);
    const blob = new Blob([str], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "finances.svg"; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-card p-5 shadow-card">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h3 className="font-semibold">Finances</h3>
        <div className="flex items-center gap-2">
          {/* #4 时间范围切换 */}
          <div className="flex bg-slate-50 rounded-chip p-0.5">
            {RANGES.map((r) => (
              <button
                key={r.key}
                onClick={() => setRange(r.key)}
                className={`px-2.5 py-1 text-xs rounded-chip transition ${
                  range === r.key ? "bg-white shadow-sm text-brand font-semibold" : "text-sub"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
          {/* #9 导出 */}
          <button
            onClick={exportPng}
            className="text-sub hover:text-brand"
            title="导出 SVG"
          >
            <Download size={14} />
          </button>
        </div>
      </div>

      <div className="mt-4 h-64" id="finances-svg">
        {loading ? (
          <div className="h-full rounded-chip bg-slate-50 animate-pulse" />
        ) : filtered.length === 0 ? (
          /* #10 空状态 */
          <div className="h-full grid place-items-center text-sub">
            <div className="text-center">
              <Inbox size={32} className="mx-auto mb-2 opacity-50" />
              <p className="text-sm">暂无数据</p>
              <button onClick={() => window.location.reload()}
                      className="mt-2 text-xs text-brand hover:underline">
                重新加载
              </button>
            </div>
          </div>
        ) : (
          <ResponsiveContainer>
            <LineChart data={filtered}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 4px 20px -2px rgba(0,0,0,0.08)" }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="income"  stroke="#4F46E5" strokeWidth={2.5} dot={false} />
              <Line type="monotone" dataKey="expense" stroke="#F59E0B" strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
