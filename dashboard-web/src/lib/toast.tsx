/**
 * 轻量 Toast：API 驱动，自动消失
 */
import { createContext, useContext, useState, useCallback, ReactNode } from "react";

type Toast = { id: number; text: string; type: "success" | "error" };

const ToastCtx = createContext<(text: string, type?: "success" | "error") => void>(() => {});

export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const push = useCallback((text: string, type: "success" | "error" = "success") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2500);
  }, []);

  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`px-4 py-2.5 rounded-chip shadow-lift text-sm font-medium text-white animate-[fadeIn_.2s] ${
              t.type === "success" ? "bg-emerald-500" : "bg-rose-500"
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
