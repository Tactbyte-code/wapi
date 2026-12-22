/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Badge } from "@/src/elements/ui/badge";
import { Button } from "@/src/elements/ui/button";
import { Card, CardContent } from "@/src/elements/ui/card";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { useDisconnectChannelMutation, useGetConnectedChannelsQuery } from "@/src/redux/api/channelsApi";
import { useAppSelector } from "@/src/redux/hooks";
import CommonHeader from "@/src/shared/CommonHeader";
import ConfirmModal from "@/src/shared/ConfirmModal";
import { useInstagramLogin } from "@/src/utils/hooks/useInstagramLogin";
import { ArrowRight, Link2Off, Loader2, RefreshCw, Copy, Globe, ShieldCheck, KeyRound } from "lucide-react";
import { ManualTokenConnectModal } from "./ManualTokenConnectModal";
import { useState } from "react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { CHANNEL_CONNECTION_DATA } from "@/src/data/ChannelConnectionInfo";
import ChannelConnectionGuide from "./ChannelConnectionGuide";
import { ImageBaseUrl } from "@/src/constants";

// Brand Icon Helpers
const InstagramIcon = () => (
  <svg className="w-7 h-7 text-[#E1306C]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
  </svg>
);

const InstagramConnect = () => {
  const { t } = useTranslation();
  const { selectedWorkspace } = useAppSelector((state: any) => state.workspace);
  const workspaceId = selectedWorkspace?._id;
  const { setting } = useAppSelector((state: any) => state.setting);

  const copyToClipboard = (text: string, title: string) => {
    navigator.clipboard.writeText(text);
    toast.success(t("copied_success", { title }));
  };

  const webhookUrl = setting?.instagram_webhook_url ? `${ImageBaseUrl ?? ""}/${setting.instagram_webhook_url}` : "";
  const verifyToken = setting?.instagram_webhook_verify_token || "";

  // Get connected channels status
  const { data: channelsData, isLoading: isLoadingChannels, refetch: refetchChannels, isFetching: isFetchingChannels } = useGetConnectedChannelsQuery(
    { workspace_id: workspaceId },
    { skip: !workspaceId }
  );

  // Instagram Login flow
  const { startLogin: startInstagramLogin, isConnecting: isConnectingInstagram } = useInstagramLogin(() => {
    refetchChannels();
  });

  // Disconnect state, mutation & helper
  const [disconnectId, setDisconnectId] = useState<string | null>(null);
  const [manualModalOpen, setManualModalOpen] = useState(false);
  const [disconnectChannel, { isLoading: isDisconnecting }] = useDisconnectChannelMutation();

  const handleDisconnectConfirm = async () => {
    if (!disconnectId) return;
    try {
      const response = await disconnectChannel(disconnectId).unwrap();
      if (response.success) {
        toast.success(response.message || "Channel disconnected successfully!");
        setDisconnectId(null);
        refetchChannels();
      } else {
        toast.error(response.error || "Failed to disconnect channel");
      }
    } catch (err: any) {
      toast.error(err?.data?.error || "An error occurred while disconnecting the channel");
    }
  };

  // Find connection IDs from backend response
  const instagramConn = channelsData?.data?.find((c: any) => c.platform === "instagram");
  const instagramConnectionId = instagramConn?._id;

  // Calculate connection status
  const isInstagramConnected = !!instagramConnectionId;

  // Header Refresh Button Content
  const rightContent = (
    <Button
      onClick={refetchChannels}
      variant="outline"
      className="h-11 px-4.5 gap-2 bg-white dark:bg-(--page-body-bg) border-slate-200 dark:border-none text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-amber-50 rounded-lg px-4.5! py-5 font-bold transition-all active:scale-95 shadow-sm"
      disabled={isLoadingChannels || isFetchingChannels}
    >
      <RefreshCw className={`w-4 h-4 text-slate-400 dark:text-amber-50 ${isLoadingChannels || isFetchingChannels ? "animate-spin text-primary" : ""}`} />
      <span>Refresh</span>
    </Button>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <CommonHeader
        title="Instagram Connect"
        description="Connect your Instagram professional profiles to reply to DMs, respond to comments, and automate conversations."
        rightContent={rightContent}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:sticky lg:top-32 lg:col-span-5 xl:col-span-5 space-y-6">
          {/* Instagram Card */}
          <Card className="overflow-hidden border border-slate-100 dark:border-(--card-border-color) hover:border-[var(--instagram)]/30 hover:shadow-xl hover:shadow-[var(--instagram)]/8 transition-all duration-300 rounded-lg flex flex-col justify-between h-full bg-gradient-to-br from-[var(--instagram)]/6 via-white/4 to-[var(--instagram)]/2 dark:from-[var(--instagram)]/10 dark:from-[#1877F2]/6 dark:to-(--card-color)">
            <CardContent className="sm:p-6 p-4 sm:pt-6 pt-4 flex flex-col h-full justify-between gap-6">
              <div className="space-y-6">
                {/* Card Top Branding & Status */}
                <div className="flex items-center justify-between">
                  <div className="relative flex items-center justify-center w-14 h-14 bg-[#E1306C]/10 rounded-2xl hover:scale-105 transition-transform duration-300">
                    <div className="absolute inset-0 bg-[#E1306C]/10 blur-md rounded-2xl opacity-70 group-hover:opacity-100 transition-opacity duration-300" />
                    <div className="relative">
                      <InstagramIcon />
                    </div>
                  </div>

                  {isInstagramConnected ? (
                    <Badge variant="success" className="px-3.5 py-1.5 gap-1.5 flex items-center bg-green-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 border border-green-100 dark:border-emerald-500/20 font-bold text-xs tracking-wider rounded-full">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      Connected
                    </Badge>
                  ) : (
                    <Badge variant="secondary" className="px-3.5 py-1.5 dark:bg-(--dark-body) flex items-center font-bold text-xs tracking-wider rounded-full border border-slate-100 dark:border-(--card-border-color)">
                      Not Connected
                    </Badge>
                  )}
                </div>

                {/* Title & Description */}
                <div className="space-y-2">
                  <h3 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
                    Instagram Account
                  </h3>
                  <p className="text-slate-500 dark:text-gray-400 text-sm leading-relaxed">
                    Connect your Instagram professional profiles to reply to DMs, respond to comments, and automate conversations.
                  </p>
                </div>
              </div>

              {/* Action Area */}
              <div className="flex items-center justify-end gap-2.5 mt-auto flex-wrap">
                <Button
                  onClick={() => setManualModalOpen(true)}
                  variant="outline"
                  className="h-11 px-3.5! font-bold text-xs border-pink-200 dark:border-pink-900/50 bg-pink-50/50 hover:bg-pink-100/50 dark:bg-pink-950/20 text-[#E1306C] dark:text-pink-400 rounded-lg flex items-center gap-1.5 active:scale-95 transition-all shadow-xs"
                  title="Connect directly using Linked Page Access Token without Meta App Review"
                >
                  <KeyRound size={14} />
                  <span>Connect with Token</span>
                </Button>
                {isInstagramConnected && instagramConnectionId && (
                  <Button
                    onClick={() => setDisconnectId(instagramConnectionId)}
                    disabled={isDisconnecting}
                    variant="outline"
                    size="icon"
                    className="h-11 w-11 flex items-center justify-center rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-(--card-color) text-slate-500 dark:text-slate-400 hover:text-red-600 hover:border-red-200 dark:hover:border-red-900 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all active:scale-95 shadow-sm shrink-0"
                    title="Disconnect Instagram Account"
                  >
                    {isDisconnecting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Link2Off className="w-4 h-4" />}
                  </Button>
                )}
                <Button
                  onClick={startInstagramLogin}
                  disabled={isConnectingInstagram || isInstagramConnected}
                  className="h-11 px-4.5! py-5 font-bold shadow-lg transition-all rounded-lg bg-gradient-to-r from-[#833AB4] via-[#FD1D1D] to-[#F56040] hover:opacity-90 text-white active:scale-95 group shadow-pink-500/20 flex items-center gap-2"
                >
                  {isConnectingInstagram ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Connecting...
                    </>
                  ) : isInstagramConnected ? (
                    <>Connected</>
                  ) : (
                    <>Connect <ArrowRight size={16} /></>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Webhook Configuration Card */}
          <Card className="border border-slate-200/60 dark:border-(--card-border-color) dark:bg-(--card-color) shadow-sm overflow-hidden rounded-xl">
            <CardContent className="sm:p-6 p-4 space-y-6 relative">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Globe className="w-5 h-5 text-primary" />
                  {t("instagram_webhook_controls", "Instagram Webhook")}
                </h3>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-slate-700 dark:text-slate-400">
                    {t("webhook_url", "Webhook URL")}
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      readOnly
                      value={webhookUrl}
                      placeholder="Not configured"
                      className="bg-gray-50/50 dark:bg-(--page-body-bg) border-gray-200 dark:border-(--card-border-color) text-slate-700 dark:text-slate-300 h-11 focus-visible:outline-none focus-visible:ring-0 font-mono text-[13px]"
                    />
                    <Button
                      variant="outline"
                      size="icon"
                      disabled={!webhookUrl}
                      className="shrink-0 h-11 w-11 border-gray-200 dark:border-(--card-border-color) text-gray-400 hover:text-primary hover:border-primary/30 transition-all bg-white dark:bg-(--card-color)"
                      onClick={() => copyToClipboard(webhookUrl, t("webhook_url", "Webhook URL"))}
                    >
                      <Copy size={18} />
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-slate-700 dark:text-slate-400">
                    {t("verification_token", "Verification Token")}
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      readOnly
                      value={verifyToken}
                      placeholder="Not configured"
                      className="bg-gray-50/50 dark:bg-(--page-body-bg) border-gray-200 dark:border-(--card-border-color) text-slate-700 dark:text-slate-300 h-11 focus-visible:outline-none focus-visible:ring-0 font-mono text-[13px]"
                    />
                    <Button
                      variant="outline"
                      size="icon"
                      disabled={!verifyToken}
                      className="shrink-0 h-11 w-11 border-gray-200 dark:border-(--card-border-color) text-gray-400 hover:text-primary hover:border-primary/30 transition-all bg-white dark:bg-(--card-color)"
                      onClick={() => copyToClipboard(verifyToken, t("verification_token", "Verification Token"))}
                    >
                      <Copy size={18} />
                    </Button>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-500/5 border border-amber-100 dark:border-amber-500/20 flex gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-500/10 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  </div>
                  <p className="text-[11px] text-amber-700 dark:text-amber-400/80 leading-relaxed">
                    {t("instagram_webhook_info_note", "Use these credentials to configure the Webhook section in your Meta App Settings. This allows it to receive real-time updates when users interact with your Instagram Business Account.")}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-7 xl:col-span-7">
          <ChannelConnectionGuide info={CHANNEL_CONNECTION_DATA.instagram} />
        </div>
      </div>

      {/* Manual Token Connect Modal */}
      <ManualTokenConnectModal
        isOpen={manualModalOpen}
        onClose={() => setManualModalOpen(false)}
        onSuccess={() => {
          refetchChannels();
        }}
        workspaceId={workspaceId}
        defaultPlatform="instagram"
      />

      {/* Common Confirm Disconnect Modal */}
      <ConfirmModal
        isOpen={!!disconnectId}
        onClose={() => setDisconnectId(null)}
        onConfirm={handleDisconnectConfirm}
        isLoading={isDisconnecting}
        title="Disconnect Channel"
        subtitle="Are you sure you want to disconnect this channel? This will remove all associated page synchronizations and active configurations."
        confirmText="Disconnect"
        cancelText="Cancel"
        variant="danger"
      />
    </div>
  );
};

export default InstagramConnect;
