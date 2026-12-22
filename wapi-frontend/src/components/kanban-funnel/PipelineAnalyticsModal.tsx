"use client";

import { Badge } from "@/src/elements/ui/badge";
import { Button } from "@/src/elements/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/src/elements/ui/dialog";
import { Skeleton } from "@/src/elements/ui/skeleton";
import { useGetFunnelAnalyticsQuery } from "@/src/redux/api/kanbanFunnelApi";
import { FunnelAnalytics } from "@/src/types/kanban-funnel";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  DollarSign,
  PieChart,
  RefreshCw,
  TrendingDown,
  TrendingUp,
  Trophy,
  Users,
  XCircle,
} from "lucide-react";
import React from "react";

interface PipelineAnalyticsModalProps {
  isOpen: boolean;
  onClose: () => void;
  funnelId: string;
  funnelName: string;
}

export const PipelineAnalyticsModal: React.FC<PipelineAnalyticsModalProps> = ({
  isOpen,
  onClose,
  funnelId,
  funnelName,
}) => {
  const { data, isLoading, isFetching, refetch } = useGetFunnelAnalyticsQuery(funnelId, {
    skip: !isOpen || !funnelId,
  });

  const analytics: FunnelAnalytics | undefined = data?.data;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[720px] max-h-[85vh] overflow-y-auto p-6 rounded-2xl bg-white dark:bg-(--card-color) border-slate-200 dark:border-(--card-border-color) shadow-2xl custom-scrollbar">
        <DialogHeader className="pb-3 border-b border-slate-100 dark:border-slate-800 flex flex-row items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
              <BarChart3 size={20} />
            </span>
            <div>
              <DialogTitle className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                Pipeline Analytics & Conversion
              </DialogTitle>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Funnel: <span className="font-semibold text-slate-700 dark:text-slate-300">{funnelName}</span>
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => refetch()}
            disabled={isFetching}
            className="h-8 w-8 text-slate-400 hover:text-slate-600"
            title="Refresh analytics"
          >
            <RefreshCw size={14} className={isFetching ? "animate-spin" : ""} />
          </Button>
        </DialogHeader>

        {isLoading ? (
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="h-24 rounded-xl" />
              ))}
            </div>
            <Skeleton className="h-48 rounded-xl" />
            <Skeleton className="h-36 rounded-xl" />
          </div>
        ) : !analytics ? (
          <div className="py-12 text-center text-slate-400 text-sm">
            No analytics data available for this pipeline yet.
          </div>
        ) : (
          <div className="space-y-6 pt-3">
            {/* 1. TOP METRICS CARDS */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {/* Active Pipeline */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200/70 dark:border-slate-800">
                <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-1">
                  <span className="text-[11px] font-semibold uppercase tracking-wider">Active Pipeline</span>
                  <Users size={13} className="text-blue-500" />
                </div>
                <div className="text-lg font-extrabold text-slate-900 dark:text-white">
                  ₹{(analytics.activeValue || 0).toLocaleString()}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {analytics.activeCount} active deals
                </div>
              </div>

              {/* Closed Won */}
              <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800/60">
                <div className="flex items-center justify-between text-emerald-700 dark:text-emerald-400 mb-1">
                  <span className="text-[11px] font-semibold uppercase tracking-wider">Closed Won</span>
                  <Trophy size={13} className="text-emerald-600" />
                </div>
                <div className="text-lg font-extrabold text-emerald-700 dark:text-emerald-300">
                  ₹{(analytics.wonValue || 0).toLocaleString()}
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-emerald-600 dark:text-emerald-400 mt-0.5 font-medium">
                  <TrendingUp size={11} />
                  <span>{analytics.wonCount} won ({analytics.winRate}% rate)</span>
                </div>
              </div>

              {/* Closed Lost */}
              <div className="p-3.5 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/70 dark:border-rose-800/60">
                <div className="flex items-center justify-between text-rose-700 dark:text-rose-400 mb-1">
                  <span className="text-[11px] font-semibold uppercase tracking-wider">Closed Lost</span>
                  <XCircle size={13} className="text-rose-600" />
                </div>
                <div className="text-lg font-extrabold text-rose-700 dark:text-rose-300">
                  ₹{(analytics.lostValue || 0).toLocaleString()}
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-rose-600 dark:text-rose-400 mt-0.5 font-medium">
                  <TrendingDown size={11} />
                  <span>{analytics.lostCount} lost ({analytics.lossRate}% rate)</span>
                </div>
              </div>

              {/* Avg Deal Size */}
              <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-800/60">
                <div className="flex items-center justify-between text-amber-700 dark:text-amber-400 mb-1">
                  <span className="text-[11px] font-semibold uppercase tracking-wider">Avg Deal Size</span>
                  <DollarSign size={13} className="text-amber-600" />
                </div>
                <div className="text-lg font-extrabold text-amber-700 dark:text-amber-300">
                  ₹{(analytics.avgDealSize || 0).toLocaleString()}
                </div>
                <div className="text-[11px] text-amber-600 dark:text-amber-400 mt-0.5">
                  Across {analytics.totalDeals} leads
                </div>
              </div>
            </div>

            {/* 2. STAGE-BY-STAGE CONVERSION FUNNEL */}
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/30 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-2">
                  <BarChart3 size={14} className="text-primary" />
                  Stage-by-Stage Conversion Funnel
                </h4>
                <span className="text-[11px] text-slate-500">
                  Total leads: {analytics.totalDeals}
                </span>
              </div>

              <div className="space-y-2.5 pt-1">
                {analytics.stageMetrics?.map((st, index) => {
                  const pct = st.conversionRate || 0;
                  return (
                    <div key={st.stageId} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: st.color }}
                          />
                          <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                            {st.name}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            ({st.dealCount} deals)
                          </span>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                            ₹{st.totalValue.toLocaleString()}
                          </span>
                          <Badge
                            variant="secondary"
                            className="text-[10px] px-1.5 py-0 font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                          >
                            {pct}%
                          </Badge>
                        </div>
                      </div>
                      <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${Math.max(pct, 2)}%`,
                            backgroundColor: st.color,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 3. LOSS REASONS BREAKDOWN */}
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/30 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-2">
                  <PieChart size={14} className="text-rose-500" />
                  Drop-off & Loss Reasons Analysis
                </h4>
                <span className="text-[11px] text-rose-500 font-semibold">
                  {analytics.lostCount} Total Lost Leads
                </span>
              </div>

              {(!analytics.lostReasons || analytics.lostReasons.length === 0) ? (
                <div className="py-6 text-center text-xs text-slate-400 italic">
                  No lost deals recorded yet. When deals are moved to "Lost", reasons will appear here!
                </div>
              ) : (
                <div className="space-y-2 pt-1">
                  {analytics.lostReasons.map((lr) => (
                    <div key={lr.reason} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {lr.reason}
                        </span>
                        <span className="text-[11px] text-slate-500 font-bold">
                          {lr.count} leads ({lr.percentage}%)
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-rose-500 rounded-full transition-all duration-500"
                          style={{ width: `${Math.max(lr.percentage, 4)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default PipelineAnalyticsModal;
