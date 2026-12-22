"use client";

import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/src/elements/ui/dialog";
import { Button } from "@/src/elements/ui/button";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { Badge } from "@/src/elements/ui/badge";
import { Textarea } from "@/src/elements/ui/textarea";
import { WabaPhoneNumber } from "@/src/types/whatsapp";
import {
  useSendTestMessageMutation,
  useLazyCheck24hWindowQuery,
} from "@/src/redux/api/whatsappApi";
import { useGetTemplatesQuery } from "@/src/redux/api/templateApi";
import {
  Send,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Phone,
  MessageSquare,
  FileText,
  Loader2,
  Info,
  Clock,
  ExternalLink,
  QrCode,
  RefreshCw,
  Zap,
} from "lucide-react";
import { toast } from "sonner";

interface SendTestMessageModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedPhone: WabaPhoneNumber | null;
  allPhoneNumbers?: WabaPhoneNumber[];
  wabaId: string;
}

const SendTestMessageModal: React.FC<SendTestMessageModalProps> = ({
  isOpen,
  onClose,
  selectedPhone,
  allPhoneNumbers = [],
  wabaId,
}) => {
  const [recipient, setRecipient] = useState("");
  const [activeTab, setActiveTab] = useState<"quick" | "template">("quick");
  const [customText, setCustomText] = useState("");
  const [selectedTemplateName, setSelectedTemplateName] = useState("");
  const [showQr, setShowQr] = useState(false);

  const [result, setResult] = useState<{
    success: boolean;
    delivery_status?: "DELIVERED" | "QUEUED" | "FAILED";
    message: string;
    wamid?: string;
    details?: any;
  } | null>(null);

  const [activePhoneId, setActivePhoneId] = useState<string>("");

  useEffect(() => {
    if (selectedPhone) {
      setActivePhoneId(selectedPhone.id || selectedPhone.phone_number_id);
    } else if (allPhoneNumbers.length > 0) {
      setActivePhoneId(allPhoneNumbers[0].id || allPhoneNumbers[0].phone_number_id);
    }
  }, [selectedPhone, allPhoneNumbers]);

  useEffect(() => {
    if (isOpen) {
      setResult(null);
    }
  }, [isOpen]);

  const [sendTestMessage, { isLoading: isSending }] = useSendTestMessageMutation();
  const [triggerCheck24h, { data: windowData, isFetching: isCheckingWindow }] =
    useLazyCheck24hWindowQuery();

  const { data: templatesRes } = useGetTemplatesQuery(
    { waba_id: wabaId },
    { skip: !wabaId || !isOpen }
  );

  const templatesList = Array.isArray(templatesRes?.data)
    ? templatesRes.data.filter((t: any) => (t.status || "").toLowerCase() === "approved")
    : [];

  const currentPhoneObj =
    allPhoneNumbers.find((p) => (p.id || p.phone_number_id) === activePhoneId) ||
    selectedPhone;

  const isPhoneNotVerified =
    currentPhoneObj?.code_verification_status === "NOT_VERIFIED";

  // Check 24-hour window whenever recipient reaches a valid 10+ digit number
  useEffect(() => {
    const clean = recipient.replace(/[^\d]/g, "");
    if (clean.length >= 10 && activePhoneId && isOpen) {
      triggerCheck24h({
        phoneNumberId: activePhoneId,
        recipientPhone: clean,
      });
    }
  }, [recipient, activePhoneId, isOpen, triggerCheck24h]);

  const handleRefreshWindow = () => {
    const clean = recipient.replace(/[^\d]/g, "");
    if (clean.length >= 10 && activePhoneId) {
      triggerCheck24h({
        phoneNumberId: activePhoneId,
        recipientPhone: clean,
      });
      toast.info("Checking real-time 24h window status...");
    } else {
      toast.error("Please enter a valid recipient phone number first");
    }
  };

  const businessClean = currentPhoneObj?.display_phone_number
    ? String(currentPhoneObj.display_phone_number).replace(/[^\d]/g, "")
    : "";

  const waSayHiLink = businessClean
    ? `https://wa.me/${businessClean}?text=${encodeURIComponent("Hi! Testing WhatsApp connection.")}`
    : "";

  const qrImageUrl = waSayHiLink
    ? `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(waSayHiLink)}&margin=4`
    : "";

  const handleSend = async () => {
    if (!recipient.trim()) {
      toast.error("Please enter a valid recipient phone number");
      return;
    }

    setResult(null);

    try {
      const payload: any = {
        phoneNumberId: activePhoneId,
        recipientPhone: recipient.trim(),
      };

      if (activeTab === "template" && selectedTemplateName) {
        payload.templateName = selectedTemplateName;
      } else if (customText.trim()) {
        payload.messageText = customText.trim();
      }

      const res = await sendTestMessage(payload).unwrap();

      if (res.success) {
        if (res.delivery_status === "DELIVERED") {
          toast.success("Test message delivered to recipient WhatsApp!");
          setResult({
            success: true,
            delivery_status: "DELIVERED",
            message: res.message || "Message delivered to recipient handset!",
            wamid: res.data?.message_id,
          });
        } else {
          toast.info("Message accepted by Meta Cloud API queue");
          setResult({
            success: true,
            delivery_status: "QUEUED",
            message:
              res.message ||
              "Message accepted by Meta Cloud API and queued. Waiting for recipient device delivery.",
            wamid: res.data?.message_id,
          });
        }
      } else {
        toast.error(res.error || res.message || "Delivery rejected by Meta");
        setResult({
          success: false,
          delivery_status: "FAILED",
          message: res.error || res.message || "Delivery rejected by Meta",
          wamid: res.data?.message_id,
        });
      }
    } catch (err: any) {
      const errMsg =
        err?.data?.error ||
        err?.data?.message ||
        err?.message ||
        "Failed to send test message";
      toast.error(errMsg);
      setResult({
        success: false,
        delivery_status: "FAILED",
        message: errMsg,
        wamid: err?.data?.data?.message_id,
        details: err?.data?.details,
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={!isSending ? onClose : undefined}>
      <DialogContent className="sm:max-w-lg! max-w-[calc(100%-2rem)] p-0 border border-slate-200 dark:border-slate-800 dark:bg-(--card-color) rounded-2xl overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 p-5 sm:p-6 text-white">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-white/15 backdrop-blur-md shrink-0">
              <Send className="size-5 text-white" />
            </div>
            <div>
              <DialogTitle className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
                <span>1-Click Send Test Message</span>
                <span className="text-[10px] font-semibold bg-white/20 px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Live Diagnostic
                </span>
              </DialogTitle>
              <DialogDescription className="text-emerald-100 text-xs mt-0.5">
                Real-time delivery verification with 24-Hour Window Activator.
              </DialogDescription>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Sender Phone Card */}
          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                Sender Business Number
              </span>
              <Badge variant="outline" className="border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 text-[10px] font-semibold">
                Cloud API Active
              </Badge>
            </div>

            <div className="flex items-center gap-3">
              <div className="size-9 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-bold text-xs shrink-0">
                WA
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                  {currentPhoneObj?.verified_name || "WhatsApp Business"}
                </div>
                <div className="text-xs text-slate-500">
                  {currentPhoneObj?.display_phone_number || "Default Active Number"}
                </div>
              </div>
            </div>
          </div>

          {/* Recipient Input */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Recipient Phone Number (To)
            </Label>
            <div className="relative">
              <Phone className="size-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input
                type="tel"
                placeholder="e.g. 918597672318 (Country code + Phone)"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                className="pl-10 h-10.5 text-sm rounded-xl border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* 24-HOUR WINDOW ACTIVATOR CARD */}
          <div className="rounded-xl border border-blue-500/20 bg-gradient-to-br from-blue-50/80 via-indigo-50/40 to-white dark:from-blue-950/25 dark:via-indigo-950/15 dark:to-transparent p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
                  <Clock className="size-4" />
                </div>
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  24-Hour Customer Window Status
                </span>
              </div>

              {windowData?.isOpen ? (
                <Badge className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-semibold gap-1">
                  <span className="size-1.5 rounded-full bg-white animate-pulse" />
                  Active ({windowData.remainingHours}h {windowData.remainingMinutes}m)
                </Badge>
              ) : (
                <Badge variant="outline" className="border-amber-300 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 text-[10px] font-semibold gap-1">
                  <AlertTriangle className="size-3" />
                  Closed
                </Badge>
              )}
            </div>

            {windowData?.isOpen ? (
              <div className="text-xs text-emerald-800 dark:text-emerald-300 bg-emerald-50/80 dark:bg-emerald-950/40 p-2.5 rounded-lg border border-emerald-200/80 dark:border-emerald-900/40 flex items-start gap-2">
                <CheckCircle2 className="size-4 shrink-0 text-emerald-600 mt-0.5" />
                <span>
                  <strong>Window Active:</strong> Recipient has messaged this business number recently. Free-form Quick Text is <strong>guaranteed to deliver</strong> without needing templates!
                </span>
              </div>
            ) : (
              <div className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                <p className="leading-relaxed text-[11px]">
                  Newly onboarded numbers have no open conversations. Send a quick <strong>"Hi"</strong> from your phone to unlock 2-way live messaging instantly!
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {waSayHiLink && (
                    <a
                      href={waSayHiLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 h-8.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-all shadow-xs"
                    >
                      <Zap className="size-3.5 fill-white" />
                      <span>1-Click Say 'Hi' in WhatsApp</span>
                      <ExternalLink className="size-3 opacity-75" />
                    </a>
                  )}

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowQr(!showQr)}
                    className="h-8.5 text-xs border-slate-300 dark:border-slate-700 gap-1.5"
                  >
                    <QrCode className="size-3.5 text-slate-600 dark:text-slate-300" />
                    <span>{showQr ? "Hide QR Code" : "Scan Mobile QR"}</span>
                  </Button>

                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={isCheckingWindow}
                    onClick={handleRefreshWindow}
                    className="h-8.5 px-2.5 text-xs text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/50 gap-1"
                    title="Refresh 24h window status"
                  >
                    <RefreshCw className={`size-3.5 ${isCheckingWindow ? "animate-spin" : ""}`} />
                    <span>Verify</span>
                  </Button>
                </div>

                {/* Optional QR Code View */}
                {showQr && qrImageUrl && (
                  <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center gap-2 animate-in fade-in-50">
                    <img
                      src={qrImageUrl}
                      alt="Scan to Say Hi"
                      className="size-36 rounded-lg border border-slate-100 dark:border-slate-800"
                    />
                    <p className="text-[10px] text-slate-500 font-medium">
                      Scan with your phone camera or WhatsApp to send "Hi"
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Message Type Tabs */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Message Content
              </Label>
              <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg text-xs">
                <button
                  type="button"
                  onClick={() => setActiveTab("quick")}
                  className={`px-3 py-1 rounded-md font-medium transition-all ${
                    activeTab === "quick"
                      ? "bg-white dark:bg-(--card-color) text-slate-900 dark:text-white shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                  }`}
                >
                  Quick Test Text
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("template")}
                  className={`px-3 py-1 rounded-md font-medium transition-all ${
                    activeTab === "template"
                      ? "bg-white dark:bg-(--card-color) text-slate-900 dark:text-white shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                  }`}
                >
                  Approved Template
                </button>
              </div>
            </div>

            {activeTab === "quick" ? (
              <div className="space-y-1.5">
                <Textarea
                  rows={2}
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  placeholder={`🧪 Test message from ${currentPhoneObj?.verified_name || "WhatsApp Business"}. Connection verified!`}
                  className="text-xs rounded-xl border-slate-200 dark:border-slate-800 resize-none font-sans"
                />
              </div>
            ) : (
              <div className="space-y-1.5">
                {templatesList.length > 0 ? (
                  <select
                    value={selectedTemplateName}
                    onChange={(e) => setSelectedTemplateName(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-(--card-color) text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="">-- Select an Approved Template --</option>
                    {templatesList.map((tpl: any) => (
                      <option key={tpl._id || tpl.name} value={tpl.name}>
                        {tpl.name} ({tpl.category || "UTILITY"})
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="p-3 rounded-xl border border-amber-200 bg-amber-50 dark:bg-amber-950/20 text-amber-800 dark:text-amber-300 text-xs flex items-start gap-2">
                    <AlertTriangle className="size-4 shrink-0 mt-0.5" />
                    <span>No approved templates in this WABA. Use the "Say Hi" activator button above to open the 24h window for Quick Text!</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Real-Time Result Alert / Diagnostic Feedback */}
          {result && (
            <div
              className={`p-4 rounded-xl border text-xs space-y-2 transition-all animate-in fade-in-50 ${
                !result.success || result.delivery_status === "FAILED"
                  ? "bg-rose-50/90 border-rose-200 dark:bg-rose-950/40 dark:border-rose-800 text-rose-900 dark:text-rose-200"
                  : result.delivery_status === "DELIVERED"
                  ? "bg-emerald-50/90 border-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200"
                  : "bg-blue-50/90 border-blue-200 dark:bg-blue-950/40 dark:border-blue-800 text-blue-900 dark:text-blue-200"
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-sm">
                {!result.success || result.delivery_status === "FAILED" ? (
                  <>
                    <AlertTriangle className="size-4.5 text-rose-600 dark:text-rose-400 shrink-0" />
                    <span>Delivery Failed / Rejected by Meta</span>
                  </>
                ) : result.delivery_status === "DELIVERED" ? (
                  <>
                    <CheckCircle2 className="size-4.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>Message Delivered to Recipient WhatsApp Handset!</span>
                  </>
                ) : (
                  <>
                    <Info className="size-4.5 text-blue-600 dark:text-blue-400 shrink-0" />
                    <span>Accepted by Meta Cloud API (Queued)</span>
                  </>
                )}
              </div>
              <p className="leading-relaxed font-medium">{result.message}</p>
              {result.wamid && (
                <div className="pt-1.5 border-t border-slate-200/50 dark:border-slate-800/50 font-mono text-[11px] opacity-80 break-all">
                  Meta Message ID: {result.wamid}
                </div>
              )}
            </div>
          )}
        </div>

        <DialogFooter className="p-4 px-6 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
          <Button
            variant="ghost"
            onClick={onClose}
            disabled={isSending}
            className="rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-200/50"
          >
            Close
          </Button>
          <Button
            onClick={handleSend}
            disabled={isSending || !recipient.trim()}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl px-5 h-10 shadow-sm transition-all active:scale-95 disabled:opacity-50 flex items-center gap-2"
          >
            {isSending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Verifying Meta Delivery...
              </>
            ) : (
              <>
                <Send className="size-4" />
                Send Test Now
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default SendTestMessageModal;
