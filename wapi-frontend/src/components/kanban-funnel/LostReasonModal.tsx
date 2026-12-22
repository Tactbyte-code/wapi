"use client";

import { Button } from "@/src/elements/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/src/elements/ui/dialog";
import { Label } from "@/src/elements/ui/label";
import { Textarea } from "@/src/elements/ui/textarea";
import { LostReasonModalProps } from "@/src/types/kanban-funnel";
import { AlertCircle, Ban, Building2, Clock, DollarSign, Snowflake, Sparkles } from "lucide-react";
import React, { useState } from "react";

const LOSS_REASONS = [
  { id: "Price Too High", label: "Price / Budget Constraint", icon: <DollarSign size={14} className="text-amber-500" /> },
  { id: "Chose Competitor", label: "Chose Competitor", icon: <Building2 size={14} className="text-blue-500" /> },
  { id: "Not Interested", label: "Not Interested / Cold Lead", icon: <Snowflake size={14} className="text-cyan-500" /> },
  { id: "Timing Not Right", label: "Timing Not Right (Follow up later)", icon: <Clock size={14} className="text-purple-500" /> },
  { id: "Invalid / Spam", label: "Fake Number / Spam", icon: <Ban size={14} className="text-red-500" /> },
  { id: "Other", label: "Other Reason", icon: <Sparkles size={14} className="text-slate-500" /> },
];

export const LostReasonModal: React.FC<LostReasonModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  leadTitle,
  isLoading,
}) => {
  const [selectedReason, setSelectedReason] = useState("Price Too High");
  const [notes, setNotes] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onConfirm(selectedReason, notes.trim());
    setNotes("");
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[480px] p-6 rounded-2xl bg-white dark:bg-(--card-color) border-slate-200 dark:border-(--card-border-color) shadow-2xl">
        <DialogHeader className="space-y-1">
          <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
            <span className="p-2 rounded-xl bg-rose-100 dark:bg-rose-950/60">
              <AlertCircle size={20} />
            </span>
            <DialogTitle className="text-lg font-bold text-slate-900 dark:text-white">
              Mark Lead as Lost
            </DialogTitle>
          </div>
          {leadTitle && (
            <p className="text-xs text-slate-500 dark:text-slate-400 pl-11">
              Lead: <span className="font-semibold text-slate-700 dark:text-slate-300">{leadTitle}</span>
            </p>
          )}
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div className="space-y-2">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Select Primary Reason <span className="text-rose-500">*</span>
            </Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {LOSS_REASONS.map((r) => {
                const isSelected = selectedReason === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setSelectedReason(r.id)}
                    className={`
                      flex items-center gap-2 p-2.5 rounded-xl border text-left text-xs font-medium transition-all
                      ${isSelected
                        ? "border-rose-500 bg-rose-50/70 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 ring-1 ring-rose-500 shadow-xs"
                        : "border-slate-200 dark:border-slate-700/60 hover:bg-slate-50 dark:hover:bg-slate-800/40 text-slate-700 dark:text-slate-300"
                      }
                    `}
                  >
                    <span className="shrink-0">{r.icon}</span>
                    <span className="truncate">{r.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Additional Details / Learnings (Optional)
            </Label>
            <Textarea
              placeholder="e.g. Budget quoted was ₹40k, client's max budget was ₹25k..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="resize-none text-xs rounded-xl border-slate-200 dark:border-slate-700/60 focus:border-rose-500"
            />
          </div>

          <DialogFooter className="gap-2 sm:gap-0 pt-2 border-t border-slate-100 dark:border-slate-800">
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              disabled={isLoading}
              className="text-xs text-slate-500 hover:text-slate-700 rounded-xl"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white rounded-xl gap-1.5 shadow-sm shadow-rose-200 dark:shadow-none"
            >
              {isLoading ? "Saving..." : "Confirm Lost"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default LostReasonModal;
