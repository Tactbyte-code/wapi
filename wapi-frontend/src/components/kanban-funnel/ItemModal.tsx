"use client";

import { priorities } from "@/src/data/kanubanFunnel";
import { Button } from "@/src/elements/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/src/elements/ui/dialog";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { Switch } from "@/src/elements/ui/switch";
import { Textarea } from "@/src/elements/ui/textarea";
import { cn } from "@/src/lib/utils";
import { ItemModalProps } from "@/src/types/kanban-funnel";
import { useFormik } from "formik";
import {
  AlertCircle,
  Calendar,
  Clock,
  IndianRupee,
  MessageSquare,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import * as Yup from "yup";

const ItemModal: React.FC<ItemModalProps> = ({
  isOpen,
  onClose,
  onSave,
  item,
  isLoading,
}) => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<"details" | "notes">("details");

  // Format existing date to YYYY-MM-DDTHH:mm for datetime-local
  const formatForDateTimeInput = (dateStr?: string | null) => {
    if (!dateStr) return "";
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return "";
      const pad = (n: number) => n.toString().padStart(2, "0");
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    } catch {
      return "";
    }
  };

  const formik = useFormik({
    initialValues: {
      priority: item?.priority || "medium",
      isArchived: item?.isArchived || false,
      dealValue: item?.dealValue || 0,
      currency: item?.currency || "INR",
      dueDate: formatForDateTimeInput(item?.dueDate),
      note: "",
    },
    enableReinitialize: true,
    validationSchema: Yup.object({
      priority: Yup.string().required("Required"),
      isArchived: Yup.boolean(),
      dealValue: Yup.number().min(0, "Must be positive"),
      currency: Yup.string(),
      dueDate: Yup.string().nullable(),
      note: Yup.string(),
    }),
    onSubmit: (values) => {
      onSave({
        priority: values.priority,
        isArchived: values.isArchived,
        dealValue: Number(values.dealValue) || 0,
        currency: values.currency,
        dueDate: values.dueDate ? new Date(values.dueDate).toISOString() : null,
        note: values.note?.trim() || undefined,
      });
    },
  });

  useEffect(() => {
    if (isOpen && item) {
      formik.resetForm({
        values: {
          priority: item.priority || "medium",
          isArchived: !!item.isArchived,
          dealValue: item.dealValue || 0,
          currency: item.currency || "INR",
          dueDate: formatForDateTimeInput(item.dueDate),
          note: "",
        },
      });
      setActiveTab("details");
    }
  }, [item, isOpen]);

  const quickDealValues = [5000, 10000, 25000, 50000, 100000];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg! max-w-[calc(100%-1.5rem)]! rounded-2xl dark:bg-(--card-color) p-0! overflow-hidden border-none gap-0 shadow-2xl">
        <DialogHeader className="p-5 pb-3 bg-gradient-to-r from-slate-50 to-white dark:from-(--card-color) dark:to-(--page-body-bg) border-b border-slate-100 dark:border-(--card-border-color)">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span>{t("edit_item")}</span>
                <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                  CRM
                </span>
              </DialogTitle>
              {item && (
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-medium">
                  {item.title} {item.subtitle ? `• ${item.subtitle}` : ""}
                </p>
              )}
            </div>

            {/* Sub-tabs */}
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-(--dark-body) p-0.5 rounded-lg text-xs font-semibold">
              <button
                type="button"
                onClick={() => setActiveTab("details")}
                className={cn(
                  "px-2.5 py-1 rounded-md transition-all",
                  activeTab === "details"
                    ? "bg-white dark:bg-(--card-color) text-primary shadow-xs font-bold"
                    : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                )}
              >
                Lead Details
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("notes")}
                className={cn(
                  "px-2.5 py-1 rounded-md transition-all flex items-center gap-1",
                  activeTab === "notes"
                    ? "bg-white dark:bg-(--card-color) text-primary shadow-xs font-bold"
                    : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                )}
              >
                <MessageSquare className="w-3 h-3" />
                Notes ({item?.notes?.length || 0})
              </button>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={formik.handleSubmit} className="p-5 space-y-5 max-h-[75vh] overflow-y-auto custom-scrollbar">
          {activeTab === "details" ? (
            <>
              {/* 1. Deal Value (Revenue tracking) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <IndianRupee className="w-3.5 h-3.5 text-emerald-600" />
                    Deal Value (Expected Revenue)
                  </Label>
                  <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                    ₹{Number(formik.values.dealValue || 0).toLocaleString("en-IN")}
                  </span>
                </div>

                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">
                    ₹
                  </span>
                  <Input
                    type="number"
                    name="dealValue"
                    value={formik.values.dealValue}
                    onChange={formik.handleChange}
                    placeholder="e.g. 25000"
                    className="pl-8 h-10 rounded-xl font-semibold text-slate-800 dark:text-white"
                  />
                </div>

                {/* Quick amount suggestions */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {quickDealValues.map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => formik.setFieldValue("dealValue", val)}
                      className={cn(
                        "text-[10px] font-semibold px-2 py-0.5 rounded-md border transition-all",
                        Number(formik.values.dealValue) === val
                          ? "bg-emerald-500 text-white border-emerald-500"
                          : "bg-slate-50 dark:bg-(--page-body-bg) text-slate-600 dark:text-slate-300 border-slate-200 dark:border-(--card-border-color) hover:border-emerald-400"
                      )}
                    >
                      ₹{val.toLocaleString("en-IN")}
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. Follow-up Due Date */}
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-(--card-border-color)">
                <Label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-blue-600" />
                  Follow-up / Due Date & Time
                </Label>
                <div className="relative">
                  <Input
                    type="datetime-local"
                    name="dueDate"
                    value={formik.values.dueDate}
                    onChange={formik.handleChange}
                    className="h-10 rounded-xl text-slate-800 dark:text-white"
                  />
                </div>
                {formik.values.dueDate && (
                  <p className="text-[11px] text-slate-500 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-400" />
                    Reminder set for: {new Date(formik.values.dueDate).toLocaleString("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                )}
              </div>

              {/* 3. Priority Selector */}
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-(--card-border-color)">
                <Label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  {t("priority")}
                </Label>
                <div className="grid grid-cols-3 gap-2.5">
                  {priorities.map((p) => {
                    const isSelected = formik.values.priority === p.value;
                    return (
                      <button
                        key={p.value}
                        type="button"
                        onClick={() => formik.setFieldValue("priority", p.value)}
                        className={cn(
                          "flex items-center justify-center py-2.5 px-3 rounded-xl border transition-all gap-2 text-xs font-bold uppercase tracking-wider",
                          isSelected
                            ? p.value === "low"
                              ? "border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 ring-1 ring-emerald-500/30"
                              : p.value === "medium"
                              ? "border-amber-500 bg-amber-500/10 text-amber-600 dark:text-amber-400 ring-1 ring-amber-500/30"
                              : "border-red-500 bg-red-500/10 text-red-600 dark:text-red-400 ring-1 ring-red-500/30"
                            : "border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--page-body-bg) text-slate-600 hover:border-slate-300"
                        )}
                      >
                        <span
                          className={cn(
                            "w-2 h-2 rounded-full",
                            p.value === "low"
                              ? "bg-emerald-500"
                              : p.value === "medium"
                              ? "bg-amber-500"
                              : "bg-red-500"
                          )}
                        />
                        {t(p.value)}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. Quick Note to Add */}
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-(--card-border-color)">
                <Label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-indigo-600" />
                  Add Quick Note / Call Remark
                </Label>
                <Textarea
                  name="note"
                  value={formik.values.note}
                  onChange={formik.handleChange}
                  placeholder="e.g. Spoke to client on call, interested in 1 year plan. Follow-up after salary..."
                  className="min-h-18 rounded-xl text-xs"
                />
              </div>

              {/* 5. Archive Switch */}
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-(--page-body-bg) border border-slate-100 dark:border-(--card-border-color)">
                <div className="space-y-0.5">
                  <Label className="text-xs font-bold text-slate-900 dark:text-white">
                    {t("archive_item")}
                  </Label>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">
                    {t("archived_items_will_be_hidden_from_the_board")}
                  </p>
                </div>
                <Switch
                  checked={formik.values.isArchived}
                  onCheckedChange={(checked) => formik.setFieldValue("isArchived", checked)}
                />
              </div>
            </>
          ) : (
            /* Notes Tab: History of Remarks */
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">
                  Previous Activity Notes
                </span>
                <span className="text-[11px] text-slate-400">
                  {item?.notes?.length || 0} total
                </span>
              </div>

              {item?.notes && item.notes.length > 0 ? (
                <div className="space-y-2.5">
                  {item.notes.map((n: any, idx: number) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-(--page-body-bg) border border-slate-200/60 dark:border-(--card-border-color) space-y-1"
                    >
                      <p className="text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap font-medium">
                        {n.text}
                      </p>
                      <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-100 dark:border-(--card-border-color)">
                        <span>{n.createdAt ? new Date(n.createdAt).toLocaleString("en-IN") : "Just now"}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center text-slate-400 space-y-2">
                  <MessageSquare className="w-8 h-8 mx-auto text-slate-300 opacity-60" />
                  <p className="text-xs font-medium">No notes added yet.</p>
                  <p className="text-[11px] text-slate-400">
                    Switch to Details tab to write a quick note.
                  </p>
                </div>
              )}
            </div>
          )}

          <DialogFooter className="pt-3 border-t border-slate-100 dark:border-(--card-border-color)">
            <div className="flex gap-2.5 w-full">
              <Button
                type="button"
                variant="ghost"
                onClick={onClose}
                className="flex-1 rounded-xl h-10 text-slate-500 hover:bg-slate-100 dark:bg-(--page-body-bg) dark:text-gray-400 text-xs font-semibold"
              >
                {t("cancel")}
              </Button>
              <Button
                type="submit"
                disabled={isLoading}
                className="flex-1 rounded-xl h-10 bg-primary text-white hover:bg-primary/90 text-xs font-bold shadow-md shadow-primary/20"
              >
                {isLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  t("save_changes")
                )}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ItemModal;
