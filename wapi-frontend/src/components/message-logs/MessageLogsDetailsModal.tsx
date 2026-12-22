/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState } from "react";
import { Button } from "@/src/elements/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/src/elements/ui/dialog";
import { MessageLogsDetailsModalProps } from "@/src/types/messageLogs";
import {
  Calendar,
  MessageSquare,
  Smartphone,
  Sparkles,
  XCircle,
  ExternalLink,
  Phone,
  CornerDownLeft,
  FileText,
  Download,
  Check,
  CheckCheck,
  Clock,
  AlertCircle,
  Maximize2,
  Tag as TagIcon,
  X,
} from "lucide-react";
import {
  getDirectionBadge,
  getPlatformBadge,
  getStatusBadge,
} from "./MessageLogsBadges";
import { WhatsAppFormattedMessage } from "@/src/utils/whatsappFormatter";
import { getResolvedImageUrl } from "@/src/utils/image";

export const MessageLogsDetailsModal: React.FC<
  MessageLogsDetailsModalProps
> = ({ selectedMessage, onClose }) => {
  const [fullscreenImage, setFullscreenImage] = useState<string | null>(null);

  const rawContent = selectedMessage?.content;
  const content = typeof rawContent === "string"
    ? rawContent
    : typeof rawContent === "object" && rawContent !== null
      ? JSON.stringify(rawContent, null, 2)
      : String(rawContent || "");

  let mediaUrl: string | null = null;
  if (selectedMessage?.media_url) {
    try {
      mediaUrl = getResolvedImageUrl(selectedMessage.media_url);
    } catch {
      mediaUrl = selectedMessage.media_url;
    }
  }

  const mediaType = String(selectedMessage?.media_type || "").toLowerCase();
  const headerText = typeof selectedMessage?.header_text === "string" ? selectedMessage.header_text : null;
  const footerText = typeof selectedMessage?.footer_text === "string" ? selectedMessage.footer_text : null;
  const buttons: any[] = Array.isArray(selectedMessage?.buttons) ? selectedMessage.buttons : [];
  const variables: Record<string, any> =
    selectedMessage?.variables && typeof selectedMessage.variables === "object"
      ? selectedMessage.variables
      : {};
  const variableEntries = Object.entries(variables);

  // Check media category
  const isImage = mediaType === "image" || (mediaUrl ? /\.(jpg|jpeg|png|webp|gif)(\?.*)?$/i.test(mediaUrl) : false);
  const isVideo = mediaType === "video" || (mediaUrl ? /\.(mp4|mkv|mov|webm|avi)(\?.*)?$/i.test(mediaUrl) : false);
  const isAudio = mediaType === "audio" || (mediaUrl ? /\.(mp3|ogg|wav|aac|m4a)(\?.*)?$/i.test(mediaUrl) : false);
  const isDoc = mediaType === "document" || (!isImage && !isVideo && !isAudio && !!mediaUrl);

  const formatTime = (dateStr?: string) => {
    if (!dateStr) return "";
    try {
      const d = new Date(dateStr);
      return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch {
      return "";
    }
  };

  const renderStatusTick = (status?: string) => {
    switch (status) {
      case "read":
        return <CheckCheck size={15} className="text-[#53bdeb]" title="Read" />;
      case "delivered":
        return <CheckCheck size={15} className="text-slate-400" title="Delivered" />;
      case "sent":
        return <Check size={15} className="text-slate-400" title="Sent" />;
      case "failed":
        return <AlertCircle size={14} className="text-red-500" title="Failed" />;
      default:
        return <Clock size={13} className="text-slate-400" title="Pending" />;
    }
  };

  return (
    <>
      <Dialog
        open={!!selectedMessage}
        onOpenChange={(open) => !open && onClose()}
      >
        <DialogContent className="sm:max-w-2xl! max-w-[calc(100%-2rem)]! max-h-[92vh]! no-scrollbar p-0! overflow-auto border-none bg-white dark:bg-(--card-color) rounded-2xl shadow-2xl">
          {/* Header */}
          <DialogHeader className="sm:px-6 px-4 pt-6 pb-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Sparkles size={20} />
              </div>
              <div className="text-left rtl:text-right">
                <DialogTitle className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  Message Details
                </DialogTitle>
                <DialogDescription className="text-xs sm:text-sm text-slate-400 font-medium">
                  Actual dispatched WhatsApp message and recipient status
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          {selectedMessage && (
            <div className="sm:px-6 px-4 py-4 space-y-5 max-h-[74vh] overflow-y-auto no-scrollbar">
              {/* Recipient Details & Badges */}
              <div className="p-4 bg-slate-50 dark:bg-(--page-body-bg) rounded-xl border border-slate-100 dark:border-(--card-border-color) space-y-3">
                <div className="flex flex-wrap justify-between items-center gap-2">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Recipient Details
                  </span>
                  <div className="flex items-center gap-2">
                    {getPlatformBadge(selectedMessage.platform)}
                    {getDirectionBadge(selectedMessage.direction)}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400 font-bold text-base">
                    {selectedMessage.contact ? (
                      selectedMessage.contact.charAt(0).toUpperCase()
                    ) : (
                      <Smartphone size={18} />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-slate-800 dark:text-slate-200 truncate">
                      {selectedMessage.contact || "Unknown Contact"}
                    </h4>
                    <p className="text-sm font-semibold text-slate-500 font-mono">
                      {selectedMessage.phone_number}
                    </p>
                  </div>
                  <div>
                    {getStatusBadge(selectedMessage.status, selectedMessage.error)}
                  </div>
                </div>

                {selectedMessage.template_name && (
                  <div className="pt-2 border-t border-slate-200/60 dark:border-(--card-border-color) flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <TagIcon size={12} className="text-emerald-500" />
                    <span>Template:</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300 font-mono">
                      {selectedMessage.template_name}
                    </span>
                  </div>
                )}
              </div>

              {/* Actual Sent WhatsApp Message Bubble */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <MessageSquare size={13} className="text-emerald-500" />
                    Actual Message Sent
                  </span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/50">
                    Live Rendered
                  </span>
                </div>

                {/* WhatsApp Chat Container */}
                <div 
                  className="rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-inner relative overflow-hidden"
                  style={{
                    backgroundColor: "#e5ddd5",
                    backgroundImage: "radial-gradient(#00000008 1px, transparent 1px)",
                    backgroundSize: "16px 16px"
                  }}
                >
                  <div className="flex flex-col items-end">
                    {/* Chat Bubble */}
                    <div 
                      className="max-w-[94%] sm:max-w-[85%] rounded-2xl p-3.5 shadow-md relative"
                      style={{
                        backgroundColor: "#dcf8c6",
                        color: "#111b21",
                      }}
                    >
                      {/* Media Preview inside Bubble */}
                      {mediaUrl && (
                        <div className="mb-2.5 rounded-xl overflow-hidden bg-black/5 border border-black/5">
                          {isImage && (
                            <div className="relative group">
                              <img
                                src={mediaUrl}
                                alt="Attachment"
                                className="w-full max-h-72 object-contain bg-black/10 rounded-lg cursor-pointer"
                                onClick={() => setFullscreenImage(mediaUrl)}
                              />
                              <button
                                type="button"
                                onClick={() => setFullscreenImage(mediaUrl)}
                                className="absolute top-2 right-2 p-1.5 rounded-md bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                                title="Open full size"
                              >
                                <Maximize2 size={14} />
                              </button>
                            </div>
                          )}

                          {isVideo && (
                            <video
                              src={mediaUrl}
                              controls
                              className="w-full max-h-72 rounded-lg bg-black"
                            />
                          )}

                          {isAudio && (
                            <div className="p-2">
                              <audio src={mediaUrl} controls className="w-full" />
                            </div>
                          )}

                          {isDoc && (
                            <div className="flex items-center gap-3 p-3 bg-white/80 rounded-lg">
                              <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                                <FileText size={20} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-bold text-slate-800 truncate">
                                  Document Attachment
                                </p>
                                <span className="text-[11px] text-slate-500">
                                  Click to download
                                </span>
                              </div>
                              <a
                                href={mediaUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                download
                                className="p-2 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                              >
                                <Download size={16} />
                              </a>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Header Text */}
                      {headerText && (
                        <div className="mb-2 font-bold text-[14.5px] text-slate-900 border-b border-black/5 pb-1">
                          <WhatsAppFormattedMessage text={headerText} isHeader={true} />
                        </div>
                      )}

                      {/* Message Body Text */}
                      <div className="text-[13.5px] leading-relaxed text-slate-900 font-normal">
                        <WhatsAppFormattedMessage text={content} />
                      </div>

                      {/* Footer Text */}
                      {footerText && (
                        <div className="mt-2 pt-1 text-[11px] text-slate-600 italic">
                          {footerText}
                        </div>
                      )}

                      {/* Bubble Timestamp and Status Tick */}
                      <div className="flex items-center justify-end gap-1.5 mt-2 pt-1 text-[11px] text-slate-600 select-none">
                        <span>{formatTime(selectedMessage.sent_at)}</span>
                        {renderStatusTick(selectedMessage.status)}
                      </div>
                    </div>

                    {/* WhatsApp Interactive Action Buttons */}
                    {buttons.length > 0 && (
                      <div className="w-full max-w-[94%] sm:max-w-[85%] mt-1.5 space-y-1">
                        {buttons.map((btn: any, idx: number) => {
                          const btnType = (btn.type || "").toUpperCase();
                          const isUrl = btnType === "URL" || btnType === "CTA_URL" || !!btn.url;
                          const isPhone = btnType === "PHONE_NUMBER" || btnType === "VOICE_CALL" || !!btn.phone_number;

                          if (isUrl && btn.url) {
                            return (
                              <a
                                key={idx}
                                href={btn.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-white shadow-sm hover:bg-slate-50 border border-slate-200/80 text-[#00a884] font-semibold text-xs transition-colors"
                              >
                                <ExternalLink size={13} />
                                <span>{btn.text || "Visit Website"}</span>
                              </a>
                            );
                          }

                          if (isPhone && btn.phone_number) {
                            return (
                              <a
                                key={idx}
                                href={`tel:${btn.phone_number}`}
                                className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-white shadow-sm hover:bg-slate-50 border border-slate-200/80 text-[#00a884] font-semibold text-xs transition-colors"
                              >
                                <Phone size={13} />
                                <span>{btn.text || "Call"}</span>
                              </a>
                            );
                          }

                          return (
                            <div
                              key={idx}
                              className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-white shadow-sm border border-slate-200/80 text-[#00a884] font-semibold text-xs"
                            >
                              <CornerDownLeft size={13} />
                              <span>{btn.text || "Reply"}</span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Variables Injected Card */}
              {variableEntries.length > 0 && (
                <div className="p-4 bg-emerald-500/5 dark:bg-emerald-950/20 rounded-xl border border-emerald-500/20 space-y-2.5">
                  <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles size={13} />
                    Variables Substituted in this Message ({variableEntries.length})
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {variableEntries.map(([key, val]) => (
                      <div
                        key={key}
                        className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-(--page-body-bg) border border-emerald-500/15 text-xs shadow-2xs"
                      >
                        <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                          {`{{${key}}}`}
                        </span>
                        <span className="font-medium text-slate-700 dark:text-slate-200 truncate max-w-[150px]" title={String(val)}>
                          {String(val)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Error Report if failed */}
              {selectedMessage.error && (
                <div className="p-4 bg-red-500/5 border border-red-500/15 rounded-xl space-y-1.5">
                  <span className="text-xs font-bold text-red-500 flex items-center gap-1.5">
                    <XCircle size={14} /> Error Report
                  </span>
                  <p className="text-xs font-mono font-semibold text-red-600 dark:text-red-400 break-words">
                    {selectedMessage.error}
                  </p>
                </div>
              )}

              {/* Delivery & Timestamp Meta */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-400 border-t border-slate-100 dark:border-(--card-border-color) pt-4">
                <div className="flex items-center gap-1.5">
                  <Calendar size={13} />
                  <span>
                    Dispatched: {new Date(selectedMessage.sent_at).toLocaleString()}
                  </span>
                </div>
                <div className="text-slate-400 capitalize">
                  Provider: <span className="font-mono text-slate-600 dark:text-slate-300">{selectedMessage.provider || "Meta API"}</span>
                </div>
              </div>
            </div>
          )}

          {/* Modal Actions */}
          <div className="sm:px-6 px-4 py-4 bg-slate-50 dark:bg-(--card-color) flex justify-end gap-2 border-t border-slate-100 dark:border-(--card-border-color)">
            <Button
              onClick={onClose}
              className="px-5! py-2 text-sm font-bold text-slate-600 hover:text-white dark:text-slate-300 dark:hover:text-white border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--page-body-bg) hover:bg-slate-800 dark:hover:bg-slate-700 rounded-xl cursor-pointer transition-all active:scale-95"
            >
              Close Details
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Fullscreen Image Lightbox */}
      {fullscreenImage && (
        <div
          className="fixed inset-0 z-[9999] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 cursor-pointer"
          onClick={() => setFullscreenImage(null)}
        >
          <button
            type="button"
            onClick={() => setFullscreenImage(null)}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/20 text-white hover:bg-white/40 transition-colors"
          >
            <X size={24} />
          </button>
          <img
            src={fullscreenImage}
            alt="Fullscreen view"
            className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
};
