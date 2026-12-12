/**
 * 暗色模式 Hook：localStorage 持久化 + document.classList 切换
 */
import { useEffect, useState } from "react";

const KEY = "theme";

export function useDarkMode() {
  const [dark, setDark] = useState<boolean>(() => {
    return localStorage.getItem(KEY) === "dark";
  });

  useEffect(() => {
    const root = document.documentElement;
    if (dark) {
      root.classList.add("dark");
      localStorage.setItem(KEY, "dark");
    } else {
      root.classList.remove("dark");
      localStorage.setItem(KEY, "light");
    }
  }, [dark]);

  return { dark, toggle: () => setDark((v) => !v) };
}
