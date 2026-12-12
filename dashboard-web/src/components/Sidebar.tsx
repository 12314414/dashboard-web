import {
  LayoutGrid, User, Wrench, Settings, MessageCircle,
  BarChart3, LifeBuoy, Sparkles, X,
} from "lucide-react";

const NAV_ITEMS = [
  { icon: LayoutGrid, label: "Dashboard" },
  { icon: User,       label: "Profile" },
  { icon: Wrench,     label: "Utilities" },
  { icon: Settings,   label: "Settings" },
  { icon: MessageCircle, label: "Messages" },
  { icon: BarChart3,  label: "Analytics" },
  { icon: LifeBuoy,   label: "Support" },
];

type Props = {
  open: boolean;
  onClose: () => void;
  activePage: string;
  onNavigate: (page: string) => void;
};

export default function Sidebar({ open, onClose, activePage, onNavigate }: Props) {

  return (
    <>
      {/* 移动端遮罩 */}
      {open && (
        <div className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={onClose} />
      )}

      <aside
        className={[
          "fixed lg:sticky top-0 z-40 h-screen w-64 shrink-0",
          "bg-white dark:bg-slate-800 flex flex-col px-5 py-6",
          "transition-transform -translate-x-full lg:translate-x-0",
          open ? "translate-x-0" : "",
        ].join(" ")}
      >
        {/* Logo */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-chip bg-brand text-white grid place-items-center font-bold">
              P
            </div>
            <span className="text-lg font-semibold">Peymen</span>
          </div>
          <button className="lg:hidden text-sub" onClick={onClose}><X size={18} /></button>
        </div>

        {/* 导航 */}
        <nav className="mt-8 flex flex-col gap-1">
          {NAV_ITEMS.map(({ icon: Icon, label }) => {
            const isActive = activePage === label;
            return (
              <button
                key={label}
                onClick={() => {
                  onNavigate(label);
                  if (window.innerWidth < 1024) onClose();
                }}
                className={[
                  "flex items-center gap-3 px-3 py-2.5 rounded-chip text-sm transition-all duration-150",
                  isActive
                    ? "bg-indigo-50 dark:bg-indigo-900/40 text-brand font-semibold translate-x-1"
                    : "text-sub hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-ink",
                ].join(" ")}
              >
                <Icon size={18} strokeWidth={1.8} />
                <span>{label}</span>
                {isActive && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-brand" />}
              </button>
            );
          })}
        </nav>

        {/* 底部升级卡 */}
        <div className="mt-auto">
          <div className="rounded-card p-4 text-white bg-gradient-to-br from-indigo-500 via-indigo-600 to-violet-600 shadow-lift">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Sparkles size={16} /> Get a Premium Account
            </div>
            <p className="mt-2 text-xs opacity-90">
              Unlock advanced analytics and priority support.
            </p>
            <button className="mt-3 text-xs font-semibold bg-white text-brand px-3 py-1.5 rounded-chip hover:bg-slate-100">
              Get now
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
