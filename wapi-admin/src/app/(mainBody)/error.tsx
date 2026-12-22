"use client";

import React, { useEffect } from "react";
import { Button } from "@/src/elements/ui/button";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Dashboard caught error:", error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[500px] p-8 text-center bg-white dark:bg-(--card-color) rounded-2xl shadow-sm border border-slate-100 dark:border-white/5 my-6">
      <div className="w-16 h-16 rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center mb-4">
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </div>
      <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Something went wrong while loading this section</h2>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mb-6">
        {error?.message || "An unexpected error occurred while rendering the dashboard."}
      </p>
      <div className="flex gap-4">
        <Button onClick={() => reset()} className="bg-primary text-white">
          Try again
        </Button>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Reload Page
        </Button>
      </div>
    </div>
  );
}
