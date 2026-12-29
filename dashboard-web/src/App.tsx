import { useEffect, useState } from "react";
import { Wallet, Factory } from "lucide-react";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import StatCards from "./components/StatCards";
import FinancesLine from "./components/FinancesLine";
import ExpenseDonut from "./components/ExpenseDonut";
import Transactions from "./components/Transactions";
import CreditCardWidget from "./components/CreditCardWidget";
import ChatPanel from "./components/ChatPanel";
import ChartGallery from "./components/ChartGallery";
import ReportPanel from "./components/ReportPanel";
import CalcPanel from "./components/CalcPanel";
import FrameworkPanel from "./components/FrameworkPanel";
import EvidencePanel from "./components/EvidencePanel";
import HealthBadge from "./components/HealthBadge";
import ProfilePage from "./pages/ProfilePage";
import SettingsPage from "./pages/SettingsPage";
import MessagesPage from "./pages/MessagesPage";
import { useDarkMode } from "./lib/useDarkMode";
import { ToastProvider } from "./lib/toast";
import type { Mode } from "./lib/api";

type Page = "Dashboard" | "Profile" | "Utilities" | "Settings" | "Messages" | "Analytics" | "Support";

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [mode, setMode] = useState<Mode>("finance");
  const [page, setPage] = useState<Page>("Dashboard");
  const { dark, toggle } = useDarkMode();

  // #14 键盘快捷键：/ 聚焦搜索，Esc 关闭抽屉
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      const isTyping = tag === "INPUT" || tag === "TEXTAREA";
      if (e.key === "/" && !isTyping) {
        e.preventDefault();
        document.getElementById("global-search")?.focus();
      }
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <ToastProvider>
      <div className="min-h-screen bg-page dark:bg-slate-900 dark:text-slate-100 flex transition-colors">
        <Sidebar
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
          activePage={page}
          onNavigate={(p) => setPage(p as Page)}
        />

        <main className="flex-1 min-w-0 px-5 lg:px-8 py-6">
          <Topbar onMenu={() => setMenuOpen(true)} dark={dark} onToggleDark={toggle} />

          {page === "Dashboard" && (
            <>
              {/* 模式切换 */}
              <div className="mt-4 inline-flex bg-white dark:bg-slate-800 rounded-card p-1 shadow-card gap-1">
                <button
                  onClick={() => setMode("finance")}
                  className={`flex items-center gap-2 px-4 py-2 rounded-chip text-sm font-medium transition ${
                    mode === "finance" ? "bg-brand text-white" : "text-sub hover:text-ink"
                  }`}
                >
                  <Wallet size={16} /> 财务个人
                </button>
                <button
                  onClick={() => setMode("industry")}
                  className={`flex items-center gap-2 px-4 py-2 rounded-chip text-sm font-medium transition ${
                    mode === "industry" ? "bg-brand text-white" : "text-sub hover:text-ink"
                  }`}
                >
                  <Factory size={16} /> 新能源行业（Python）
                </button>

                <div className="pl-2 pr-1">
                  <HealthBadge mode={mode} />
                </div>
              </div>

              {/* #15 模式切换淡入动画 */}
              <div key={mode} className="mt-6 grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-6 animate-[fadeIn_.3s_ease-out]">
                <section className="space-y-6 min-w-0">
                  <StatCards mode={mode} />
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2"><FinancesLine mode={mode} /></div>
                    <ExpenseDonut mode={mode} />
                  </div>
                  <Transactions mode={mode} />

                  {mode === "industry" && (
                    <>
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <ChatPanel />
                        <ReportPanel />
                      </div>
                      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                        <CalcPanel />
                        <FrameworkPanel />
                      </div>
                      <ChartGallery />
                      <EvidencePanel />
                    </>
                  )}
                </section>
                <aside className="min-w-0">
                  <CreditCardWidget mode={mode} />
                </aside>
              </div>
            </>
          )}

          {page === "Profile" && <ProfilePage />}
          {page === "Settings" && <SettingsPage />}
          {page === "Messages" && <MessagesPage />}

          {(page === "Utilities" || page === "Analytics" || page === "Support") && (
            <div className="mt-10 text-center text-sub">
              <p className="text-lg font-semibold text-ink">{page} 页面</p>
              <p className="text-sm mt-2">该页面正在建设中，敬请期待 🚀</p>
            </div>
          )}
        </main>
      </div>
    </ToastProvider>
  );
}
