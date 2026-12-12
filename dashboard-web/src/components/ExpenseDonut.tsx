import { useEffect, useState } from "react";
import {
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip,
} from "recharts";
import { Download, Inbox } from "lucide-react";
import { api, Mode } from "../lib/api";

type Slice = { name: string; value: number; color: string };

export default function ExpenseDonut({ mode }: { mode: Mode }) {
  const [data, setData] = useState<Slice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.expenses<Slice[]>(mode).then((d) => { setData(d); setLoading(false); });
  }, [mode]);

  const total = data.reduce((s, x) => s + x.value, 0);

  const exportSvg = () => {
    const svg = document.querySelector("#donut-svg svg");
    if (!svg) return;
    const str = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([str], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "expenses.svg"; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-card p-5 shadow-card">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">All Expenses</h3>
        <button onClick={exportSvg} className="text-sub hover:text-brand" title="导出 SVG">
          <Download size={14} />
        </button>
      </div>

      <div className="relative h-56 mt-2" id="donut-svg">
        {loading ? (
          <div className="h-full rounded-chip bg-slate-50 animate-pulse" />
        ) : data.length === 0 ? (
          <div className="h-full grid place-items-center text-sub">
            <div className="text-center">
              <Inbox size={28} className="mx-auto mb-2 opacity-50" />
              <p className="text-xs">暂无数据</p>
            </div>
          </div>
        ) : (
          <>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={data} dataKey="value" innerRadius={55} outerRadius={80} paddingAngle={3} stroke="none">
                  {data.map((s) => <Cell key={s.name} fill={s.color} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 grid place-items-center pointer-events-none">
              <div className="text-center">
                <p className="text-xs text-sub">Total</p>
                <p className="text-lg font-semibold">{total}%</p>
              </div>
            </div>
          </>
        )}
      </div>

      {!loading && data.length > 0 && (
        <ul className="mt-2 space-y-2">
          {data.map((s) => (
            <li key={s.name} className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: s.color }} />
                <span className="text-sub">{s.name}</span>
              </span>
              <span className="font-semibold">{s.value}%</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
