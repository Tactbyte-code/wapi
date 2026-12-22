import React from "react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/src/elements/ui/alert-dialog";
import { Button } from "@/src/elements/ui/button";
import { RotateCcw, AlertTriangle, Users, AlertCircle } from "lucide-react";

interface ResendCampaignModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (failedOnly: boolean) => void;
  isLoading: boolean;
  campaignName?: string;
  totalRecipients?: number;
  failedCount?: number;
}

export const ResendCampaignModal: React.FC<ResendCampaignModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  isLoading,
  campaignName = "Campaign",
  totalRecipients = 0,
  failedCount = 0,
}) => {
  const hasFailed = failedCount > 0;

  return (
    <AlertDialog open={isOpen} onOpenChange={!isLoading ? onClose : undefined}>
      <AlertDialogContent className="sm:max-w-md! max-w-[calc(100%-2rem)] border-none dark:bg-landing-card-dark overflow-visible rounded-xl shadow-2xl">
        <div className="flex justify-center absolute -top-10 left-1/2 -translate-x-1/2 z-50">
          <div className="bg-blue-100 dark:bg-blue-950/50 rounded-full p-4 w-15 h-15 flex items-center justify-center shadow-lg border-2 border-white dark:border-slate-800">
            <RotateCcw className="text-blue-600 dark:text-blue-400 w-8 h-8" />
          </div>
        </div>

        <div className="p-0 max-h-[85dvh] overflow-y-auto custom-scrollbar">
          <AlertDialogHeader className="text-center space-y-3 relative mt-6">
            <AlertDialogTitle className="text-xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
              Resend Campaign
            </AlertDialogTitle>
            <AlertDialogDescription className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed mx-auto max-w-sm">
              Choose how you would like to resend <span className="font-semibold text-gray-900 dark:text-gray-200">"{campaignName}"</span>:
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="my-5 space-y-3 px-1">
            {hasFailed && (
              <div
                onClick={() => !isLoading && onConfirm(true)}
                className="group relative flex items-center justify-between p-4 rounded-xl border-2 border-amber-500/40 bg-amber-500/5 hover:bg-amber-500/10 dark:border-amber-500/30 dark:bg-amber-500/10 cursor-pointer transition-all active:scale-[0.99]"
              >
                <div className="flex items-start gap-3.5">
                  <div className="p-2.5 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 shrink-0">
                    <AlertTriangle size={20} />
                  </div>
                  <div>
                    <div className="font-bold text-sm text-gray-900 dark:text-gray-100 flex items-center gap-2">
                      Resend to Failed Only
                      <span className="text-[11px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-500 text-white">
                        Recommended
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">
                      Retry sending only to the <span className="font-bold text-amber-600 dark:text-amber-400">{failedCount}</span> numbers that failed.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div
              onClick={() => !isLoading && onConfirm(false)}
              className="group relative flex items-center justify-between p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50/70 hover:bg-gray-100/70 dark:bg-white/5 dark:hover:bg-white/10 cursor-pointer transition-all active:scale-[0.99]"
            >
              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-lg bg-blue-500/15 text-blue-600 dark:text-blue-400 shrink-0">
                  <Users size={20} />
                </div>
                <div>
                  <div className="font-bold text-sm text-gray-900 dark:text-gray-100">
                    Resend to All Recipients
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    Duplicate and resend to all {totalRecipients > 0 ? totalRecipients : "original"} recipients.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <AlertDialogFooter className="flex justify-end gap-3 mt-4">
            <Button
              onClick={onClose}
              disabled={isLoading}
              variant="outline"
              className="w-full sm:w-auto px-5 h-10 rounded-lg font-semibold"
            >
              Cancel
            </Button>
          </AlertDialogFooter>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
};
