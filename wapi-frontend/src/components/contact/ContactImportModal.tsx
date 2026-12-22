"use client";

import { Button } from "@/src/elements/ui/button";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { MultiSelect } from "@/src/elements/ui/multi-select";
import PlanFeature from "@/src/shared/PlanFeature";
import { useGetSegmentsQuery } from "@/src/redux/api/segmentApi";
import { useGetTagsQuery } from "@/src/redux/api/tagsApi";
import { ContactImportModalProps, Tag } from "@/src/types/components";
import { CheckCircle2, Download, FileSpreadsheet, Loader2, Tag as TagIcon, Layers, Upload, X } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { getUrlWithBasePath } from "@/src/utils";

const ContactImportModal = ({ isOpen, onClose, onImport, isLoading }: ContactImportModalProps) => {
  const { t } = useTranslation();
  const [dragOver, setDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedSegments, setSelectedSegments] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: segmentsResult } = useGetSegmentsQuery({ page: 1, limit: 100 }, { skip: !isOpen });
  const { data: tagsResult } = useGetTagsQuery({}, { skip: !isOpen });

  const segments = segmentsResult?.data?.segments || [];
  const tags: Tag[] = tagsResult?.data?.tags || [];

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file && (file.name.endsWith(".xlsx") || file.name.endsWith(".csv") || file.name.endsWith(".xls"))) {
      setSelectedFile(file);
    } else {
      toast.error(t("valid_import_file_error"));
    }
  }, [t]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setSelectedFile(file);
  };

  const handleSubmit = async () => {
    if (!selectedFile) return;
    await onImport(selectedFile, {
      segmentIds: selectedSegments,
      tagIds: selectedTags,
    });
    setSelectedFile(null);
    setSelectedSegments([]);
    setSelectedTags([]);
  };

  const handleClose = () => {
    if (isLoading) return;
    setSelectedFile(null);
    setSelectedSegments([]);
    setSelectedTags([]);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-150 flex items-center justify-center">
      <div className="absolute inset-0 bg-[var(--black-opacity-80)]" onClick={handleClose} />

      <div className="relative z-151 w-full max-w-lg mx-4 bg-white dark:bg-(--dark-body) rounded-2xl shadow-2xl border border-slate-100 dark:border-(--card-border-color) overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between sm:p-6 p-4 border-b border-slate-100 dark:border-(--card-border-color)">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-primary/10 rounded-xl">
              <Upload size={20} className="text-primary" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">{t("import_contacts")}</h2>
              <p className="text-xs text-slate-400 font-medium">{t("import_contacts_desc")}</p>
            </div>
          </div>
          <Button onClick={handleClose} disabled={isLoading} className="p-2 rounded-lg bg-slate-50 dark:bg-(--dark-body) hover:bg-slate-100 dark:hover:bg-(--table-hover) text-slate-400 hover:text-slate-600 transition-colors">
            <X size={18} />
          </Button>
        </div>

        <div className="sm:p-6 p-4 space-y-4 max-h-[72vh] overflow-y-auto">
          <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 space-y-3">
            <div className="flex items-start gap-3">
              <FileSpreadsheet size={18} className="text-primary shrink-0 mt-0.5" />
              <div className="space-y-1 text-sm">
                <p className="font-bold text-primary dark:text-primary">{t("before_import_note")}</p>
                <ul className="text-primary dark:text-primary space-y-0.5 text-xs font-medium">
                  <li>• {t("file_format_note")}</li>
                  <li>• {t("required_columns_note")}</li>
                  <li>• {t("optional_columns_note")}</li>
                  <li>• <span>{t("background_processing_note")}</span></li>
                </ul>
              </div>
            </div>
            <a href={getUrlWithBasePath("/assets/files/Demo_contacts.xlsx")} download="contacts_template.xlsx" target="_blank" rel="noreferrer" className="flex items-center gap-2 w-full justify-center py-2 px-4 rounded-lg bg-primary/10 dark:bg-(--dark-body) border border-primary/30 text-primary hover:bg-primary/5 transition-colors text-xs font-bold">
              <Download size={14} />
              {t("download_sample_template")}
            </a>
          </div>

          <div
            onDrop={handleDrop}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onClick={() => !isLoading && fileInputRef.current?.click()}
            className={`relative flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-6 cursor-pointer transition-all duration-200
              ${dragOver ? "border-primary bg-primary/5 scale-[1.01]" : "border-slate-200 dark:border-(--card-border-color) hover:border-primary/50 hover:bg-slate-50 dark:hover:bg-(--table-hover)"}
              ${selectedFile ? "border-emerald-400 bg-emerald-50 dark:bg-emerald-950/20" : ""}
            `}
          >
            {selectedFile ? (
              <>
                <CheckCircle2 size={32} className="text-emerald-500" />
                <div className="text-center">
                  <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400">{selectedFile.name}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{(selectedFile.size / 1024).toFixed(1)} {t("click_to_change")}</p>
                </div>
              </>
            ) : (
              <>
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center transition-colors ${dragOver ? "bg-primary/20" : "bg-slate-100 dark:bg-(--table-hover)"}`}>
                  <Upload size={20} className={dragOver ? "text-primary" : "text-slate-400"} />
                </div>
                <div className="text-center">
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{dragOver ? t("drop_file_here") : t("drag_drop_click_upload")}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{t("supports_formats")}</p>
                </div>
              </>
            )}
            <Input ref={fileInputRef} type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={handleFileChange} />
          </div>

          {/* Optional Segment and Tag Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 border-t border-slate-100 dark:border-(--card-border-color)">
            <PlanFeature feature="segments">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                    <Layers size={13} className="text-primary" />
                    {t("segments") || "Segment"}
                  </Label>
                  <span className="text-[10px] text-slate-400 font-normal">({t("optional") || "Optional"})</span>
                </div>
                <MultiSelect
                  options={segments.map((segment: any) => ({
                    label: segment.name,
                    value: segment._id,
                  }))}
                  selected={selectedSegments}
                  onChange={setSelectedSegments}
                  placeholder={t("select_segments") || "Select segment(s)..."}
                  className="dark:bg-(--page-body-bg) bg-(--input-color) text-xs"
                />
              </div>
            </PlanFeature>

            <PlanFeature feature="tags">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                    <TagIcon size={13} className="text-primary" />
                    {t("tags") || "Tags / Badges"}
                  </Label>
                  <span className="text-[10px] text-slate-400 font-normal">({t("optional") || "Optional"})</span>
                </div>
                <MultiSelect
                  options={tags.map((tag: any) => ({
                    label: tag.label,
                    value: tag._id,
                    color: tag.color,
                  }))}
                  selected={selectedTags}
                  onChange={setSelectedTags}
                  placeholder={t("select_tags") || "Select badge/tag(s)..."}
                  className="dark:bg-(--page-body-bg) bg-(--input-color) text-xs"
                />
              </div>
            </PlanFeature>
          </div>
        </div>

        <div className="flex items-center gap-3 px-6 pb-6 pt-3 border-t border-slate-100 dark:border-(--card-border-color) flex-wrap">
          <Button variant="outline" onClick={handleClose} disabled={isLoading} className="flex-1 h-11 rounded-lg font-bold dark:border-none dark:bg-(--page-body-bg)">
            {t("cancel")}
          </Button>
          <Button onClick={handleSubmit} disabled={!selectedFile || isLoading} className="flex-1 h-11 rounded-lg font-bold bg-primary text-white gap-2">
            {isLoading ? (
              <>
                <Loader2 size={16} className="animate-spin" /> {t("importing")}
              </>
            ) : (
              <>
                <Upload size={16} /> {t("import_contacts")}
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ContactImportModal;
