"use client";

import { useEffect, useState } from "react";
import { useTheme } from "@/app/contexts/ThemeContext";
import { useSimulationStore } from "@/app/stores/useSimulationStore";

export default function Header() {
  const { theme, toggleTheme } = useTheme();
  const { isRunning, timer } = useSimulationStore();
  const [now, setNow] = useState(0);

  useEffect(() => {
    if (!isRunning) return;
    setNow(Date.now());
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(tick);
  }, [isRunning]);

  const seconds = isRunning && timer ? Math.max(0, Math.floor((now - timer) / 1000)) : 0;
  const clock = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <header className="topbar">
      <h1>Elevator simulation</h1>
      <div className="topbar-side">
        <p className="state">
          {isRunning ? "Running" : "Stopped"}
          <time>{clock}</time>
        </p>
        <button type="button" className="plain" onClick={toggleTheme}>
          {theme === "dark" ? "Day" : "Night"}
        </button>
      </div>
    </header>
  );
}
