import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/src/elements/ui/dialog";
import { Button } from "@/src/elements/ui/button";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { KeyRound, ExternalLink, Loader2, CheckCircle2, ChevronDown, ChevronUp, ShieldCheck, Sparkles, AlertCircle } from "lucide-react";
import { useConnectManualFacebookMutation } from "@/src/redux/api/facebookApi";
import { toast } from "sonner";

interface ManualTokenConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  workspaceId?: string;
  defaultPlatform?: "facebook" | "instagram";
}

export const ManualTokenConnectModal: React.FC<ManualTokenConnectModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  workspaceId,
  defaultPlatform = "facebook",
}) => {
  const [pageId, setPageId] = useState("");
  const [token, setToken] = useState("");
  const [showGuide, setShowGuide] = useState(true);
  const [connectManual, { isLoading }] = useConnectManualFacebookMutation();

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token.trim()) {
      toast.error("Please enter a valid Page Access Token");
      return;
    }

    try {
      const response = await connectManual({
        page_id: pageId.trim() || undefined,
        page_access_token: token.trim(),
        workspace_id: workspaceId,
      }).unwrap();

      toast.success(response.message || "Connected successfully!");
      setToken("");
      setPageId("");
      onSuccess();
      onClose();
    } catch (error: any) {
      toast.error(
        error?.data?.error ||
          error?.data?.message ||
          "Failed to connect. Please check your Page Token.",
      );
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={!isLoading ? onClose : undefined}>
      <DialogContent className="sm:max-w-xl max-w-[calc(100%-2rem)] max-h-[90vh] overflow-y-auto border-none dark:bg-landing-card-dark rounded-2xl shadow-2xl p-6">
        <DialogHeader className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-500/10 text-[#1877F2] dark:text-blue-400">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <DialogTitle className="text-lg font-bold text-gray-900 dark:text-gray-100">
                Connect via Access Token
              </DialogTitle>
              <DialogDescription className="text-xs text-gray-500 dark:text-gray-400">
                Directly connect Facebook & Instagram channels for automation and instant chat
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Permissions & Token Guide Accordion */}
        <div className="rounded-xl border border-blue-500/20 bg-blue-50/50 dark:bg-blue-950/20 p-3.5 space-y-2.5">
          <button
            type="button"
            onClick={() => setShowGuide(!showGuide)}
            className="w-full flex items-center justify-between text-left text-xs font-bold text-blue-700 dark:text-blue-300 hover:text-blue-800 transition-colors"
          >
            <span className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-primary" />
              <span>Required Permissions Checklist (Meta 2025/2026)</span>
            </span>
            {showGuide ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          {showGuide && (
            <div className="space-y-3 pt-2 border-t border-blue-200/50 dark:border-blue-900/40 text-xs">
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                  1. Check these permissions when generating your token:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <code className="bg-white dark:bg-slate-800 text-primary px-2 py-0.5 rounded border border-blue-200 dark:border-slate-700 font-mono text-[11px] font-bold">pages_show_list</code>
                  <code className="bg-white dark:bg-slate-800 text-primary px-2 py-0.5 rounded border border-blue-200 dark:border-slate-700 font-mono text-[11px] font-bold">pages_read_engagement</code>
                  <code className="bg-white dark:bg-slate-800 text-primary px-2 py-0.5 rounded border border-blue-200 dark:border-slate-700 font-mono text-[11px] font-bold">pages_manage_posts</code>
                  <code className="bg-white dark:bg-slate-800 text-primary px-2 py-0.5 rounded border border-blue-200 dark:border-slate-700 font-mono text-[11px] font-bold">pages_manage_metadata</code>
                  <code className="bg-white dark:bg-slate-800 text-primary px-2 py-0.5 rounded border border-blue-200 dark:border-slate-700 font-mono text-[11px] font-bold">pages_messaging</code>
                  <code className="bg-white dark:bg-slate-800 text-[#E1306C] px-2 py-0.5 rounded border border-pink-200 dark:border-slate-700 font-mono text-[11px] font-bold">instagram_business_manage_messages</code>
                  <code className="bg-white dark:bg-slate-800 text-[#E1306C] px-2 py-0.5 rounded border border-pink-200 dark:border-slate-700 font-mono text-[11px] font-bold">instagram_business_manage_comments</code>
                  <code className="bg-white dark:bg-slate-800 text-[#E1306C] px-2 py-0.5 rounded border border-pink-200 dark:border-slate-700 font-mono text-[11px] font-bold">instagram_business_basic</code>
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 italic">
                  * Note: In some Meta dashboards, Instagram permissions appear without `_business_` (e.g. `instagram_manage_messages`). Both work identically.
                </p>
              </div>

              <div className="space-y-1 text-slate-600 dark:text-slate-300">
                <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                  2. Permanent Token (Recommended):
                </span>
                <p className="text-[11px] leading-relaxed">
                  In <a href="https://business.facebook.com/settings/system-users" target="_blank" rel="noopener noreferrer" className="text-primary font-bold underline inline-flex items-center gap-0.5">Meta Business Suite &gt; System Users <ExternalLink size={10} /></a>, click <strong>Assign Assets</strong> &gt; give your Facebook Page <strong>Full Control</strong>, then click <strong>Generate New Token</strong> with Expiry: <strong>Never</strong>.
                </p>
              </div>

              <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-900/40 flex items-start gap-2 text-amber-800 dark:text-amber-300 text-[11px]">
                <AlertCircle size={14} className="shrink-0 mt-0.5 text-amber-600" />
                <span>
                  <strong>Instagram App Setting:</strong> Inside Instagram mobile app &gt; Settings &gt; Messages and story replies &gt; Message controls &gt; turn <strong>ON</strong> <em>'Allow access to messages'</em>.
                </span>
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleConnect} className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="token" className="text-xs font-bold text-gray-700 dark:text-gray-300">
              Page / System User Access Token <span className="text-red-500">*</span>
            </Label>
            <Input
              id="token"
              type="password"
              placeholder="EAAViN..."
              value={token}
              onChange={(e) => setToken(e.target.value)}
              className="h-10 text-xs font-mono"
              required
              disabled={isLoading}
            />
            <p className="text-[11px] text-gray-500 dark:text-gray-400">
              Paste the Page Access Token or System User Token from Meta Business Suite / Graph API Explorer.
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pageId" className="text-xs font-bold text-gray-700 dark:text-gray-300">
              Page ID <span className="text-xs text-gray-400 font-normal">(Optional)</span>
            </Label>
            <Input
              id="pageId"
              type="text"
              placeholder="e.g. 10482910482910"
              value={pageId}
              onChange={(e) => setPageId(e.target.value)}
              className="h-10 text-xs font-mono"
              disabled={isLoading}
            />
            <p className="text-[11px] text-gray-500 dark:text-gray-400">
              If left blank, the Page ID will be automatically detected from the token.
            </p>
          </div>

          <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-3 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-blue-600 dark:text-blue-400">
              <CheckCircle2 size={14} />
              <span>Facebook & Instagram Both Auto-Connected</span>
            </div>
            <p className="text-[11px] text-gray-600 dark:text-gray-400 leading-relaxed">
              If your Facebook Page has a linked Instagram Business account, our system automatically links both channels for automated DMs, comments, and posts.
            </p>
          </div>

          <DialogFooter className="gap-2 sm:gap-0 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
              className="h-10 px-4 text-xs font-semibold"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading || !token.trim()}
              className="h-10 px-5 text-xs font-bold bg-[#1877F2] hover:bg-[#166fe5] text-white"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> Connecting...
                </>
              ) : (
                "Verify & Connect"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};