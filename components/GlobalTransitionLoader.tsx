"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { LoadingSpinner } from "@/components/LoadingSpinner";

export function triggerGlobalLoader(label = "Loading...") {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("denbooks:loading", { detail: { active: true, label } }));
  }
}

export function stopGlobalLoader() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("denbooks:loading", { detail: { active: false, label: "" } }));
  }
}

export function GlobalTransitionLoader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [active, setActive] = useState(false);
  const [label, setLabel] = useState("Loading...");

  // Clear loader whenever route finishes changing
  useEffect(() => {
    const t = setTimeout(() => setActive(false), 180);
    return () => clearTimeout(t);
  }, [pathname, searchParams]);

  // Listen for custom loading events (login, logout, actions) and internal link clicks
  useEffect(() => {
    const handleCustom = (e: Event) => {
      const detail = (e as CustomEvent<{ active?: boolean; label?: string }>).detail;
      if (detail?.active) {
        setLabel(detail.label || "Loading...");
        setActive(true);
      } else {
        setActive(false);
      }
    };

    const handleClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("http") || href.startsWith("mailto:") || href.startsWith("tel:") || anchor.target === "_blank") {
        return;
      }
      // Only trigger if navigating to a different route
      if (href !== pathname) {
        setLabel("Loading...");
        setActive(true);
      }
    };

    window.addEventListener("denbooks:loading", handleCustom);
    document.addEventListener("click", handleClick, true);
    return () => {
      window.removeEventListener("denbooks:loading", handleCustom);
      document.removeEventListener("click", handleClick, true);
    };
  }, [pathname]);

  if (!active) return null;

  return (
    <>
      {/* Top Progress Bar */}
      <div className="fixed top-0 left-0 right-0 z-[100] h-0.5 bg-indigo-100 dark:bg-zinc-800 overflow-hidden">
        <div className="h-full w-1/2 bg-indigo-600 dark:bg-indigo-400 animate-[pulse_0.8s_ease-in-out_infinite] rounded-full" />
      </div>

      {/* Subtle Centered Loading Overlay */}
      <div className="fixed inset-0 z-[99] flex items-center justify-center bg-white/60 dark:bg-zinc-950/60 backdrop-blur-[2px] transition-opacity">
        <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-8 py-6 shadow-lg">
          <LoadingSpinner label={label} compact />
        </div>
      </div>
    </>
  );
}
