import { useEffect, useState } from "react";
import { api, Mode } from "../lib/api";

type Props = { mode: Mode };

const MODE_TO_HEALTH: Record<Mode, string> = {
  finance: "/api/health",
  industry: "/api/industry/health",
};

export default function HealthBadge({ mode }: Props) {
  const [online, setOnline] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;
    const check = async () => {
      try {
        const r = await fetch(MODE_TO_HEALTH[mode]);
        const j = await r.json();
        if (!cancelled) setOnline(!!j.ok);
      } catch {
        if (!cancelled) setOnline(false);
      }
    };
    check();
    const t = setInterval(check, 8000);
    return () => { cancelled = true; clearInterval(t); };
  }, [mode]);

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-chip text-xs font-medium ${
        online === null
          ? "bg-slate-100 text-sub"
          : online
          ? "bg-emerald-50 text-emerald-600"
          : "bg-amber-50 text-amber-600"
      }`}
      title={online ? "后端在线，数据来自真实 API" : "后端离线，回退到本地 mock"}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          online === null ? "bg-slate-400" : online ? "bg-emerald-500" : "bg-amber-500"
        }`}
      />
      {online === null ? "检测中…" : online ? "实时数据" : "Mock 回退"}
    </span>
  );
}
