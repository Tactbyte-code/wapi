import React from "react";
import Can from "@/src/components/shared/Can";
import { statusConfig } from "@/src/data/campaign";
import { Badge } from "@/src/elements/ui/badge";
import { Button } from "@/src/elements/ui/button";
import { Progress } from "@/src/elements/ui/progress";
import { Campaign } from "@/src/types/components";
import { Column } from "@/src/types/shared";
import { formatDateTime } from "@/src/utils";
import {
  Clock,
  FileDown,
  Info,
  Pause,
  Play,
  RotateCcw,
  Send,
  Trash2,
} from "lucide-react";

interface CampaignColumnsProps {
  onInfo: (id: string) => void;
  onDownloadReport: (id: string) => void;
  onPauseToggle: (id: string, isPaused: boolean) => void;
  onPublish: (id: string) => void;
  onSetupRecurring: (id: string) => void;
  onResend: (campaign: Campaign) => void;
  onDelete: (id: string) => void;
}

export const getCampaignColumns = ({
  onInfo,
  onDownloadReport,
  onPauseToggle,
  onPublish,
  onSetupRecurring,
  onResend,
  onDelete,
}: CampaignColumnsProps): Column<Campaign>[] => [
  {
    header: "Name",
    className: "[@media(max-width:1800px)]:min-w-[350px]",
    accessorKey: "name",
    sortable: true,
    sortKey: "name",
    cell: (row) => (
      <div className="flex flex-col">
        <span className="font-semibold text-gray-900 dark:text-gray-200 break-all whitespace-normal line-clamp-1">
          {row.name}
        </span>
        <span className="text-xs text-gray-400 truncate max-w-50 break-all whitespace-normal line-clamp-1">
          {row.description || "No description"}
        </span>
      </div>
    ),
  },
  {
    header: "Presets",
    className: "[@media(max-width:1800px)]:min-w-[155px]",
    sortable: true,
    sortKey: "template_name",
    cell: (row) => (
      <div className="flex flex-col">
        <span className="font-medium text-gray-700 dark:text-gray-300">
          {row.template_name}
        </span>
        <span className="text-xs text-gray-400">
          Lang: {row.language_code?.toUpperCase()}
        </span>
      </div>
    ),
  },
  {
    header: "Audience",
    className: "[@media(max-width:1800px)]:min-w-[130px]",
    sortable: true,
    sortKey: "stats.total_recipients",
    cell: (row) => (
      <span className="font-semibold text-gray-700 dark:text-gray-300">
        {row.stats?.total_recipients || 0}
      </span>
    ),
  },
  {
    header: "Delivery Stats",
    className: "w-52 [@media(max-width:1800px)]:min-w-[200px]",
    cell: (row) => {
      const stats = row.stats || {
        total_recipients: 0,
        sent_count: 0,
        delivered_count: 0,
        read_count: 0,
        failed_count: 0,
      };

      const percent =
        stats.total_recipients > 0
          ? Math.round(
              ((stats.delivered_count + stats.read_count) /
                stats.total_recipients) *
                100,
            )
          : 0;

      return (
        <div className="flex flex-col gap-1.5 w-full">
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-500">Progress</span>
            <span className="font-medium text-gray-700 dark:text-gray-300">
              {percent}%
            </span>
          </div>
          <Progress value={percent} className="h-1.5" />
          <div className="flex items-center justify-between text-[11px] text-gray-400 mt-0.5">
            <span title="Delivered / Read">
              D: {stats.delivered_count} | R: {stats.read_count}
            </span>
            <span
              className={stats.failed_count > 0 ? "text-red-500 font-bold" : ""}
              title="Failed"
            >
              F: {stats.failed_count}
            </span>
          </div>
        </div>
      );
    },
  },
  {
    header: "Status",
    className: "[@media(max-width:1800px)]:min-w-[170px]",
    accessorKey: "status",
    sortable: true,
    sortKey: "status",
    cell: (row) => {
      const config =
        statusConfig[row.status] || statusConfig["draft"];
      return (
        <Badge
          variant="outline"
          className={`${config.color} uppercase text-[10px] font-black py-0.5 px-2 border-2`}
        >
          {config.label}
        </Badge>
      );
    },
  },
  {
    header: "Scheduled / Sent At",
    className: "[@media(max-width:1800px)]:min-w-[170px]",
    sortable: true,
    sortKey: "scheduled_at",
    cell: (row) => (
      <span className="text-xs text-gray-500 dark:text-gray-400">
        {row.sent_at
          ? formatDateTime(row.sent_at)
          : row.scheduled_at
            ? formatDateTime(row.scheduled_at)
            : "-"}
      </span>
    ),
  },
  {
    header: "Actions",
    className: "w-36 min-w-[180px] text-right",
    cell: (row) => (
      <div className="flex items-center justify-end gap-1">
        <Can permission="view.campaigns">
          <Button
            variant="outline"
            size="sm"
            className="w-10 h-10 border-none text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg dark:text-gray-300 dark:hover:bg-gray-800 transition-all shadow-xs"
            onClick={() => onInfo(row._id || (row as any).id)}
            title="View Details"
          >
            <Info size={14} />
          </Button>
        </Can>
        <Can permission="view.campaigns">
          <Button
            variant="outline"
            size="sm"
            className="w-10 h-10 border-none text-emerald-600 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg dark:text-emerald-400 dark:hover:bg-emerald-950/20 transition-all shadow-xs"
            onClick={() => onDownloadReport(row._id || (row as any).id)}
            title="Download Report"
          >
            <FileDown size={14} />
          </Button>
        </Can>
        <Can permission="update.campaigns">
          {row.status === "draft" && (
            <Button
              variant="outline"
              size="sm"
              className="w-10 h-10 border-none text-blue-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg dark:text-blue-400 dark:hover:bg-blue-950/20 transition-all shadow-xs"
              onClick={() => onPublish(row._id || (row as any).id)}
              title="Publish Campaign"
            >
              <Send size={14} />
            </Button>
          )}
        </Can>
        <Can permission="update.campaigns">
          {row.status === "sending" && (
            <Button
              variant="outline"
              size="sm"
              className={`w-10 h-10 border-none rounded-lg transition-all shadow-xs ${
                row.is_paused
                  ? "text-green-600 hover:text-green-600 hover:bg-green-50 dark:text-green-400 dark:hover:bg-green-950/20"
                  : "text-amber-600 hover:text-amber-600 hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-950/20"
              }`}
              onClick={() =>
                onPauseToggle(
                  row._id || (row as any).id,
                  row.is_paused ?? false,
                )
              }
              title={row.is_paused ? "Resume Campaign" : "Pause Campaign"}
            >
              {row.is_paused ? <Play size={14} /> : <Pause size={14} />}
            </Button>
          )}
        </Can>
        <Can permission="update.campaigns">
          {row.status !== "sending" && (
            <Button
              variant="outline"
              size="sm"
              className="w-10 h-10 border-none text-indigo-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg dark:text-indigo-400 dark:hover:bg-indigo-950/20 transition-all shadow-xs"
              onClick={() => onSetupRecurring(row._id || (row as any).id)}
              title="Setup Recurring Campaign"
            >
              <Clock size={14} />
            </Button>
          )}
        </Can>
        <Can permission="create.campaigns">
          {(row.status === "completed" ||
            row.status === "completed_with_errors") && (
            <Button
              variant="outline"
              size="sm"
              className={`w-10 h-10 border-none rounded-lg transition-all shadow-xs ${
                row.stats?.failed_count > 0
                  ? "text-amber-600 hover:text-amber-700 hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-950/20"
                  : "text-blue-600 hover:text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/20"
              }`}
              onClick={() => onResend(row)}
              title={
                row.stats?.failed_count > 0
                  ? `Resend Campaign (${row.stats.failed_count} failed)`
                  : "Resend Campaign"
              }
            >
              <RotateCcw size={14} />
            </Button>
          )}
        </Can>
        {(row.status === "draft" ||
          row.status === "scheduled" ||
          row.status === "recurring") && (
          <Button
            variant="outline"
            size="sm"
            className="w-10 h-10 border-none text-red-500 hover:text-red-600 hover:bg-red-50 rounded-lg dark:hover:bg-red-500/10 transition-all shadow-xs"
            onClick={() => onDelete(row._id || (row as any).id)}
            title="Delete"
          >
            <Trash2 size={14} />
          </Button>
        )}
      </div>
    ),
  },
];
