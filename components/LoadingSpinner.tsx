import React from "react";

interface LoadingSpinnerProps {
  label?: string;
  fullScreen?: boolean;
  compact?: boolean;
}

export function LoadingSpinner({ label = "Loading...", fullScreen = false, compact = false }: LoadingSpinnerProps) {
  const content = (
    <div className="flex flex-col items-center justify-center gap-3.5">
      <div className="relative flex h-12 w-12 items-center justify-center">
        <span className="absolute inset-0 rounded-full border-2 border-slate-200 dark:border-zinc-800" />
        <span className="absolute inset-0 rounded-full border-2 border-transparent border-t-indigo-600 dark:border-t-indigo-400 animate-spin" />
        <img
          src="/navbar-logo.png"
          alt="DenBooks"
          className="h-6 w-6 rounded-md object-cover"
        />
      </div>
      {label && (
        <p className="text-xs font-medium tracking-wide text-slate-500 dark:text-zinc-400 animate-pulse">
          {label}
        </p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-[#f8fafc] dark:bg-[#09090b]">
        {content}
      </div>
    );
  }

  return <div className={`flex w-full items-center justify-center ${compact ? "py-1" : "py-12"}`}>{content}</div>;
}
