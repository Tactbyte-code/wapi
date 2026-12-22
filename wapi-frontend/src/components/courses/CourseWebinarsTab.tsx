/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect } from "react";
import { 
  Video, 
  Plus, 
  Calendar, 
  Clock, 
  ExternalLink, 
  Send, 
  Trash2, 
  Edit3, 
  AlertCircle, 
  Radio, 
  CheckCircle2, 
  Loader2,
  MessageSquare,
  Sparkles,
  Users
} from "lucide-react";
import { Button } from "@/src/elements/ui/button";
import { Badge } from "@/src/elements/ui/badge";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { Textarea } from "@/src/elements/ui/textarea";
import { Switch } from "@/src/elements/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/src/elements/ui/dialog";
import { toast } from "sonner";

interface CourseWebinarsTabProps {
  courseId: string;
  courseSlug: string;
  courseTitle: string;
}

export default function CourseWebinarsTab({ courseId, courseSlug, courseTitle }: CourseWebinarsTabProps) {
  const [webinars, setWebinars] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingWebinar, setEditingWebinar] = useState<any | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sendingReminderId, setSendingReminderId] = useState<string | null>(null);

  // Form State
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [isChatEnabled, setIsChatEnabled] = useState(true);

  // Fetch webinars
  const fetchWebinars = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/courses/${courseId}/webinars`);
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setWebinars(data.data);
      }
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to load webinars");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (courseId) {
      fetchWebinars();
    }
  }, [courseId]);

  const handleOpenCreateModal = () => {
    setEditingWebinar(null);
    setTitle("");
    setDescription("");
    // Default to tomorrow 7 PM
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(19, 0, 0, 0);
    const tzOffset = tomorrow.getTimezoneOffset() * 60000;
    const localISOTime = new Date(tomorrow.getTime() - tzOffset).toISOString().slice(0, 16);
    setScheduledAt(localISOTime);
    setDurationMinutes(60);
    setYoutubeUrl("");
    setIsChatEnabled(true);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (webinar: any) => {
    setEditingWebinar(webinar);
    setTitle(webinar.title);
    setDescription(webinar.description || "");
    const dateObj = new Date(webinar.scheduled_at);
    const tzOffset = dateObj.getTimezoneOffset() * 60000;
    const localISOTime = new Date(dateObj.getTime() - tzOffset).toISOString().slice(0, 16);
    setScheduledAt(localISOTime);
    setDurationMinutes(webinar.duration_minutes || 60);
    setYoutubeUrl(webinar.youtube_url || "");
    setIsChatEnabled(webinar.is_chat_enabled !== false);
    setIsModalOpen(true);
  };

  const handleSubmitWebinar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !scheduledAt || !youtubeUrl.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        scheduled_at: new Date(scheduledAt).toISOString(),
        duration_minutes: durationMinutes,
        youtube_url: youtubeUrl.trim(),
        is_chat_enabled: isChatEnabled
      };

      const endpoint = editingWebinar 
        ? `/api/courses/${courseId}/webinars/${editingWebinar._id}`
        : `/api/courses/${courseId}/webinars`;
      const method = editingWebinar ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (data.success) {
        toast.success(editingWebinar ? "Webinar updated!" : "Live Webinar scheduled successfully! 🚀");
        setIsModalOpen(false);
        fetchWebinars();
      } else {
        toast.error(data.message || "Failed to save webinar");
      }
    } catch (err: any) {
      toast.error(err.message || "An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleLiveStatus = async (webinar: any, newStatus: string) => {
    try {
      const res = await fetch(`/api/courses/${courseId}/webinars/${webinar._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`Webinar status set to ${newStatus}!`);
        fetchWebinars();
      } else {
        toast.error(data.message || "Failed to update status");
      }
    } catch (err: any) {
      toast.error(err.message || "Error updating status");
    }
  };

  const handleDeleteWebinar = async (webinarId: string) => {
    if (!confirm("Are you sure you want to delete this webinar?")) return;
    try {
      const res = await fetch(`/api/courses/${courseId}/webinars/${webinarId}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Webinar deleted");
        fetchWebinars();
      } else {
        toast.error(data.message || "Failed to delete webinar");
      }
    } catch (err: any) {
      toast.error(err.message || "Error deleting webinar");
    }
  };

  const handleSendReminder = async (webinar: any) => {
    setSendingReminderId(webinar._id);
    try {
      const res = await fetch(`/api/courses/${courseId}/webinars/${webinar._id}/send-reminder`, {
        method: "POST"
      });
      const data = await res.json();
      if (data.success) {
        toast.success(data.message || "WhatsApp reminders dispatched successfully! 📲");
        fetchWebinars();
      } else {
        toast.error(data.message || "Failed to send reminders");
      }
    } catch (err: any) {
      toast.error(err.message || "Error sending reminders");
    } finally {
      setSendingReminderId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-rose-500/10 via-amber-500/5 to-transparent border border-rose-500/20 dark:border-rose-500/10">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-rose-500/20 text-rose-500 flex items-center justify-center shrink-0 border border-rose-500/30">
            <Radio className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span>Live Masterclasses & Webinars</span>
              <Badge className="bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30 text-[10px]">
                YouTube Live Powered
              </Badge>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Host unlimited live sessions, Q&As, and masterclasses with real-time in-app chat and automated WhatsApp reminders for students.
            </p>
          </div>
        </div>

        <Button
          onClick={handleOpenCreateModal}
          className="bg-rose-600 hover:bg-rose-700 text-white font-bold px-4 h-10 rounded-xl gap-2 shadow-lg shadow-rose-600/20 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Schedule Live Webinar</span>
        </Button>
      </div>

      {/* Webinars List */}
      {isLoading ? (
        <div className="py-12 flex flex-col items-center justify-center gap-3 text-slate-400">
          <Loader2 className="w-8 h-8 animate-spin text-rose-500" />
          <p className="text-xs">Loading course webinars...</p>
        </div>
      ) : webinars.length === 0 ? (
        <div className="p-12 text-center rounded-2xl border-2 border-dashed border-slate-200 dark:border-white/10 space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center mx-auto">
            <Video className="w-8 h-8" />
          </div>
          <div className="max-w-md mx-auto space-y-1">
            <h4 className="font-bold text-slate-800 dark:text-white text-base">No Live Webinars Scheduled Yet</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Schedule your first live session to interact with your students in real-time. Video streams directly through YouTube with zero server lag!
            </p>
          </div>
          <Button
            onClick={handleOpenCreateModal}
            className="bg-rose-600 hover:bg-rose-700 text-white font-bold px-5 h-10 rounded-xl gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Schedule First Webinar</span>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {webinars.map((webinar: any) => {
            const dateStr = new Date(webinar.scheduled_at).toLocaleString("en-IN", {
              timeZone: "Asia/Kolkata",
              dateStyle: "medium",
              timeStyle: "short"
            });
            const isLive = webinar.status === "live";
            const isCompleted = webinar.status === "completed";
            const isScheduled = webinar.status === "scheduled";

            return (
              <div 
                key={webinar._id} 
                className={`p-5 rounded-2xl border transition-all ${
                  isLive 
                    ? "bg-rose-50/60 dark:bg-rose-950/20 border-rose-500/40 shadow-lg shadow-rose-500/10" 
                    : "bg-white dark:bg-slate-900 border-slate-200/80 dark:border-white/10"
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Left: Info */}
                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {isLive ? (
                        <Badge className="bg-rose-500 text-white font-bold text-xs gap-1.5 px-3 py-1 animate-pulse">
                          <Radio className="w-3.5 h-3.5" />
                          <span>LIVE NOW</span>
                        </Badge>
                      ) : isCompleted ? (
                        <Badge variant="outline" className="border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold text-xs gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Completed (Replay Ready)</span>
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="border-sky-500/40 bg-sky-500/10 text-sky-600 dark:text-sky-400 font-semibold text-xs gap-1">
                          <Clock className="w-3 h-3" />
                          <span>Scheduled</span>
                        </Badge>
                      )}

                      <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 font-medium">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{dateStr} (IST)</span>
                      </span>

                      <span className="text-xs text-slate-400">•</span>

                      <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{webinar.duration_minutes || 60} mins</span>
                      </span>

                      {webinar.reminders_sent && (
                        <span className="text-[11px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-semibold bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full border border-emerald-500/20">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>WhatsApp Reminder Sent</span>
                        </span>
                      )}
                    </div>

                    <h4 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">
                      {webinar.title}
                    </h4>

                    {webinar.description && (
                      <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                        {webinar.description}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-4 pt-1 text-xs">
                      <a 
                        href={webinar.youtube_url} 
                        target="_blank" 
                        rel="noreferrer" 
                        className="text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-1 font-medium"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>View YouTube Stream ({webinar.youtube_video_id})</span>
                      </a>

                      <span className="text-slate-300 dark:text-slate-700">|</span>

                      <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>{webinar.chat_messages?.length || 0} Chat Messages</span>
                      </span>
                    </div>
                  </div>

                  {/* Right: Actions */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {/* Status Toggles */}
                    {isScheduled && (
                      <Button
                        size="sm"
                        onClick={() => handleToggleLiveStatus(webinar, "live")}
                        className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs h-9 rounded-xl gap-1.5 shadow-md shadow-rose-600/20"
                      >
                        <Radio className="w-3.5 h-3.5" />
                        <span>🔴 Go Live Now</span>
                      </Button>
                    )}

                    {isLive && (
                      <Button
                        size="sm"
                        onClick={() => handleToggleLiveStatus(webinar, "completed")}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs h-9 rounded-xl gap-1.5 shadow-md shadow-emerald-600/20"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>End & Save Replay</span>
                      </Button>
                    )}

                    {isCompleted && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleToggleLiveStatus(webinar, "live")}
                        className="border-rose-500/30 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-xs font-semibold h-9 rounded-xl gap-1.5"
                      >
                        <Radio className="w-3.5 h-3.5" />
                        <span>Reopen Live</span>
                      </Button>
                    )}

                    {/* WhatsApp Reminder Button */}
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={sendingReminderId === webinar._id}
                      onClick={() => handleSendReminder(webinar)}
                      className="border-emerald-500/40 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 text-xs font-bold h-9 rounded-xl gap-1.5"
                      title="Send instant WhatsApp alert with join link to all enrolled students"
                    >
                      {sendingReminderId === webinar._id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Send className="w-3.5 h-3.5" />
                      )}
                      <span>WhatsApp Alert</span>
                    </Button>

                    {/* Direct Room Link */}
                    <a
                      href={`/learn/${courseSlug}?webinar=${webinar._id}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-slate-600 dark:text-slate-300 text-xs h-9 rounded-xl gap-1 border border-slate-200 dark:border-white/10"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Preview Room</span>
                      </Button>
                    </a>

                    {/* Edit */}
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleOpenEditModal(webinar)}
                      className="h-9 w-9 p-0 text-slate-500 hover:text-slate-900 dark:hover:text-white"
                      title="Edit details"
                    >
                      <Edit3 className="w-4 h-4" />
                    </Button>

                    {/* Delete */}
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDeleteWebinar(webinar._id)}
                      className="h-9 w-9 p-0 text-slate-400 hover:text-rose-500"
                      title="Delete webinar"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Schedule / Edit Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-xl max-w-[95vw] rounded-2xl bg-white dark:bg-slate-900 border-none shadow-2xl p-6">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Radio className="w-5 h-5 text-rose-500" />
              <span>{editingWebinar ? "Edit Live Webinar" : "Schedule Live Webinar"}</span>
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmitWebinar} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Webinar Title <span className="text-rose-500">*</span>
              </Label>
              <Input
                placeholder="e.g. Masterclass: Live Ads Q&A & Campaign Audit"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="h-10 rounded-xl"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Scheduled Date & Time <span className="text-rose-500">*</span>
                </Label>
                <Input
                  type="datetime-local"
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                  required
                  className="h-10 rounded-xl"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Expected Duration (minutes)
                </Label>
                <Input
                  type="number"
                  min="15"
                  max="480"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="h-10 rounded-xl"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                YouTube Live Stream or Video URL <span className="text-rose-500">*</span>
              </Label>
              <Input
                placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                required
                className="h-10 rounded-xl"
              />
              <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 pt-0.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>Set your stream as <strong>"Unlisted"</strong> on YouTube Studio so only your course students can watch.</span>
              </p>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Agenda / Topics to Cover (Optional)
              </Label>
              <Textarea
                placeholder="Share key topics, prerequisites or questions that will be discussed..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="rounded-xl text-xs"
              />
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5">
              <div>
                <p className="text-xs font-semibold text-slate-800 dark:text-white">Enable Real-Time In-App Live Chat</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Allow students to ask questions and chat live beside the video player.</p>
              </div>
              <Switch
                checked={isChatEnabled}
                onCheckedChange={setIsChatEnabled}
              />
            </div>

            <DialogFooter className="pt-3 gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setIsModalOpen(false)}
                className="rounded-xl text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs px-5 h-10 gap-1.5"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
                <span>{editingWebinar ? "Save Changes" : "Schedule Webinar"}</span>
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
