import { useEffect, useRef, useState } from "react";
import {
  ArrowDownLeft, ArrowUpRight, PiggyBank, TrendingUp, Wallet, BarChart3,
} from "lucide-react";
import { Line, LineChart, ResponsiveContainer } from "recharts";
import { api, Mode } from "../lib/api";

const iconMap: Record<string, any> = {
  Wallet, ArrowDownLeft, PiggyBank, ArrowUpRight, TrendingUp, BarChart3,
};

type Kpi = {
  key: string; label: string; value: number;
  delta: string; up: boolean; icon: string;
};

/** #2 数字滚动动画 */
function useCountUp(target: number, duration = 800) {
  const [val, setVal] = useState(0);
  const raf = useRef<number>();
  useEffect(() => {
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(target * eased);
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => { if (raf.current) cancelAnimationFrame(raf.current); };
  }, [target, duration]);
  return val;
}

/** #3 生成一条 sparkline 假数据（基于 value 波动） */
function sparkData(value: number) {
  const base = value * 0.85;
  return Array.from({ length: 8 }, (_, i) => ({
    v: base + (value - base) * (i / 7) + Math.sin(i) * value * 0.03,
  }));
}

export default function StatCards({ mode }: { mode: Mode }) {
  const [data, setData] = useState<Kpi[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.kpis<Kpi[]>(mode).then((d) => { setData(d); setLoading(false); });
  }, [mode]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white rounded-card p-5 shadow-card animate-pulse h-36" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
      {data.map((k) => <Card key={k.key} kpi={k} />)}
    </div>
  );
}

function Card({ kpi }: { kpi: Kpi }) {
  const Icon = iconMap[kpi.icon] ?? Wallet;
  const animated = useCountUp(kpi.value);

  return (
    <div className="bg-white rounded-card p-5 shadow-card hover:shadow-lift transition-shadow">
      <div className="flex items-center justify-between">
        <div className="w-10 h-10 rounded-chip bg-indigo-50 grid place-items-center text-brand">
          <Icon size={18} strokeWidth={1.8} />
        </div>
        <span className={`flex items-center gap-1 text-xs font-semibold ${kpi.up ? "text-ok" : "text-warn"}`}>
          <TrendingUp size={12} /> {kpi.delta}
        </span>
      </div>
      <p className="mt-4 text-xs text-sub">{kpi.label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums">
        ${animated.toFixed(2)}
      </p>
      {/* #3 sparkline */}
      <div className="mt-2 h-8 -mb-2">
        <ResponsiveContainer>
          <LineChart data={sparkData(kpi.value)} margin={{ top: 2, bottom: 2, left: 0, right: 0 }}>
            <Line type="monotone" dataKey="v" stroke={kpi.up ? "#10B981" : "#F59E0B"}
                  strokeWidth={1.5} dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

