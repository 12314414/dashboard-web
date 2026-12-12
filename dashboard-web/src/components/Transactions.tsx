import { useEffect, useState } from "react";
import { ChevronDown, ChevronRight, Inbox } from "lucide-react";
import { api, Mode } from "../lib/api";

type Tx = {
  id: number; name: string; desc: string;
  date: string; time: string; amount: number;
  status: string; avatar: string;
};

const statusStyle = (s: string) =>
  s === "Completed" ? "text-ok bg-emerald-50" : "text-warn bg-amber-50";

export default function Transactions({ mode }: { mode: Mode }) {
  const [list, setList] = useState<Tx[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<number | null>(null);

  useEffect(() => {
    setLoading(true);
    api.transactions<Tx[]>(mode).then((d) => { setList(d); setLoading(false); });
  }, [mode]);

  if (loading) {
    return (
      <div className="bg-white rounded-card p-5 shadow-card">
        <div className="h-8 mb-3 rounded-chip bg-slate-50 animate-pulse" />
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-12 mb-2 rounded-chip bg-slate-50 animate-pulse" />
        ))}
      </div>
    );
  }

  if (list.length === 0) {
    return (
      <div className="bg-white rounded-card p-10 shadow-card text-center text-sub">
        <Inbox size={32} className="mx-auto mb-2 opacity-50" />
        <p className="text-sm">暂无交易记录</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-card p-5 shadow-card">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Transactions</h3>
        <button className="flex items-center gap-1 text-xs text-sub hover:text-ink">
          Recent <ChevronDown size={12} />
        </button>
      </div>
      <div className="mt-4">
        {/* #13 移动端: 卡片化布局 */}
        <div className="lg:hidden space-y-3">
          {list.map((t) => (
            <div key={t.id} className="border border-slate-100 rounded-chip p-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <img className="w-8 h-8 rounded-full object-cover" src={t.avatar} alt="" />
                  <div>
                    <p className="text-sm font-medium">{t.name}</p>
                    <p className="text-xs text-sub">{t.desc} · {t.date}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold">{t.amount > 0 ? "+" : "-"}${Math.abs(t.amount).toFixed(2)}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-chip ${statusStyle(t.status)}`}>{t.status}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* 桌面端: 表格 */}
        <div className="hidden lg:block overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs text-muted">
              <th className="text-left font-medium py-2 w-6"></th>
              <th className="text-left font-medium py-2">Customer</th>
              <th className="text-left font-medium py-2">Description</th>
              <th className="text-left font-medium py-2">Date</th>
              <th className="text-right font-medium py-2">Amount</th>
              <th className="text-right font-medium py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {list.map((t) => (
              <>
                <tr
                  key={t.id}
                  onClick={() => setExpanded(expanded === t.id ? null : t.id)}
                  className="border-t border-slate-100 hover:bg-slate-50 cursor-pointer"
                >
                  <td className="py-3 text-sub">
                    <ChevronRight size={14}
                      className={`transition-transform ${expanded === t.id ? "rotate-90" : ""}`} />
                  </td>
                  <td className="py-3">
                    <div className="flex items-center gap-2">
                      <img className="w-8 h-8 rounded-full object-cover" src={t.avatar} alt="" />
                      <span className="font-medium">{t.name}</span>
                    </div>
                  </td>
                  <td className="text-sub">{t.desc}</td>
                  <td className="text-sub">{t.date}</td>
                  <td className="text-right font-semibold">
                    {t.amount > 0 ? "+" : "-"}${Math.abs(t.amount).toFixed(2)}
                  </td>
                  <td className="text-right">
                    <span className={`px-2 py-1 rounded-chip text-xs font-semibold ${statusStyle(t.status)}`}>
                      {t.status}
                    </span>
                  </td>
                </tr>
                {expanded === t.id && (
                  <tr key={`${t.id}-detail`} className="bg-indigo-50/40">
                    <td colSpan={6} className="px-6 py-3 text-xs text-sub">
                      <div className="grid grid-cols-3 gap-3">
                        <div><p className="text-muted">时间</p><p className="text-ink">{t.time}</p></div>
                        <div><p className="text-muted">分类</p><p className="text-ink">{t.desc}</p></div>
                        <div><p className="text-muted">交易号</p><p className="text-ink">TXN-{20240000 + t.id}</p></div>
                      </div>
                    </td>
                  </tr>
                )}
              </>
            ))}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  );
}