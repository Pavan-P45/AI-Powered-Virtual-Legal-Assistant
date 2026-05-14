"use client";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  const isLight = theme === "light";
  const isDark = theme === "dark";
  const isSystem = theme === "system";

  return (
    <div className="inline-flex gap-2 rounded-lg border bg-gray-100 dark:bg-gray-800 p-2">
      <button
        onClick={() => setTheme("light")}
        className={`px-3 py-1 rounded ${isLight ? "bg-blue-600 text-white" : ""}`}
      >
        Light
      </button>
      <button
        onClick={() => setTheme("dark")}
        className={`px-3 py-1 rounded ${isDark ? "bg-blue-600 text-white" : ""}`}
      >
        Dark
      </button>
      <button
        onClick={() => setTheme("system")}
        className={`px-3 py-1 rounded ${isSystem ? "bg-blue-600 text-white" : ""}`}
      >
        Auto
      </button>
    </div>
  );
}
