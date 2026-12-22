"use client";

import { AlertDialog, AlertDialogContent, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/src/elements/ui/alert-dialog";
import { Button } from "@/src/elements/ui/button";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { Switch } from "@/src/elements/ui/switch";
import { Textarea } from "@/src/elements/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/src/elements/ui/select";
import { StageModalProps } from "@/src/types/kanban-funnel";
import { useGetMyPhoneNumbersQuery } from "@/src/redux/api/whatsappApi";
import { useGetTemplatesQuery } from "@/src/redux/api/templateApi";
import { useFormik } from "formik";
import { X, Loader2, Palette, Zap, MessageSquare, FileText, Sparkles, CheckCircle2 } from "lucide-react";
import React, { useRef, useMemo } from "react";
import { useTranslation } from "react-i18next";
import * as Yup from "yup";
import { cn } from "@/src/lib/utils";

const StageModal: React.FC<StageModalProps> = ({ isOpen, onClose, onSave, stage, isLoading }) => {
  const { t } = useTranslation();
  const colorInputRef = useRef<HTMLInputElement>(null);

  // Fetch WABA Phone Numbers
  const { data: phoneNumbersResult } = (useGetMyPhoneNumbersQuery as any)(undefined, { skip: !isOpen });
  const phoneNumbers = useMemo(() => {
    if (!phoneNumbersResult) return [];
    const data = Array.isArray(phoneNumbersResult) ? phoneNumbersResult : (phoneNumbersResult as any)?.data;
    return (data || []) as any[];
  }, [phoneNumbersResult]);

  const activeWabaId = phoneNumbers[0]?.waba_id?._id || phoneNumbers[0]?.waba_id || "";

  // Fetch approved templates
  const { data: templatesResult, isLoading: loadingTemplates } = useGetTemplatesQuery(
    activeWabaId ? { waba_id: activeWabaId, platform: "whatsapp" } : { platform: "all" },
    { skip: !isOpen }
  );

  const availableTemplates = useMemo(() => {
    const list = (templatesResult as any)?.data || [];
    return list.filter((item: any) => item.status === "approved" || !item.status);
  }, [templatesResult]);

  const validationSchema = Yup.object({
    name: Yup.string().required("Stage name is required"),
    color: Yup.string().required("Color is required"),
  });

  const formik = useFormik({
    initialValues: {
      name: stage?.name || "",
      color: stage?.color || "#ebf8ff",
      automation: {
        enabled: stage?.automation?.enabled || false,
        actionType: (stage?.automation?.actionType as 'template' | 'text') || 'template',
        templateId: stage?.automation?.templateId || "",
        templateName: stage?.automation?.templateName || "",
        messageText: stage?.automation?.messageText || "",
        wabaPhoneNumberId: stage?.automation?.wabaPhoneNumberId || "",
      }
    },
    validationSchema,
    enableReinitialize: true,
    onSubmit: async (values) => {
      try {
        await onSave({
          _id: stage?._id,
          name: values.name,
          color: values.color,
          automation: values.automation
        });
        formik.resetForm();
      } catch (error) {
        console.error("Stage save error:", error);
      }
    },
  });

  const handleInsertVariable = (variableTag: string) => {
    const current = formik.values.automation.messageText || "";
    formik.setFieldValue("automation.messageText", current + " " + variableTag);
  };

  return (
    <AlertDialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
          formik.resetForm();
        }
      }}
    >
      <AlertDialogContent className="sm:max-w-xl! max-w-[calc(100%-2rem)] max-h-[90vh] overflow-y-auto sm:p-6 p-4 shadow-2xl border-none dark:bg-(--card-color)">
        <AlertDialogHeader className="flex flex-row items-center justify-between pb-2 border-b dark:border-(--card-border-color)">
          <div className="flex items-center gap-2">
            <AlertDialogTitle className="text-xl font-bold">
              {stage?._id ? t("edit_stage") : t("add_new_stage")}
            </AlertDialogTitle>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              onClose();
              formik.resetForm();
            }}
            className="h-8 w-8 rounded-full"
          >
            <X size={18} />
          </Button>
        </AlertDialogHeader>

        <form onSubmit={formik.handleSubmit} className="space-y-6 mt-4">
          {/* Basic Stage Info */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2 space-y-2">
              <Label htmlFor="name" className="text-sm font-medium">
                {t("stage_name")} <span className="text-red-500">*</span>
              </Label>
              <Input
                id="name"
                name="name"
                placeholder={t("enter_stage_name")}
                value={formik.values.name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className={cn(
                  "h-11 bg-slate-50/50 dark:bg-(--page-body-bg) border-slate-200 dark:border-none focus:ring-2 focus:ring-primary/20",
                  formik.touched.name && formik.errors.name ? "border-red-500" : ""
                )}
              />
              {formik.touched.name && formik.errors.name && (
                <p className="text-xs text-red-500">{formik.errors.name}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">{t("stage_color")}</Label>
              <div className="flex items-center gap-2 h-11">
                <div
                  className="border w-11 h-11 flex justify-center items-center rounded-lg relative cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shrink-0"
                  onClick={() => colorInputRef.current?.click()}
                  title="Pick Color"
                >
                  <Palette size={18} className="text-slate-400" />
                  <Input
                    type="color"
                    className="absolute top-0 left-0 w-full h-full opacity-0 cursor-pointer"
                    ref={colorInputRef}
                    value={formik.values.color}
                    onChange={(e) => formik.setFieldValue("color", e.target.value)}
                  />
                </div>
                <div
                  className="border flex-1 h-11 flex items-center px-3 rounded-lg shadow-inner font-mono text-xs uppercase"
                  style={{ backgroundColor: formik.values.color }}
                >
                  <span className="bg-black/30 text-white px-1.5 py-0.5 rounded text-[10px]">
                    {formik.values.color}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Phase 3: Stage Automation Box */}
          <div className="rounded-xl border border-amber-500/30 bg-amber-50/40 dark:bg-amber-950/10 p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
                  <Zap size={18} className="fill-amber-500 text-amber-500" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                    WhatsApp Stage Automation
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Auto-send WhatsApp message when a lead is moved to this stage
                  </p>
                </div>
              </div>
              <Switch
                checked={formik.values.automation.enabled}
                onCheckedChange={(checked) =>
                  formik.setFieldValue("automation.enabled", checked)
                }
              />
            </div>

            {formik.values.automation.enabled && (
              <div className="space-y-4 pt-3 border-t border-amber-500/20">
                {/* Action Type Selector */}
                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Message Type
                  </Label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        formik.setFieldValue("automation.actionType", "template")
                      }
                      className={cn(
                        "flex items-center justify-center gap-2 p-2.5 rounded-lg border text-xs font-medium transition-all",
                        formik.values.automation.actionType === "template"
                          ? "bg-primary text-white border-primary shadow-sm"
                          : "bg-white dark:bg-(--page-body-bg) text-slate-700 dark:text-slate-300 border-slate-200 dark:border-zinc-800 hover:bg-slate-50"
                      )}
                    >
                      <FileText size={14} />
                      Meta Template
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        formik.setFieldValue("automation.actionType", "text")
                      }
                      className={cn(
                        "flex items-center justify-center gap-2 p-2.5 rounded-lg border text-xs font-medium transition-all",
                        formik.values.automation.actionType === "text"
                          ? "bg-primary text-white border-primary shadow-sm"
                          : "bg-white dark:bg-(--page-body-bg) text-slate-700 dark:text-slate-300 border-slate-200 dark:border-zinc-800 hover:bg-slate-50"
                      )}
                    >
                      <MessageSquare size={14} />
                      Custom WhatsApp Text
                    </button>
                  </div>
                </div>

                {/* If Template Selected */}
                {formik.values.automation.actionType === "template" && (
                  <div className="space-y-2">
                    <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                      <span>Select Approved Template</span>
                      {loadingTemplates && (
                        <span className="flex items-center gap-1 text-[11px] text-slate-400">
                          <Loader2 size={10} className="animate-spin" /> Loading...
                        </span>
                      )}
                    </Label>
                    <Select
                      value={formik.values.automation.templateId}
                      onValueChange={(val) => {
                        const selectedT = availableTemplates.find(
                          (t: any) => (t._id || t.id) === val
                        );
                        formik.setFieldValue("automation.templateId", val);
                        formik.setFieldValue(
                          "automation.templateName",
                          selectedT?.template_name || ""
                        );
                      }}
                    >
                      <SelectTrigger className="h-10 bg-white dark:bg-(--page-body-bg) border-slate-200 dark:border-zinc-800 text-xs">
                        <SelectValue placeholder="Choose a WhatsApp template..." />
                      </SelectTrigger>
                      <SelectContent className="max-h-56">
                        {availableTemplates.length === 0 ? (
                          <div className="p-3 text-center text-xs text-slate-500">
                            No approved templates found.
                          </div>
                        ) : (
                          availableTemplates.map((item: any) => (
                            <SelectItem
                              key={item._id || item.id}
                              value={item._id || item.id}
                              className="text-xs"
                            >
                              <div className="flex items-center gap-2">
                                <CheckCircle2 size={12} className="text-emerald-500" />
                                <span className="font-medium">{item.template_name}</span>
                                <span className="text-[10px] text-slate-400">
                                  ({item.language || "en_US"})
                                </span>
                              </div>
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* If Custom Text Selected */}
                {formik.values.automation.actionType === "text" && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Custom Message Text
                      </Label>
                      <span className="text-[10px] text-slate-400 flex items-center gap-1">
                        <Sparkles size={11} className="text-amber-500" /> Dynamic variables supported
                      </span>
                    </div>
                    <Textarea
                      rows={3}
                      placeholder="Hi {name}, thank you for reaching out! We are currently processing your request for stage: {stage}. Deal Value: {deal_value}."
                      value={formik.values.automation.messageText}
                      onChange={(e) =>
                        formik.setFieldValue("automation.messageText", e.target.value)
                      }
                      className="bg-white dark:bg-(--page-body-bg) border-slate-200 dark:border-zinc-800 text-xs focus:ring-1 focus:ring-primary/20 resize-none"
                    />
                    <div className="flex items-center gap-1.5 flex-wrap pt-1">
                      <span className="text-[11px] text-slate-400 mr-1">Insert tag:</span>
                      <button
                        type="button"
                        onClick={() => handleInsertVariable("{name}")}
                        className="text-[11px] bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded border border-slate-200 dark:border-zinc-700 transition-colors"
                      >
                        + {"{name}"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleInsertVariable("{deal_value}")}
                        className="text-[11px] bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded border border-slate-200 dark:border-zinc-700 transition-colors"
                      >
                        + {"{deal_value}"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleInsertVariable("{stage}")}
                        className="text-[11px] bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded border border-slate-200 dark:border-zinc-700 transition-colors"
                      >
                        + {"{stage}"}
                      </button>
                    </div>
                  </div>
                )}

                {/* Optional WABA Sender Phone Selection */}
                {phoneNumbers.length > 1 && (
                  <div className="space-y-1.5 pt-1">
                    <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Send From WhatsApp Number
                    </Label>
                    <Select
                      value={formik.values.automation.wabaPhoneNumberId || "default"}
                      onValueChange={(val) =>
                        formik.setFieldValue(
                          "automation.wabaPhoneNumberId",
                          val === "default" ? "" : val
                        )
                      }
                    >
                      <SelectTrigger className="h-9 bg-white dark:bg-(--page-body-bg) border-slate-200 dark:border-zinc-800 text-xs">
                        <SelectValue placeholder="Default active number" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="default" className="text-xs">
                          Default Active WhatsApp Number
                        </SelectItem>
                        {phoneNumbers.map((ph: any) => (
                          <SelectItem
                            key={ph._id || ph.id}
                            value={ph._id || ph.id}
                            className="text-xs"
                          >
                            {ph.display_phone_number || ph.phone_number} (
                            {ph.verified_name || "WhatsApp"})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
            )}
          </div>

          <AlertDialogFooter className="pt-4 border-t dark:border-(--card-border-color)">
            <div className="flex gap-3 w-full sm:justify-end">
              <Button type="button" variant="outline" onClick={onClose}>
                {t("cancel")}
              </Button>
              <Button
                type="submit"
                disabled={isLoading}
                className="bg-primary hover:bg-primary/90 text-white"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : null}
                {stage?._id ? t("update_stage") : t("create_stage")}
              </Button>
            </div>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default StageModal;
