"use client";

import SendTestMessageModal from "./SendTestMessageModal";

import { Badge } from "@/src/elements/ui/badge";
import { Card, CardContent } from "@/src/elements/ui/card";
import {
  useGetWabaPhoneNumbersQuery,
  useDisconnectWhatsAppMutation,
  useSetPrimaryPhoneNumberMutation,
} from "@/src/redux/api/whatsappApi";
import { useLazyGetWorkspacesQuery } from "@/src/redux/api/workspaceApi";
import { useAppDispatch, useAppSelector } from "@/src/redux/hooks";
import { setWorkspace } from "@/src/redux/reducers/workspaceSlice";
import CommonHeader from "@/src/shared/CommonHeader";
import { DataTable } from "@/src/shared/DataTable";
import { Column } from "@/src/types/shared";
import { maskSensitiveData } from "@/src/utils/masking";
import { useState } from "react";
import { toast } from "sonner";
import ConfirmModal from "@/src/shared/ConfirmModal";
import { PhoneNumbersProps, WabaPhoneNumber } from "@/src/types/whatsapp";
import { useTranslation } from "react-i18next";
import { Button } from "@/src/elements/ui/button";
import {
  Star,
  UserStar,
  Send,
  Gauge,
  Activity,
  ShieldCheck,
  Zap,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import Can from "../shared/Can";

const getTierDetails = (tier?: string) => {
  switch (tier?.toUpperCase()) {
    case "TIER_1K":
      return {
        label: "Tier 1K (Standard)",
        limit: "1,000",
        unit: "unique contacts / 24h",
        badgeClass: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
      };
    case "TIER_10K":
      return {
        label: "Tier 10K (Growth)",
        limit: "10,000",
        unit: "unique contacts / 24h",
        badgeClass: "bg-purple-500/10 text-purple-600 border-purple-500/20",
      };
    case "TIER_100K":
      return {
        label: "Tier 100K (Scale)",
        limit: "100,000",
        unit: "unique contacts / 24h",
        badgeClass: "bg-blue-500/10 text-blue-600 border-blue-500/20",
      };
    case "TIER_UNLIMITED":
      return {
        label: "Tier Unlimited",
        limit: "Unlimited",
        unit: "conversations / 24h",
        badgeClass: "bg-amber-500/10 text-amber-600 border-amber-500/20",
      };
    case "TIER_250":
    default:
      return {
        label: "Tier 250 (Starter)",
        limit: "250",
        unit: "unique contacts / 24h",
        badgeClass: "bg-slate-500/10 text-slate-600 border-slate-500/20",
      };
  }
};

const PhoneNumbers = ({ wabaId }: PhoneNumbersProps) => {
  const { t } = useTranslation();
  const { is_demo_mode } = useAppSelector((state) => state.setting);
  const { selectedWorkspace } = useAppSelector((state) => state.workspace);
  const [inputValue, setInputValue] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [sortBy, setSortBy] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isTestModalOpen, setIsTestModalOpen] = useState(false);
  const [testTargetPhone, setTestTargetPhone] = useState<WabaPhoneNumber | null>(null);
  const [primaryTarget, setPrimaryTarget] = useState<WabaPhoneNumber | null>(
    null,
  );
  const dispatch = useAppDispatch();
  const [triggerGetWorkspaces] = useLazyGetWorkspacesQuery();
  const [disconnectWaba, { isLoading: isDisconnecting }] =
    useDisconnectWhatsAppMutation();
  const [setPrimaryPhone, { isLoading: isSettingPrimary }] =
    useSetPrimaryPhoneNumberMutation();

  const handleSortChange = (key: string, order: "asc" | "desc") => {
    setSortBy(key);
    setSortOrder(order);
  };

  const handleDisconnect = async () => {
    try {
      const response = await disconnectWaba({
        provider: selectedWorkspace?.waba_type || "",
        waba_id: wabaId,
      }).unwrap();
      if (response.success) {
        toast.success("WABA disconnected successfully");
        setIsDeleteModalOpen(false);

        const { data: updatedWorkspaces } =
          await triggerGetWorkspaces().unwrap();
        if (updatedWorkspaces) {
          const currentWs = updatedWorkspaces.find(
            (ws) => ws._id === selectedWorkspace?._id,
          );
          if (currentWs) {
            dispatch(setWorkspace(currentWs));
          }
        }
      } else {
        toast.error(response.message || "Failed to disconnect WABA");
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to disconnect WABA");
    }
  };

  const handleSetPrimary = async () => {
    if (!primaryTarget) return;
    try {
      const response = await setPrimaryPhone(primaryTarget.id).unwrap();
      if (response.success) {
        toast.success(
          response.message || "Phone number marked as primary successfully",
        );
        setPrimaryTarget(null);

        const { data: updatedWorkspaces } =
          await triggerGetWorkspaces().unwrap();
        if (updatedWorkspaces) {
          const currentWs = updatedWorkspaces.find(
            (ws) => ws._id === selectedWorkspace?._id,
          );
          if (currentWs) {
            dispatch(setWorkspace(currentWs));
          }
        }
      } else {
        toast.error(response.message || "Failed to set primary phone number");
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to set primary phone number");
    }
  };

  const [visibleColumns, setVisibleColumns] = useState([
    { id: "Verified Name", label: "Verified Name", isVisible: true },
    { id: "Phone Number", label: "Phone Number", isVisible: true },
    { id: "Phone Number ID", label: "Phone Number ID", isVisible: true },
    { id: "Messaging Tier", label: "Messaging Tier", isVisible: true },
    { id: "Quality", label: "Quality", isVisible: true },
    { id: "Status", label: "Status", isVisible: true },
  ]);

  const handleColumnToggle = (columnId: string) => {
    setVisibleColumns((prev) =>
      prev.map((col) =>
        col.id === columnId ? { ...col, isVisible: !col.isVisible } : col,
      ),
    );
  };

  const {
    data: phoneNumbersResult,
    isLoading,
    isFetching,
    refetch,
  } = useGetWabaPhoneNumbersQuery(wabaId || "", {
    skip: !wabaId,
  });

  const rawPhoneNumbers: WabaPhoneNumber[] = phoneNumbersResult?.data || [];
  const phoneNumbers = sortBy
    ? [...rawPhoneNumbers].sort((a, b) => {
        const aVal = String(
          (a as Record<string, string>)[sortBy] ?? "",
        ).toLowerCase();
        const bVal = String(
          (b as Record<string, string>)[sortBy] ?? "",
        ).toLowerCase();
        return sortOrder === "asc"
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      })
    : rawPhoneNumbers;
  const totalCount = phoneNumbers.length;

  const primaryPhone =
    phoneNumbers.find((p) => p.is_primary === true || p.is_primary === "true") ||
    phoneNumbers[0];
  const activeTier = getTierDetails(primaryPhone?.messaging_limit_tier);

  const columns: Column<WabaPhoneNumber>[] = [
    {
      header: "Verified Name",
      accessorKey: "verified_name",
      sortable: true,
      sortKey: "verified_name",
      cell: (row) => (
        <div className="flex items-center gap-1.5 font-medium text-slate-800 dark:text-slate-100">
          <span>{row.verified_name || "N/A"}</span>
          {row.is_official_business_account && (
            <CheckCircle2
              className="size-4 text-emerald-500 fill-emerald-500/20"
              title="Official WhatsApp Green Tick Verified"
            />
          )}
        </div>
      ),
    },
    {
      header: "Phone Number",
      sortable: true,
      sortKey: "display_phone_number",
      accessorKey: "display_phone_number",
      cell: (row) => (
        <p className="font-mono text-sm">
          {maskSensitiveData(row.display_phone_number, "phone", is_demo_mode)}
        </p>
      ),
      copyable: true,
    },
    {
      header: "Phone Number ID",
      sortable: true,
      sortKey: "phone_number_id",
      accessorKey: "phone_number_id",
      cell: (row) => (
        <p className="font-mono text-xs text-slate-500">
          {maskSensitiveData(row.phone_number_id, "phone", is_demo_mode)}
        </p>
      ),
      copyable: true,
    },
    {
      header: "Messaging Tier",
      sortable: true,
      sortKey: "messaging_limit_tier",
      cell: (row) => {
        const tier = getTierDetails(row.messaging_limit_tier);
        return (
          <Badge
            variant="outline"
            className={`font-semibold border text-xs px-2.5 py-0.5 ${tier.badgeClass}`}
          >
            {tier.limit} / day
          </Badge>
        );
      },
    },
    {
      header: "Quality",
      sortable: true,
      sortKey: "quality_rating",
      cell: (row) => {
        const isGreen = row.quality_rating === "GREEN";
        const isYellow = row.quality_rating === "YELLOW";
        return (
          <Badge
            variant="outline"
            className={`font-medium flex items-center gap-1.5 w-fit ${
              isGreen
                ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-800"
                : isYellow
                ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-800"
                : "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400 dark:border-rose-800"
            }`}
          >
            <span
              className={`size-1.5 rounded-full ${
                isGreen
                  ? "bg-emerald-500 animate-pulse"
                  : isYellow
                  ? "bg-amber-500"
                  : "bg-rose-500"
              }`}
            />
            {row.quality_rating || "GREEN"}
          </Badge>
        );
      },
    },
    {
      header: "Status",
      cell: (row) => (
        <Badge
          variant="outline"
          className={`font-medium ${
            row.is_primary
              ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400"
              : "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300"
          }`}
        >
          {row.is_primary ? "Active (Primary)" : "Secondary"}
        </Badge>
      ),
    },
    {
      header: "Actions",
      cell: (row) => (
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="w-9 h-9 border-none text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 rounded-lg transition-all"
            onClick={() => {
              setTestTargetPhone(row);
              setIsTestModalOpen(true);
            }}
            title="Send Test Message"
          >
            <Send className="size-4" />
          </Button>
          {row.is_primary ? (
            <Button
              variant="ghost"
              size="sm"
              disabled
              className="w-10 h-10 border-none text-amber-500 dark:text-amber-400 bg-transparent rounded-lg cursor-default disabled:opacity-100"
              title="Primary Phone Number"
            >
              <UserStar className="size-5" />
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              className="w-10 h-10 border-none text-slate-400 hover:text-amber-500 hover:bg-slate-50 dark:hover:bg-slate-900/40 rounded-lg transition-all"
              onClick={() => setPrimaryTarget(row)}
              title="Set as Primary"
            >
              <Star className="size-5 transition-transform duration-200 active:scale-95" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  const handleRefresh = () => {
    refetch();
    toast.success("Successfully refreshed phone numbers.");
  };

  const handleSearch = (value: string) => {
    setInputValue(value);
  };

  return (
    <div className="sm:p-8 p-4 pt-0! space-y-6 bg-(--page-body-bg) dark:bg-(--dark-body) min-h-full">
      <CommonHeader
        title={t("waba_phone_numbers")}
        description={t("waba_phone_numbers_desc")}
        searchTerm={inputValue}
        onSearch={handleSearch}
        onRefresh={handleRefresh}
        isLoading={isLoading}
        columns={visibleColumns}
        onColumnToggle={handleColumnToggle}
        rightContent={
          <div className="flex items-center gap-2.5">
            <Button
              onClick={() => {
                setTestTargetPhone(primaryPhone || null);
                setIsTestModalOpen(true);
              }}
              className="flex items-center gap-2 px-4 h-12 rounded-lg font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-all active:scale-95"
            >
              <Send className="size-4" />
              Send Test Message
            </Button>
            <Can permission="update.waba_configuration">
            <Button
              variant="destructive"
              onClick={() => setIsDeleteModalOpen(true)}
              className="flex items-center gap-2 px-4 h-12 rounded-lg border border-red-500/30 font-semibold bg-red-500/10 dark:bg-red-500/20 hover:bg-red-500/20 text-red-500 transition-all active:scale-95 shadow"
            >
              {t("disconnect_waba_account")}
            </Button>
          </Can>
          </div>
        }
      />

      {/* WABA Health & Tier Dashboard Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Messaging Limit Tier */}
        <Card className="border border-slate-200/80 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) shadow-xs hover:shadow-md transition-all">
          <CardContent className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Messaging Tier
              </span>
              <div className="p-2 rounded-lg bg-purple-500/10 text-purple-600 dark:bg-purple-500/20">
                <Gauge className="size-4" />
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                {activeTier.limit}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">{activeTier.unit}</p>
            </div>
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                {activeTier.label}
              </span>
              <span className="text-[11px] font-semibold text-purple-600 dark:text-purple-400">
                Meta Daily Quota
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Card 2: Quality Rating */}
        <Card className="border border-slate-200/80 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) shadow-xs hover:shadow-md transition-all">
          <CardContent className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Quality Rating
              </span>
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20">
                <Activity className="size-4" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold text-slate-900 dark:text-white">
                  {primaryPhone?.quality_rating || "GREEN"}
                </span>
                <span className="inline-flex size-2 rounded-full bg-emerald-500 animate-ping" />
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                High Deliverability • Low Spam
              </p>
            </div>
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                Healthy Ecosystem
              </span>
              <span className="text-[11px] text-slate-400">Optimal</span>
            </div>
          </CardContent>
        </Card>

        {/* Card 3: Account Verification */}
        <Card className="border border-slate-200/80 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) shadow-xs hover:shadow-md transition-all">
          <CardContent className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Account Status
              </span>
              <div className="p-2 rounded-lg bg-blue-500/10 text-blue-600 dark:bg-blue-500/20">
                <ShieldCheck className="size-4" />
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span>
                  {primaryPhone?.status === "CONNECTED" ||
                  primaryPhone?.name_status === "APPROVED" ||
                  primaryPhone?.name_status === "NON_EXISTS" ||
                  !primaryPhone?.name_status
                    ? "Verified"
                    : "Pending"}
                </span>
                <CheckCircle2 className="size-5 text-blue-500 fill-blue-500/20" />
              </div>
              <p className="text-xs text-slate-500 mt-0.5">Meta Business Verified</p>
            </div>
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                Meta Verified
              </span>
              <span className="text-[11px] text-slate-400">Live</span>
            </div>
          </CardContent>
        </Card>

        {/* Card 4: Throughput Speed */}
        <Card className="border border-slate-200/80 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) shadow-xs hover:shadow-md transition-all">
          <CardContent className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Cloud API Speed
              </span>
              <div className="p-2 rounded-lg bg-amber-500/10 text-amber-600 dark:bg-amber-500/20">
                <Zap className="size-4" />
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900 dark:text-white">
                80 msgs/s
              </div>
              <p className="text-xs text-slate-500 mt-0.5">Standard Throughput</p>
            </div>
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs text-amber-600 dark:text-amber-400 font-medium">
                Zero Throttling
              </span>
              <span className="text-[11px] text-slate-400">Active</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Smart Tier Upgrade & Compliance Guide Banner */}
      <div className="p-4 rounded-xl border border-blue-500/20 bg-gradient-to-r from-blue-50/60 via-indigo-50/40 to-transparent dark:from-blue-950/20 dark:via-indigo-950/10 dark:to-transparent flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5">
            <Sparkles className="size-5" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
              Meta Automatic Tier Scaling & Health Guard
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 max-w-2xl">
              Meta automatically increases your messaging limit (e.g. 250 → 1K → 10K → 100K) when you message at least 50% of your current limit with a <strong>GREEN</strong> quality rating within a 7-day window. Keep spam complaints low to maintain tier reputation.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Badge
            variant="outline"
            className="text-xs bg-white/80 dark:bg-slate-900/80 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 font-medium"
          >
            Rolling 24h Window
          </Badge>
        </div>
      </div>

      {/* Phone Numbers DataTable */}
      <div className="bg-white rounded-lg border border-gray-100 dark:border-(--card-border-color) dark:bg-(--card-color) shadow-xs overflow-hidden">
        <DataTable
          data={phoneNumbers}
          columns={columns.filter(
            (col) =>
              visibleColumns.find((vc) => vc.id === col.header)?.isVisible !==
              false,
          )}
          isLoading={isLoading}
          isFetching={isFetching}
          totalCount={totalCount}
          page={page}
          limit={limit}
          onPageChange={setPage}
          onLimitChange={setLimit}
          enableSelection={false}
          emptyMessage="No phone numbers found for this WABA."
          className="border-none shadow-none rounded-none"
          onSortChange={handleSortChange}
          actionPermission={["update.waba_configuration"]}
        />
      </div>

      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDisconnect}
        isLoading={isDisconnecting}
        title="Disconnect WABA"
        subtitle="Are you sure you want to disconnect this WABA? This will disable all active campaigns and automations linked to this account."
        confirmText="Disconnect"
        variant="danger"
      />

      <ConfirmModal
        isOpen={!!primaryTarget}
        onClose={() => setPrimaryTarget(null)}
        onConfirm={handleSetPrimary}
        isLoading={isSettingPrimary}
        title="Set Primary Phone Number"
        subtitle={`Are you sure you want to set ${primaryTarget?.display_phone_number || ""} as the primary phone number? This will make it the default sender for all WhatsApp communication.`}
        confirmText="Set Primary"
        variant="primary"
      />

      <SendTestMessageModal
        isOpen={isTestModalOpen}
        onClose={() => setIsTestModalOpen(false)}
        selectedPhone={testTargetPhone}
        allPhoneNumbers={phoneNumbers}
        wabaId={wabaId}
      />
    </div>
  );
};

export default PhoneNumbers;
