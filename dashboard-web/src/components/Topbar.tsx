import { useEffect, useRef, useState } from "react";
import { Search, Bell, Menu, ChevronDown, Moon, Sun } from "lucide-react";

type Props = {
  onMenu: () => void;
  dark: boolean;
  onToggleDark: () => void;
};

const NOTIFICATIONS = [
  { id: 1, title: "工资到账", desc: "Upwork 转入 $240.00", time: "2 分钟前" },
  { id: 2, title: "账单提醒", desc: "Netflix 续费 $9.21", time: "1 小时前" },
  { id: 3, title: "异常交易", desc: "检测到一笔 $0.00 异常，已自动拦截", time: "昨天" },
];

export default function Topbar({ onMenu, dark, onToggleDark }: Props) {
  const [showNotif, setShowNotif] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotif(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <header className="flex items-center gap-3 lg:gap-6">
      <button className="lg:hidden text-sub" onClick={onMenu}><Menu size={20} /></button>

      <div>
        <p className="text-xs text-sub">Hi, Nashat</p>
        <h1 className="text-lg lg:text-xl font-semibold">Welcome to Peymen 👋</h1>
      </div>

      <div className="flex-1" />

      {/* #6 搜索框（可输入 + 占位下拉） */}
      <div className="hidden md:flex flex-col relative">
        <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-chip shadow-card w-64 focus-within:ring-2 focus-within:ring-indigo-100">
          <Search size={16} className="text-muted" />
          <input
            id="global-search"
            className="bg-transparent outline-none text-sm flex-1 placeholder:text-muted"
            placeholder="Search for transaction, item, etc."
            onFocus={() => document.getElementById("search-suggest")?.classList.remove("hidden")}
          />
        </div>
        <div id="search-suggest"
             className="hidden absolute top-full mt-2 w-full bg-white rounded-card shadow-card p-2 text-sm">
          <p className="text-xs text-muted px-2 py-1">热门搜索</p>
          <div className="px-2 py-1.5 hover:bg-slate-50 rounded-chip cursor-pointer">Figma</div>
          <div className="px-2 py-1.5 hover:bg-slate-50 rounded-chip cursor-pointer">Netflix</div>
          <div className="px-2 py-1.5 hover:bg-slate-50 rounded-chip cursor-pointer">Spotify</div>
        </div>
      </div>

      {/* #7 通知铃铛 */}
      <div className="relative" ref={notifRef}>
        <button
          onClick={() => setShowNotif((v) => !v)}
          className="relative w-10 h-10 grid place-items-center bg-white rounded-chip shadow-card hover:shadow-lift"
        >
          <Bell size={18} className="text-sub" />
          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-warn" />
        </button>
        {showNotif && (
          <div className="absolute right-0 top-12 w-72 bg-white rounded-card shadow-lift p-3 z-50">
            <p className="text-xs font-semibold text-sub px-1 mb-2">通知 (3)</p>
            {NOTIFICATIONS.map((n) => (
              <div key={n.id} className="px-2 py-2 hover:bg-slate-50 rounded-chip cursor-pointer">
                <p className="text-sm font-medium">{n.title}</p>
                <p className="text-xs text-sub">{n.desc}</p>
                <p className="text-xs text-muted mt-0.5">{n.time}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 暗色模式切换 */}
      <button
        onClick={onToggleDark}
        className="w-10 h-10 grid place-items-center bg-white rounded-chip shadow-card hover:shadow-lift"
        title="切换暗色模式"
      >
        {dark ? <Sun size={18} className="text-sub" /> : <Moon size={18} className="text-sub" />}
      </button>

      {/* 头像 */}
      <button className="flex items-center gap-2 bg-white pl-1 pr-2 py-1 rounded-chip shadow-card">
        <img className="w-8 h-8 rounded-full object-cover" src="https://i.pravatar.cc/60?img=1" alt="avatar" />
        <ChevronDown size={14} className="text-sub" />
      </button>
    </header>
  );
}
