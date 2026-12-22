/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useGetAllModelsQuery, useBulkDeleteModelsMutation, useToggleModelStatusMutation } from "@/src/redux/api/aiModelApi";
import { toast } from "sonner";
import CommonHeader from "@/src/shared/CommonHeader";
import AIModelsList from "./components/AIModelsList";
import AIDocumentation from "./components/AIDocumentation";
import { useRouter, useSearchParams } from "next/navigation";
import { AIModel } from "@/src/types/store";
import { ROUTES } from "@/src/constants";
import { Cpu, BookOpen, Sparkles, Plus } from "lucide-react";
import { Button } from "@/src/elements/ui/button";
import { Badge } from "@/src/elements/ui/badge";

const AIModelsContainer = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [activeTab, setActiveTab] = useState<"models" | "docs">("models");

  useEffect(() => {
    if (searchParams.get("tab") === "docs") {
      setActiveTab("docs");
    }
  }, [searchParams]);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedModels, setSelectedModels] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [sortBy, setSortBy] = useState("created_at");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const handleSortChange = (key: string, order: "asc" | "desc") => {
    setSortBy(key);
    setSortOrder(order);
    setPage(1);
  };

  const { data, isLoading, refetch, isFetching } = useGetAllModelsQuery({
    search: searchTerm,
    page,
    limit,
    sort_by: sortBy,
    sort_order: sortOrder.toUpperCase() as "ASC" | "DESC",
  });

  const [bulkDeleteModels, { isLoading: isBulkDeleting }] = useBulkDeleteModelsMutation();
  const [toggleStatus, { isLoading: isToggling }] = useToggleModelStatusMutation();

  const handleToggleStatus = async (id: string, currentStatus: AIModel["status"]) => {
    try {
      const newStatus = currentStatus === "active" ? "inactive" : "active";
      await toggleStatus({ id: id, status: newStatus }).unwrap();
      toast.success(t("ai_models_status_update_success"));
      refetch();
    } catch {
      toast.error(t("ai_models_status_update_error"));
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await bulkDeleteModels([id]).unwrap();
      toast.success(t("ai_models_delete_success"));
      refetch();
    } catch {
      toast.error(t("ai_models_delete_error"));
    }
  };

  const handleBulkDelete = async () => {
    try {
      await bulkDeleteModels(selectedModels).unwrap();
      toast.success(t("ai_models_bulk_delete_success", { count: selectedModels.length }));
      setSelectedModels([]);
      refetch();
    } catch {
      toast.error(t("ai_models_bulk_delete_error"));
    }
  };

  const [columns, setColumns] = useState([
    { id: "display_name", label: t("ai_models_name"), isVisible: true },
    { id: "provider", label: t("ai_models_provider"), isVisible: true },
    { id: "model_id", label: t("ai_models_model_name"), isVisible: true },
    { id: "api_endpoint", label: t("ai_models_base_url"), isVisible: true },
    { id: "status", label: t("common_status"), isVisible: true },
    { id: "is_default", label: t("ai_models_is_default"), isVisible: true },
  ]);

  const handleColumnToggle = (columnId: string) => {
    setColumns((prev) => prev.map((col) => (col.id === columnId ? { ...col, isVisible: !col.isVisible } : col)));
  };

  const totalModelsCount = data?.data.pagination.totalItems || data?.data.models?.length || 0;

  return (
    <div className="space-y-6">
      <CommonHeader 
        title={t("ai_models_title")} 
        description={t("ai_models_add_subtitle")} 
        searchTerm={searchTerm} 
        onSearch={setSearchTerm} 
        onAddClick={() => router.push(`${ROUTES.AIModels}/create`)} 
        addLabel={t("ai_models_add_new")} 
        addPermission="create.ai_models" 
        bulkDeletePermission="delete.ai_models" 
        isLoading={isLoading || isFetching} 
        selectedCount={selectedModels.length} 
        onBulkDelete={handleBulkDelete} 
        columns={columns} 
        onColumnToggle={handleColumnToggle} 
      />

      {/* Modern Navigation Tabs */}
      <div className="flex items-center gap-2 p-1.5 bg-slate-100/90 dark:bg-slate-900/60 rounded-xl w-fit border border-slate-200/80 dark:border-(--card-border-color)">
        <button
          onClick={() => setActiveTab("models")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
            activeTab === "models"
              ? "bg-white dark:bg-(--card-color) text-slate-900 dark:text-white shadow-xs"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <Cpu className="w-4 h-4 text-(--text-green-primary)" />
          <span>Models & Engines</span>
          <Badge variant="secondary" className="text-[11px] px-1.5 py-0.2 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-bold">
            {totalModelsCount}
          </Badge>
        </button>

        <button
          onClick={() => setActiveTab("docs")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
            activeTab === "docs"
              ? "bg-white dark:bg-(--card-color) text-slate-900 dark:text-white shadow-xs"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <BookOpen className="w-4 h-4 text-blue-500" />
          <span>Documentation & Guide</span>
          <Badge variant="secondary" className="text-[10px] px-1.5 py-0.2 bg-blue-500/10 text-blue-600 dark:text-blue-300 font-bold uppercase">
            Guide
          </Badge>
        </button>
      </div>

      {activeTab === "models" ? (
        <div className="mt-4">
          <AIModelsList
            models={data?.data.models || []}
            isLoading={isLoading || isFetching || isBulkDeleting || isToggling}
            selectedIds={selectedModels}
            onSelectionChange={setSelectedModels}
            onToggleStatus={handleToggleStatus}
            onDelete={handleDelete}
            onEdit={(id) => router.push(`${ROUTES.AIModels}/edit/${id}`)}
            columns={columns}
            page={page}
            limit={limit}
            totalCount={data?.data.pagination.totalItems || 0}
            totalPages={data?.data.pagination.totalPages || 1}
            onPageChange={setPage}
            onLimitChange={setLimit}
            onBulkDelete={handleBulkDelete}
            onSortChange={handleSortChange}
            searchTerm={searchTerm}
          />
        </div>
      ) : (
        <div className="mt-4">
          <AIDocumentation 
            onSwitchToModels={() => setActiveTab("models")} 
            onAddNew={() => router.push(`${ROUTES.AIModels}/create`)} 
          />
        </div>
      )}
    </div>
  );
};

export default AIModelsContainer;
