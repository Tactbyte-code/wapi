"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowLeft,
  Settings,
  Video,
  MessageSquare,
  Tag,
  BarChart2,
  FileText,
  Save,
  Play,
  Pause,
  Plus,
  Trash2,
  ExternalLink,
  Eye,
  Clock,
  Sparkles,
  Upload,
  Youtube,
  Send,
  HelpCircle,
  X,
  Volume2,
  VolumeX,
  Maximize,
  CheckCircle2,
  ChevronRight,
  Download,
  Calendar,
  Layers,
  UserCheck,
  ShieldCheck,
  Lock,
  Globe,
  Radio,
  Sliders,
  Check,
} from "lucide-react";
import { Button } from "@/src/elements/ui/button";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { Badge } from "@/src/elements/ui/badge";
import { API_BASE_URL } from "@/src/constants/route";

interface ISimulatedChat {
  _id?: string;
  sender_name: string;
  message: string;
  time_seconds: number;
}

interface ITimelineOffer {
  _id?: string;
  title: string;
  description?: string;
  button_text: string;
  button_url: string;
  price?: string;
  time_seconds: number;
  duration_seconds: number;
}

interface ITimelinePoll {
  _id?: string;
  question: string;
  options: string[];
  time_seconds: number;
}

interface ITimelineHandout {
  _id?: string;
  title: string;
  file_url: string;
  time_seconds: number;
}

interface IScheduledSession {
  _id?: string;
  session_type: "ongoing" | "specific";
  day?: string;
  date?: string;
  time: string;
  time_zone: string;
  is_active: boolean;
}

interface IWebinar {
  _id: string;
  title: string;
  description: string;
  course_id: any;
  video_type: "youtube" | "upload";
  youtube_url: string;
  youtube_video_id: string;
  video_url: string;
  duration_seconds: number;
  duration_minutes?: number;
  show_brand_logo: boolean;
  redirect_after_webinar_ends: boolean;
  redirect_url: string;
  waiting_image_url: string;
  allow_fullscreen: boolean;
  is_simulated_live: boolean;
  is_chat_enabled: boolean;
  simulated_chat: ISimulatedChat[];
  timeline_offers: ITimelineOffer[];
  timeline_polls: ITimelinePoll[];
  timeline_handouts: ITimelineHandout[];
  // WebinarGenie Schedule & Configuration
  instant_watch_enabled?: boolean;
  just_in_time_enabled?: boolean;
  just_in_time_interval_minutes?: number;
  scheduled_sessions?: IScheduledSession[];
  blockout_dates?: string[];
  brand_image_url?: string;
  attendee_sign_in_required?: boolean;
  password_enabled?: boolean;
  room_password?: string;
}

const SAMPLE_SIMULATED_MESSAGES = [
  { sender_name: "Rashma", message: "Clear hai sir 👍", time_seconds: 9 },
  { sender_name: "Shilpa", message: "Yes sir, audio and screen clear!", time_seconds: 11 },
  { sender_name: "Anwar", message: "Han sir clear hai", time_seconds: 14 },
  { sender_name: "Ayan", message: "Han sir, presentation visible", time_seconds: 17 },
  { sender_name: "Farhan", message: "Sound is clear sir", time_seconds: 20 },
  { sender_name: "Pooja Sharma", message: "Good evening sir, excited for today's masterclass!", time_seconds: 32 },
  { sender_name: "Vikram Malhotra", message: "Can we get the notes after this session?", time_seconds: 55 },
  { sender_name: "Neha Patel", message: "Very helpful concept, understood completely 👌", time_seconds: 85 },
  { sender_name: "Sameer Khan", message: "Sir, this strategy is amazing!", time_seconds: 130 },
  { sender_name: "Deepak Verma", message: "Is this tool available in India?", time_seconds: 180 },
  { sender_name: "Amit Joshi", message: "Yes sir, clear explanation!", time_seconds: 240 },
  { sender_name: "Priya Nair", message: "Sir can we ask questions at the end?", time_seconds: 310 },
  { sender_name: "Karan Singh", message: "Superb session so far 🔥", time_seconds: 420 },
];

function extractYouTubeId(url: string) {
  if (!url) return "";
  const match = url.match(
    /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/
  );
  return match ? match[1] : "";
}

export default function WebinarRoomBuilder() {
  const params = useParams();
  const router = useRouter();
  const webinarId = params?.id as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // ── Top 4-Step Wizard Navigation (Details -> Register -> Watch -> Other) ────
  const [wizardStep, setWizardStep] = useState<"details" | "register" | "watch" | "other">("watch");

  // Watch Room settings sub-tabs
  const [watchSubTab, setWatchSubTab] = useState<
    "general" | "video" | "offers" | "handouts" | "polls" | "chat_simulator" | "questions"
  >("general");

  // Webinar Main State
  const [webinar, setWebinar] = useState<IWebinar | null>(null);

  // ── Details Step State ─────────────────────────────────────────────────────
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [brandImageUrl, setBrandImageUrl] = useState("");
  const [instantWatchEnabled, setInstantWatchEnabled] = useState(true);
  const [justInTimeEnabled, setJustInTimeEnabled] = useState(true);
  const [justInTimeInterval, setJustInTimeInterval] = useState(15);
  const [scheduledSessions, setScheduledSessions] = useState<IScheduledSession[]>([]);
  const [blockoutDates, setBlockoutDates] = useState<string[]>([]);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [newSessionType, setNewSessionType] = useState<"ongoing" | "specific">("ongoing");
  const [newSessionDay, setNewSessionDay] = useState("Every Day");
  const [newSessionDate, setNewSessionDate] = useState("");
  const [newSessionTime, setNewSessionTime] = useState("08:00 PM");
  const [newSessionTimeZone, setNewSessionTimeZone] = useState("Asia/Kolkata (IST)");
  const [newBlockoutDate, setNewBlockoutDate] = useState("");

  // ── Register Step State ───────────────────────────────────────────────────
  const [attendeeSignInRequired, setAttendeeSignInRequired] = useState(false);

  // ── Watch Room Step State ──────────────────────────────────────────────────
  const [durationHours, setDurationHours] = useState(0);
  const [durationMins, setDurationMins] = useState(18);
  const [durationSecs, setDurationSecs] = useState(16);
  const [showBrandLogo, setShowBrandLogo] = useState(true);
  const [redirectAfterEnds, setRedirectAfterEnds] = useState(false);
  const [redirectUrl, setRedirectUrl] = useState("");
  const [waitingImageUrl, setWaitingImageUrl] = useState("");
  const [allowFullscreen, setAllowFullscreen] = useState(true);

  // Video settings state
  const [videoType, setVideoType] = useState<"youtube" | "upload">("youtube");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const videoInputRef = useRef<HTMLInputElement>(null);

  // Chat Simulator state
  const [simulatedChat, setSimulatedChat] = useState<ISimulatedChat[]>([]);
  const [showChatModal, setShowChatModal] = useState(false);
  const [newChatName, setNewChatName] = useState("");
  const [newChatMessage, setNewChatMessage] = useState("");
  const [newChatMin, setNewChatMin] = useState(0);
  const [newChatSec, setNewChatSec] = useState(0);

  // Offers state
  const [timelineOffers, setTimelineOffers] = useState<ITimelineOffer[]>([]);
  const [showOfferModal, setShowOfferModal] = useState(false);
  const [offerTitle, setOfferTitle] = useState("");
  const [offerDesc, setOfferDesc] = useState("");
  const [offerBtnText, setOfferBtnText] = useState("Claim Offer Now");
  const [offerBtnUrl, setOfferBtnUrl] = useState("");
  const [offerPrice, setOfferPrice] = useState("");
  const [offerMin, setOfferMin] = useState(1);
  const [offerSec, setOfferSec] = useState(0);

  // Polls state
  const [timelinePolls, setTimelinePolls] = useState<ITimelinePoll[]>([]);
  const [showPollModal, setShowPollModal] = useState(false);
  const [pollQuestion, setPollQuestion] = useState("");
  const [pollOptions, setPollOptions] = useState<string[]>(["Yes, absolutely", "Need more clarity", "No"]);
  const [pollMin, setPollMin] = useState(2);
  const [pollSec, setPollSec] = useState(0);

  // Handouts state
  const [timelineHandouts, setTimelineHandouts] = useState<ITimelineHandout[]>([]);
  const [showHandoutModal, setShowHandoutModal] = useState(false);
  const [handoutTitle, setHandoutTitle] = useState("");
  const [handoutFileUrl, setHandoutFileUrl] = useState("");
  const [handoutMin, setHandoutMin] = useState(3);
  const [handoutSec, setHandoutSec] = useState(0);

  // Timeline Plus Menu
  const [showTimelinePlusMenu, setShowTimelinePlusMenu] = useState(false);

  // ── Other Step State ───────────────────────────────────────────────────────
  const [passwordEnabled, setPasswordEnabled] = useState(false);
  const [roomPassword, setRoomPassword] = useState("");

  const [isPlaying, setIsPlaying] = useState(false);
  const [previewMuted, setPreviewMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [previewSeekSec, setPreviewSeekSec] = useState(0);
  const [activeRightTab, setActiveRightTab] = useState<"chat" | "question">("chat");
  const [previewMessages, setPreviewMessages] = useState<ISimulatedChat[]>([]);
  const [currentActiveOffer, setCurrentActiveOffer] = useState<ITimelineOffer | null>(null);
  const [currentActivePoll, setCurrentActivePoll] = useState<ITimelinePoll | null>(null);
  const [currentActiveHandout, setCurrentActiveHandout] = useState<ITimelineHandout | null>(null);
  const videoElementRef = useRef<HTMLVideoElement>(null);
  const previewIframeRef = useRef<HTMLIFrameElement>(null);

  // ── Fetch Webinar ─────────────────────────────────────────────────────────
  useEffect(() => {
    async function loadWebinar() {
      try {
        setLoading(true);
        const res = await fetch(`${API_BASE_URL}/courses/webinars/${webinarId}`);
        const data = await res.json();
        if (!data.success || !data.data) {
          toast.error("Webinar not found");
          return;
        }
        const w: IWebinar = data.data;
        setWebinar(w);

        setTitle(w.title || "");
        setDescription(w.description || "");
        setBrandImageUrl(w.brand_image_url || "");
        setInstantWatchEnabled(w.instant_watch_enabled ?? true);
        setJustInTimeEnabled(w.just_in_time_enabled ?? true);
        setJustInTimeInterval(w.just_in_time_interval_minutes || 15);
        setScheduledSessions(w.scheduled_sessions || []);
        setBlockoutDates(w.blockout_dates || []);
        setAttendeeSignInRequired(w.attendee_sign_in_required ?? false);
        setPasswordEnabled(w.password_enabled ?? false);
        setRoomPassword(w.room_password || "");

        const totalSec = w.duration_seconds || (w.duration_minutes ? w.duration_minutes * 60 : 1096);
        setDurationHours(Math.floor(totalSec / 3600));
        setDurationMins(Math.floor((totalSec % 3600) / 60));
        setDurationSecs(totalSec % 60);

        setShowBrandLogo(w.show_brand_logo ?? true);
        setRedirectAfterEnds(w.redirect_after_webinar_ends ?? false);
        setRedirectUrl(w.redirect_url || "");
        setWaitingImageUrl(w.waiting_image_url || "");
        setAllowFullscreen(w.allow_fullscreen ?? true);
        setVideoType(w.video_type || "youtube");
        setYoutubeUrl(w.youtube_url || "");
        setVideoUrl(w.video_url || "");
        setSimulatedChat(w.simulated_chat || []);
        setTimelineOffers(w.timeline_offers || []);
        setTimelinePolls(w.timeline_polls || []);
        setTimelineHandouts(w.timeline_handouts || []);
      } catch (err: any) {
        toast.error("Error loading webinar data");
      } finally {
        setLoading(false);
      }
    }
    if (webinarId) loadWebinar();
  }, [webinarId]);


  const sendPreviewYtCommand = (func: string, args: any = "") => {
    if (previewIframeRef.current && previewIframeRef.current.contentWindow) {
      try {
        previewIframeRef.current.contentWindow.postMessage(JSON.stringify({ event: "command", func, args }), "*");
      } catch (e) {}
    }
  };

  // Sync HTML5 video element with isPlaying and seek
  useEffect(() => {
    if (videoElementRef.current) {
      if (isPlaying) {
        videoElementRef.current.muted = previewMuted;
        videoElementRef.current.play().catch(() => {});
      } else {
        videoElementRef.current.pause();
      }
    }
    if (isPlaying) {
      sendPreviewYtCommand("playVideo");
      if (!previewMuted) {
        sendPreviewYtCommand("unMute");
        sendPreviewYtCommand("setVolume", [100]);
      }
    } else {
      sendPreviewYtCommand("pauseVideo");
    }
  }, [isPlaying, previewMuted]);

  useEffect(() => {
    if (videoElementRef.current) {
      videoElementRef.current.muted = previewMuted;
    }
    if (previewMuted) {
      sendPreviewYtCommand("mute");
    } else {
      sendPreviewYtCommand("unMute");
      sendPreviewYtCommand("setVolume", [100]);
    }
  }, [previewMuted]);

  useEffect(() => {
    if (videoElementRef.current && Math.abs(videoElementRef.current.currentTime - previewSeekSec) > 1) {
      videoElementRef.current.currentTime = previewSeekSec;
    }
    sendPreviewYtCommand("seekTo", [previewSeekSec, true]);
  }, [previewSeekSec]);

  // ── Synchronized Preview Timer ────────────────────────────────────────────
  useEffect(() => {
    let interval: any;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentTime((prev) => {
          const next = prev + 1;
          const totalDuration = durationHours * 3600 + durationMins * 60 + durationSecs;
          if (next >= totalDuration && totalDuration > 0) {
            setIsPlaying(false);
            return totalDuration;
          }
          return next;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, durationHours, durationMins, durationSecs]);

  // Sync simulated messages & active events with current playback time
  useEffect(() => {
    const visible = simulatedChat.filter((m) => m.time_seconds <= currentTime);
    setPreviewMessages(visible);

    // Active offer check
    const activeOffer = timelineOffers.find(
      (o) => currentTime >= o.time_seconds && currentTime <= o.time_seconds + (o.duration_seconds || 300)
    );
    setCurrentActiveOffer(activeOffer || null);

    // Active poll check
    const activePoll = timelinePolls.find(
      (p) => currentTime >= p.time_seconds && currentTime <= p.time_seconds + 120
    );
    setCurrentActivePoll(activePoll || null);

    // Active handout check
    const activeHandout = timelineHandouts.find(
      (h) => currentTime >= h.time_seconds && currentTime <= h.time_seconds + 180
    );
    setCurrentActiveHandout(activeHandout || null);
  }, [currentTime, simulatedChat, timelineOffers, timelinePolls, timelineHandouts]);

  // ── Save Watch Room & Webinar Settings ────────────────────────────────────
  async function handleSave() {
    try {
      setSaving(true);
      const totalSec = durationHours * 3600 + durationMins * 60 + durationSecs;
      const payload = {
        title: title.trim(),
        description: description.trim(),
        brand_image_url: brandImageUrl.trim(),
        instant_watch_enabled: instantWatchEnabled,
        just_in_time_enabled: justInTimeEnabled,
        just_in_time_interval_minutes: Number(justInTimeInterval),
        scheduled_sessions: scheduledSessions,
        blockout_dates: blockoutDates,
        attendee_sign_in_required: attendeeSignInRequired,
        password_enabled: passwordEnabled,
        room_password: roomPassword.trim(),
        duration_seconds: totalSec,
        duration_minutes: Math.max(1, Math.round(totalSec / 60)),
        show_brand_logo: showBrandLogo,
        redirect_after_webinar_ends: redirectAfterEnds,
        redirect_url: redirectUrl.trim(),
        waiting_image_url: waitingImageUrl.trim(),
        allow_fullscreen: allowFullscreen,
        is_simulated_live: true,
        video_type: videoType,
        youtube_url: youtubeUrl.trim(),
        video_url: videoUrl,
        simulated_chat: simulatedChat,
        timeline_offers: timelineOffers,
        timeline_polls: timelinePolls,
        timeline_handouts: timelineHandouts,
      };

      const res = await fetch(`${API_BASE_URL}/courses/webinars/${webinarId}/watch-room`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!data.success) {
        toast.error(data.message || "Failed to save settings");
        return;
      }

      toast.success("Webinar & Watch Room saved successfully!");
    } catch (err: any) {
      toast.error(err.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  // ── Schedule Helpers ──────────────────────────────────────────────────────
  function handleAddSession() {
    const session: IScheduledSession = {
      session_type: newSessionType,
      day: newSessionType === "ongoing" ? newSessionDay : undefined,
      date: newSessionType === "specific" ? newSessionDate : undefined,
      time: newSessionTime,
      time_zone: newSessionTimeZone,
      is_active: true,
    };

    setScheduledSessions((prev) => [...prev, session]);
    setShowScheduleModal(false);
    toast.success("Webinar session schedule added!");
  }

  function handleDeleteSession(idx: number) {
    setScheduledSessions((prev) => prev.filter((_, i) => i !== idx));
    toast.success("Scheduled session removed");
  }

  function handleAddBlockoutDate() {
    if (!newBlockoutDate) return;
    if (blockoutDates.includes(newBlockoutDate)) {
      toast.error("Date already in blockout list");
      return;
    }
    setBlockoutDates((prev) => [...prev, newBlockoutDate]);
    setNewBlockoutDate("");
    toast.success("Blockout date added");
  }

  function handleDeleteBlockoutDate(idx: number) {
    setBlockoutDates((prev) => prev.filter((_, i) => i !== idx));
  }

  function formatDirectVideoUrl(url: string): string {
    if (!url) return "";
    const trimmed = url.trim();
    const gdMatch = trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (gdMatch && gdMatch[1]) {
      return `https://drive.google.com/uc?export=download&id=${gdMatch[1]}`;
    }
    if (trimmed.includes("dropbox.com") && trimmed.includes("dl=0")) {
      return trimmed.replace("dl=0", "dl=1");
    }
    return trimmed;
  }

  // ── Video Upload ──────────────────────────────────────────────────────────
  async function handleVideoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024 * 1024) {
      toast.error("Video file exceeds 2GB limit. Please choose a smaller file.");
      return;
    }

    try {
      setUploadingVideo(true);
      setUploadProgress(10);

      const formData = new FormData();
      formData.append("video", file);

      const xhr = new XMLHttpRequest();
      xhr.open("POST", `${API_BASE_URL}/courses/webinars/${webinarId}/upload-video`);

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const percent = Math.round((event.loaded / event.total) * 100);
          setUploadProgress(percent);
        }
      };

      xhr.onload = () => {
        setUploadingVideo(false);
        try {
          const res = JSON.parse(xhr.responseText);
          if (res.success && res.data?.video_url) {
            setVideoUrl(res.data.video_url);
            setVideoType("upload");
            toast.success("Video uploaded successfully!");
          } else {
            toast.error(res.message || "Failed to upload video");
          }
        } catch {
          toast.error("Failed to parse server upload response");
        }
      };

      xhr.onerror = () => {
        setUploadingVideo(false);
        toast.error("Network error during video upload");
      };

      xhr.send(formData);
    } catch (err: any) {
      setUploadingVideo(false);
      toast.error(err.message || "Upload error");
    }
  }

  // ── Cue Modals Save Handlers ──────────────────────────────────────────────
  function handleAddChatMessage() {
    if (!newChatMessage.trim()) {
      toast.error("Message content is required");
      return;
    }
    const sec = newChatMin * 60 + newChatSec;
    const msg: ISimulatedChat = {
      sender_name: newChatName.trim() || "Student",
      message: newChatMessage.trim(),
      time_seconds: sec,
    };
    setSimulatedChat((prev) => [...prev, msg].sort((a, b) => a.time_seconds - b.time_seconds));
    setNewChatMessage("");
    setShowChatModal(false);
    toast.success(`Chat scheduled at ${formatTime(sec)}!`);
  }

  function handleImportSampleChat() {
    setSimulatedChat((prev) => {
      const merged = [...prev, ...SAMPLE_SIMULATED_MESSAGES];
      return merged.sort((a, b) => a.time_seconds - b.time_seconds);
    });
    toast.success("Sample simulated chat messages imported!");
  }

  function handleAddOffer() {
    if (!offerTitle.trim() || !offerBtnUrl.trim()) {
      toast.error("Offer title and button URL are required");
      return;
    }
    const sec = offerMin * 60 + offerSec;
    const item: ITimelineOffer = {
      title: offerTitle.trim(),
      description: offerDesc.trim(),
      button_text: offerBtnText.trim() || "Claim Offer Now",
      button_url: offerBtnUrl.trim(),
      price: offerPrice.trim(),
      time_seconds: sec,
      duration_seconds: 300,
    };
    setTimelineOffers((prev) => [...prev, item].sort((a, b) => a.time_seconds - b.time_seconds));
    setOfferTitle("");
    setOfferDesc("");
    setOfferBtnUrl("");
    setShowOfferModal(false);
    toast.success(`Offer scheduled at ${formatTime(sec)}!`);
  }

  function handleAddPoll() {
    if (!pollQuestion.trim()) {
      toast.error("Poll question is required");
      return;
    }
    const validOptions = pollOptions.filter((o) => o.trim().length > 0);
    if (validOptions.length < 2) {
      toast.error("At least 2 poll options required");
      return;
    }
    const sec = pollMin * 60 + pollSec;
    const item: ITimelinePoll = {
      question: pollQuestion.trim(),
      options: validOptions,
      time_seconds: sec,
    };
    setTimelinePolls((prev) => [...prev, item].sort((a, b) => a.time_seconds - b.time_seconds));
    setPollQuestion("");
    setShowPollModal(false);
    toast.success(`Poll scheduled at ${formatTime(sec)}!`);
  }

  function handleAddHandout() {
    if (!handoutTitle.trim() || !handoutFileUrl.trim()) {
      toast.error("Handout title and download URL are required");
      return;
    }
    const sec = handoutMin * 60 + handoutSec;
    const item: ITimelineHandout = {
      title: handoutTitle.trim(),
      file_url: handoutFileUrl.trim(),
      time_seconds: sec,
    };
    setTimelineHandouts((prev) => [...prev, item].sort((a, b) => a.time_seconds - b.time_seconds));
    setHandoutTitle("");
    setHandoutFileUrl("");
    setShowHandoutModal(false);
    toast.success(`Handout scheduled at ${formatTime(sec)}!`);
  }

  function formatTime(totalSec: number) {
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  const totalDurationSeconds = durationHours * 3600 + durationMins * 60 + durationSecs;

  const timelineMarkersMap: Record<number, { count: number; items: any[]; types: string[] }> = {};
  [
    ...timelineOffers.map((o) => ({ ...o, _kind: "offer" })),
    ...timelinePolls.map((p) => ({ ...p, _kind: "poll" })),
    ...timelineHandouts.map((h) => ({ ...h, _kind: "handout" })),
    ...simulatedChat.map((c) => ({ ...c, _kind: "chat" })),
  ].forEach((item: any) => {
    const sec = Number(item.time_seconds) || 0;
    if (!timelineMarkersMap[sec]) {
      timelineMarkersMap[sec] = { count: 0, items: [], types: [] };
    }
    timelineMarkersMap[sec].count++;
    timelineMarkersMap[sec].items.push(item);
    if (!timelineMarkersMap[sec].types.includes(item._kind)) {
      timelineMarkersMap[sec].types.push(item._kind);
    }
  });

  const timelineMarkers = Object.keys(timelineMarkersMap)
    .map(Number)
    .sort((a, b) => a - b);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* ── Top Bar ──────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-(--card-color) p-4 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-(--card-border-color) shadow-xs">
        <div className="flex items-center gap-3">
          <Link href="/courses/webinars">
            <Button variant="outline" size="sm" className="h-9 w-9 p-0 rounded-lg">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-slate-900 dark:text-white truncate max-w-md">
                {title || "Live Webinar Studio"}
              </h1>
              <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-[11px]">
                Simulated Live
              </Badge>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Automated webinar engine: Scheduled streaming, real-time live sync, chat simulator & timed sales cues.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => window.open(`/webinar/watch/${webinarId}`, "_blank")}
            className="h-10 px-3.5 gap-2 border-slate-200 dark:border-slate-800 text-xs font-semibold"
          >
            <Eye className="w-3.5 h-3.5 text-primary" />
            <span>Attendee Watch Room</span>
            <ExternalLink className="w-3 h-3 text-slate-400" />
          </Button>

          <Button
            onClick={handleSave}
            disabled={saving}
            className="h-10 px-5 gap-2 bg-primary hover:bg-primary/90 text-white font-medium text-xs shadow-md shadow-primary/20"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? "Saving..." : "Save Settings"}</span>
          </Button>
        </div>
      </div>

      {/* ── Top 4-Step Wizard Header (Details -> Register -> Watch -> Other) ── */}
      <div className="bg-white dark:bg-(--card-color) rounded-2xl border border-slate-200/80 dark:border-(--card-border-color) p-2 shadow-xs">
        <div className="grid grid-cols-4 gap-2">
          {[
            { id: "details", stepNum: "1", title: "Details", desc: "Title & Schedule", icon: Calendar },
            { id: "register", stepNum: "2", title: "Register", desc: "Lead Capture", icon: UserCheck },
            { id: "watch", stepNum: "3", title: "Watch", desc: "Room & Cues", icon: Radio },
            { id: "other", stepNum: "4", title: "Other", desc: "Password & Redirect", icon: ShieldCheck },
          ].map((step) => {
            const Icon = step.icon;
            const isActive = wizardStep === step.id;
            return (
              <button
                key={step.id}
                onClick={() => setWizardStep(step.id as any)}
                className={`flex items-center gap-3 p-3 rounded-xl text-left transition-all ${
                  isActive
                    ? "bg-primary text-white shadow-md shadow-primary/20 font-bold"
                    : "hover:bg-slate-50 dark:hover:bg-slate-900/40 text-slate-600 dark:text-slate-300"
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    isActive ? "bg-white/20 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                  }`}
                >
                  <Icon size={16} />
                </div>
                <div className="min-w-0 hidden sm:block">
                  <div className="flex items-center gap-1.5 text-xs font-bold leading-none">
                    <span>{step.stepNum}.</span>
                    <span>{step.title}</span>
                  </div>
                  <p className={`text-[10px] mt-0.5 truncate ${isActive ? "text-white/80" : "text-slate-400"}`}>
                    {step.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── STEP 1: DETAILS (Title, Brand & WebinarGenie Schedule) ─────────── */}
      {wizardStep === "details" && (
        <div className="bg-white dark:bg-(--card-color) rounded-2xl border border-slate-200/80 dark:border-(--card-border-color) p-6 shadow-xs space-y-6">
          <div className="border-b border-slate-100 dark:border-(--card-border-color) pb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary" /> Webinar Details & Schedule
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Configure session timings, automated recurring dates, instant replay & holiday blockouts.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Webinar Title</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Masterclass on Facebook & Google Ads"
                className="h-10 text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Brand / Academy Image URL</Label>
              <Input
                value={brandImageUrl}
                onChange={(e) => setBrandImageUrl(e.target.value)}
                placeholder="https://yourdomain.com/banner.jpg"
                className="h-10 text-xs"
              />
            </div>

            <div className="md:col-span-2 space-y-1.5">
              <Label className="text-xs font-semibold">Webinar Description</Label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                placeholder="Brief summary of what attendees will learn in this session..."
                className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-xs focus:outline-hidden focus:border-primary resize-none"
              />
            </div>
          </div>

          {/* ── Webinar Schedule Section (WebinarGenie Match) ── */}
          <div className="border-t border-slate-100 dark:border-(--card-border-color) pt-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Webinar Schedule</h3>
                <p className="text-xs text-slate-400">
                  Allow attendees to watch instantly, join a just-in-time slot, or pick from scheduled dates.
                </p>
              </div>

              <Button
                size="sm"
                onClick={() => setShowScheduleModal(true)}
                className="h-9 px-3.5 gap-1.5 bg-primary text-white text-xs font-semibold rounded-xl"
              >
                <Plus size={14} /> Add webinar date
              </Button>
            </div>

            {/* Instant Watch & Just-In-Time Toggles */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Instant Watch */}
              <div className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-slate-800 dark:text-slate-200">
                      Instant watch sessions
                    </span>
                    <Badge variant="outline" className="text-[10px]">On-demand</Badge>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Attendees can access and watch the webinar immediately upon registration.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={instantWatchEnabled}
                  onChange={(e) => setInstantWatchEnabled(e.target.checked)}
                  className="w-4 h-4 accent-primary rounded cursor-pointer"
                />
              </div>

              {/* Just In Time */}
              <div className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-slate-800 dark:text-slate-200">
                      Just-in-time sessions
                    </span>
                    <Badge variant="outline" className="text-[10px]">Urgency</Badge>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Offers attendees upcoming sessions starting every {justInTimeInterval} minutes.
                  </p>
                  {justInTimeEnabled && (
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-[10px] text-slate-500 font-medium">Interval:</span>
                      {[15, 30, 45, 60].map((intv) => (
                        <button
                          key={intv}
                          type="button"
                          onClick={() => setJustInTimeInterval(intv)}
                          className={`text-[10px] px-2 py-0.5 rounded-md font-semibold border ${
                            justInTimeInterval === intv
                              ? "bg-primary text-white border-primary"
                              : "bg-white dark:bg-slate-800 border-slate-200 text-slate-600"
                          }`}
                        >
                          {intv}m
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <input
                  type="checkbox"
                  checked={justInTimeEnabled}
                  onChange={(e) => setJustInTimeEnabled(e.target.checked)}
                  className="w-4 h-4 accent-primary rounded cursor-pointer self-start mt-1"
                />
              </div>
            </div>

            {/* Scheduled Dates List */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Scheduled Dates ({scheduledSessions.length})
              </span>

              {scheduledSessions.length === 0 ? (
                <div className="p-6 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-center text-slate-400 text-xs">
                  No scheduled webinar dates added yet. Click "+ Add webinar date" to configure ongoing recurring days or specific live dates.
                </div>
              ) : (
                <div className="space-y-2">
                  {scheduledSessions.map((session, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900/60 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 flex items-center justify-center font-bold text-xs">
                          {session.session_type === "ongoing" ? "REC" : "DATE"}
                        </div>
                        <div>
                          <p className="font-bold text-xs text-slate-800 dark:text-slate-200">
                            {session.session_type === "ongoing"
                              ? `Recurring: ${session.day || "Every Day"}`
                              : `Specific Date: ${session.date}`}
                          </p>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            {session.time} • {session.time_zone}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Badge className="bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 text-[10px]">
                          Active
                        </Badge>
                        <button
                          onClick={() => handleDeleteSession(idx)}
                          className="p-1.5 text-slate-400 hover:text-red-500 transition-colors"
                          title="Delete session"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Blockout Dates */}
            <div className="space-y-3 pt-2">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Blockout Dates (Holidays / Exceptions)
              </span>
              <p className="text-[11px] text-slate-400">
                Sessions will not run on these designated dates.
              </p>

              <div className="flex gap-2 max-w-sm">
                <Input
                  type="date"
                  value={newBlockoutDate}
                  onChange={(e) => setNewBlockoutDate(e.target.value)}
                  className="h-9 text-xs"
                />
                <Button
                  size="sm"
                  onClick={handleAddBlockoutDate}
                  className="h-9 px-3 bg-slate-800 text-white text-xs font-semibold shrink-0"
                >
                  Add Blockout
                </Button>
              </div>

              {blockoutDates.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {blockoutDates.map((date, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-red-500/10 border border-red-500/20 text-red-600 text-xs font-semibold"
                    >
                      <span>{date}</span>
                      <button onClick={() => handleDeleteBlockoutDate(idx)} className="hover:text-red-800">
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── STEP 2: REGISTER (Attendee Sign-in & Lead Capture) ─────────────── */}
      {wizardStep === "register" && (
        <div className="bg-white dark:bg-(--card-color) rounded-2xl border border-slate-200/80 dark:border-(--card-border-color) p-6 shadow-xs space-y-6">
          <div className="border-b border-slate-100 dark:border-(--card-border-color) pb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-primary" /> Registration & Lead Capture
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Configure student sign-in requirements, automated WhatsApp reminders & registration preview.
            </p>
          </div>

          <div className="space-y-4 max-w-xl">
            <div className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 flex items-center justify-between">
              <div>
                <p className="font-bold text-xs text-slate-800 dark:text-slate-200">
                  Attendee Sign-in Required
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Attendees must enter their Name & Phone / Email before viewing the live webinar.
                </p>
              </div>
              <input
                type="checkbox"
                checked={attendeeSignInRequired}
                onChange={(e) => setAttendeeSignInRequired(e.target.checked)}
                className="w-4 h-4 accent-primary rounded cursor-pointer"
              />
            </div>

            <div className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 space-y-3">
              <p className="font-bold text-xs text-slate-800 dark:text-slate-200">
                Public Watch Link
              </p>
              <div className="flex gap-2">
                <Input
                  readOnly
                  value={typeof window !== "undefined" ? `${window.location.origin}/webinar/watch/${webinarId}` : `/webinar/watch/${webinarId}`}
                  className="h-9 text-xs bg-slate-50 dark:bg-slate-900 font-mono text-slate-600"
                />
                <Button
                  size="sm"
                  onClick={() => {
                    if (typeof window !== "undefined") {
                      navigator.clipboard.writeText(`${window.location.origin}/webinar/watch/${webinarId}`);
                      toast.success("Watch room link copied to clipboard!");
                    }
                  }}
                  className="h-9 px-3 bg-primary text-white text-xs font-semibold shrink-0"
                >
                  Copy Link
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── STEP 3: WATCH (Full Watch Room Builder + Live Player + Cues) ──── */}
      {wizardStep === "watch" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* ── Left Settings Navigation & Panels (4 cols) ──────────────── */}
          <div className="lg:col-span-4 bg-white dark:bg-(--card-color) rounded-2xl border border-slate-200/80 dark:border-(--card-border-color) shadow-xs overflow-hidden flex flex-col h-auto lg:h-[calc(100vh-210px)] min-h-[560px]">
            {/* Header */}
            <div className="p-3.5 border-b border-slate-100 dark:border-(--card-border-color)">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-2">
                <Settings className="w-4 h-4 text-primary" /> Watch Room Settings
              </h2>
            </div>

            {/* Settings Tabs List */}
            <div className="flex border-b border-slate-100 dark:border-(--card-border-color) overflow-x-auto text-xs font-semibold no-scrollbar">
              {[
                { id: "general", label: "General", icon: Settings },
                { id: "video", label: "Video", icon: Video },
                { id: "offers", label: "Offers", icon: Tag, badge: timelineOffers.length },
                { id: "handouts", label: "Handouts", icon: FileText, badge: timelineHandouts.length },
                { id: "polls", label: "Polls", icon: BarChart2, badge: timelinePolls.length },
                { id: "chat_simulator", label: "Chat simulator", icon: MessageSquare, badge: simulatedChat.length },
                { id: "questions", label: "Questions", icon: HelpCircle },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setWatchSubTab(tab.id as any)}
                    className={`flex items-center gap-1.5 px-3 py-2.5 border-b-2 transition-all whitespace-nowrap text-xs ${
                      watchSubTab === tab.id
                        ? "border-primary text-primary bg-primary/5 font-bold"
                        : "border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                    {tab.badge !== undefined && tab.badge > 0 && (
                      <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-primary/10 text-primary font-bold">
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Tab Content Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
              {/* ── GENERAL TAB ── */}
              {watchSubTab === "general" && (
                <div className="space-y-4">
                  {/* Duration Inputs: Hours, Minutes, Seconds */}
                  <div>
                    <div className="flex items-center justify-between">
                      <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Duration
                      </Label>
                      <span className="text-[11px] text-slate-400 font-mono">
                        Total: {formatTime(totalDurationSeconds)}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 mt-1.5">
                      <div>
                        <p className="text-[10px] text-slate-400 font-medium mb-1">Hours</p>
                        <Input
                          type="number"
                          min={0}
                          max={12}
                          value={durationHours}
                          onChange={(e) => setDurationHours(Number(e.target.value))}
                          className="h-9 text-center font-bold"
                        />
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 font-medium mb-1">Minutes</p>
                        <Input
                          type="number"
                          min={0}
                          max={59}
                          value={durationMins}
                          onChange={(e) => setDurationMins(Number(e.target.value))}
                          className="h-9 text-center font-bold"
                        />
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 font-medium mb-1">Seconds</p>
                        <Input
                          type="number"
                          min={0}
                          max={59}
                          value={durationSecs}
                          onChange={(e) => setDurationSecs(Number(e.target.value))}
                          className="h-9 text-center font-bold"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Show Brand Logo */}
                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800">
                    <div>
                      <p className="font-semibold text-slate-800 dark:text-slate-200">Show brand logo</p>
                      <p className="text-[11px] text-slate-400">Display academy logo inside watch room</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={showBrandLogo}
                      onChange={(e) => setShowBrandLogo(e.target.checked)}
                      className="w-4 h-4 accent-primary rounded cursor-pointer"
                    />
                  </div>

                  {/* Redirect After Webinar Ends */}
                  <div className="space-y-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-slate-800 dark:text-slate-200">Redirect after webinar ends</p>
                        <p className="text-[11px] text-slate-400">Auto-send attendees to offer/checkout link</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={redirectAfterEnds}
                        onChange={(e) => setRedirectAfterEnds(e.target.checked)}
                        className="w-4 h-4 accent-primary rounded cursor-pointer"
                      />
                    </div>
                    {redirectAfterEnds && (
                      <div className="pt-2">
                        <Label className="text-[11px] font-semibold text-slate-600">Redirect link</Label>
                        <Input
                          value={redirectUrl}
                          onChange={(e) => setRedirectUrl(e.target.value)}
                          placeholder="https://yourwebsite.com/checkout"
                          className="h-9 mt-1 text-xs"
                        />
                      </div>
                    )}
                  </div>

                  {/* Waiting Image / Poster */}
                  <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800">
                    <p className="font-semibold text-slate-800 dark:text-slate-200">Waiting image</p>
                    <p className="text-[11px] text-slate-400">Shown before attendee clicks Join Live Stream</p>
                    <Input
                      value={waitingImageUrl}
                      onChange={(e) => setWaitingImageUrl(e.target.value)}
                      placeholder="https://images.unsplash.com/... or poster URL"
                      className="h-9 text-xs mt-1"
                    />
                  </div>

                  {/* Allow Fullscreen */}
                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800">
                    <div>
                      <p className="font-semibold text-slate-800 dark:text-slate-200">Allow fullscreen</p>
                      <p className="text-[11px] text-slate-400">Allow viewers to expand to fullscreen</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={allowFullscreen}
                      onChange={(e) => setAllowFullscreen(e.target.checked)}
                      className="w-4 h-4 accent-primary rounded cursor-pointer"
                    />
                  </div>
                </div>
              )}

              {/* ── VIDEO TAB ── */}
              {watchSubTab === "video" && (
                <div className="space-y-4">
                  <div>
                    <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Video source</Label>
                    <div className="grid grid-cols-2 gap-2 mt-1.5">
                      <button
                        type="button"
                        onClick={() => setVideoType("youtube")}
                        className={`flex items-center justify-center gap-1.5 p-2.5 rounded-xl border text-xs font-semibold transition-all ${
                          videoType === "youtube"
                            ? "border-red-500 bg-red-500/10 text-red-600"
                            : "border-slate-200 text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        <Youtube size={15} className="text-red-500" /> Use link to video
                      </button>
                      <button
                        type="button"
                        onClick={() => setVideoType("upload")}
                        className={`flex items-center justify-center gap-1.5 p-2.5 rounded-xl border text-xs font-semibold transition-all ${
                          videoType === "upload"
                            ? "border-blue-500 bg-blue-500/10 text-blue-600"
                            : "border-slate-200 text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        <Upload size={15} className="text-blue-500" /> Upload video (1GB)
                      </button>
                    </div>
                  </div>

                  {videoType === "youtube" ? (
                    <div className="space-y-2">
                      <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        YouTube Video URL
                      </Label>
                      <Input
                        value={youtubeUrl}
                        onChange={(e) => setYoutubeUrl(e.target.value)}
                        placeholder="https://www.youtube.com/watch?v=..."
                        className="h-10 text-xs"
                      />
                      <p className="text-[11px] text-slate-400">
                        Supports unlisted & public YouTube videos. Controls are hidden for viewers to simulate real live streaming.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Direct Video (Upload File or Paste Link)
                      </Label>
                      <input
                        type="file"
                        ref={videoInputRef}
                        accept="video/mp4,video/webm,video/quicktime,video/x-matroska"
                        onChange={handleVideoUpload}
                        className="hidden"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => videoInputRef.current?.click()}
                        disabled={uploadingVideo}
                        className="w-full h-11 border-dashed border-2 gap-2 text-xs font-semibold"
                      >
                        <Upload size={15} />
                        <span>{uploadingVideo ? `Uploading... ${uploadProgress}%` : "Select video file from device (MP4, WebM)"}</span>
                      </Button>

                      <div className="relative flex py-1 items-center">
                        <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
                        <span className="flex-shrink mx-2 text-[10px] uppercase font-bold text-slate-400">OR PASTE DIRECT LINK</span>
                        <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
                      </div>

                      <div className="space-y-1.5">
                        <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          Video File URL (Direct Server / MP4 / Cloud Link)
                        </Label>
                        <Input
                          value={videoUrl}
                          onChange={(e) => {
                            const formatted = formatDirectVideoUrl(e.target.value);
                            setVideoUrl(formatted);
                            setVideoType("upload");
                          }}
                          placeholder="https://.../video.mp4 (e.g. S3, BunnyCDN, Google Drive, Wasabi link)"
                          className="h-10 text-xs font-mono"
                        />
                        <p className="text-[11px] text-slate-400">
                          Paste any direct video file link or Google Drive link for instant publishing without upload waiting time.
                        </p>
                      </div>

                      {videoUrl && (
                        <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 text-xs flex items-center justify-between">
                          <div className="flex items-center gap-1.5 truncate max-w-[80%] font-semibold">
                            <CheckCircle2 size={15} className="shrink-0 text-emerald-500" />
                            <span className="truncate font-mono">{videoUrl}</span>
                          </div>
                          <a
                            href={videoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="underline text-[11px] font-bold shrink-0 ml-2"
                          >
                            Preview
                          </a>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* ── OFFERS TAB ── */}
              {watchSubTab === "offers" && (
                <div className="space-y-3">
                  <Button
                    size="sm"
                    onClick={() => {
                      setOfferMin(Math.floor(currentTime / 60));
                      setOfferSec(currentTime % 60);
                      setShowOfferModal(true);
                    }}
                    className="h-8 px-3 gap-1.5 bg-primary text-white text-xs font-semibold"
                  >
                    <Plus size={13} /> Add Offer
                  </Button>

                  <p className="text-[11px] text-slate-400">
                    Timed CTA cards appear right on screen at your pitch moment, boosting webinar conversion rates.
                  </p>

                  <div className="space-y-2">
                    {timelineOffers.length === 0 ? (
                      <div className="text-center py-8 bg-slate-50 dark:bg-slate-900/30 rounded-xl p-4">
                        <Tag className="w-6 h-6 mx-auto text-slate-300 mb-2" />
                        <p className="font-semibold text-slate-600 dark:text-slate-300">No offers added yet</p>
                        <p className="text-[11px] text-slate-400 mt-1">Schedule checkout links & discounts on the video timeline.</p>
                      </div>
                    ) : (
                      timelineOffers.map((o, idx) => (
                        <div key={idx} className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/20 space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-slate-800 dark:text-slate-200">{o.title}</span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-amber-500/20 text-amber-700 font-mono font-bold">
                              At {formatTime(o.time_seconds)}
                            </span>
                          </div>
                          {o.price && <p className="text-xs font-bold text-emerald-600">{o.price}</p>}
                          <div className="flex items-center justify-between pt-1">
                            <a href={o.button_url} target="_blank" className="text-[11px] text-primary underline truncate max-w-[200px]">
                              {o.button_url}
                            </a>
                            <button
                              onClick={() => setTimelineOffers(timelineOffers.filter((_, i) => i !== idx))}
                              className="text-slate-400 hover:text-red-500"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* ── HANDOUTS TAB ── */}
              {watchSubTab === "handouts" && (
                <div className="space-y-3">
                  <Button
                    size="sm"
                    onClick={() => {
                      setHandoutMin(Math.floor(currentTime / 60));
                      setHandoutSec(currentTime % 60);
                      setShowHandoutModal(true);
                    }}
                    className="h-8 px-3 gap-1.5 bg-primary text-white text-xs font-semibold"
                  >
                    <Plus size={13} /> Add Handout
                  </Button>

                  <p className="text-[11px] text-slate-400">
                    Share downloadable PDF guides, templates or resources during the presentation.
                  </p>

                  <div className="space-y-2">
                    {timelineHandouts.length === 0 ? (
                      <div className="text-center py-8 bg-slate-50 rounded-xl p-4">
                        <FileText className="w-6 h-6 mx-auto text-slate-300 mb-2" />
                        <p className="font-semibold text-slate-600">No handouts scheduled</p>
                      </div>
                    ) : (
                      timelineHandouts.map((h, idx) => (
                        <div key={idx} className="p-3 rounded-xl bg-blue-500/5 border border-blue-500/20 flex items-center justify-between">
                          <div>
                            <span className="font-bold text-slate-800">{h.title}</span>
                            <span className="text-[10px] ml-2 px-1.5 py-0.5 rounded-md bg-blue-500/20 text-blue-700 font-mono font-bold">
                              At {formatTime(h.time_seconds)}
                            </span>
                          </div>
                          <button
                            onClick={() => setTimelineHandouts(timelineHandouts.filter((_, i) => i !== idx))}
                            className="text-slate-400 hover:text-red-500"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* ── POLLS TAB ── */}
              {watchSubTab === "polls" && (
                <div className="space-y-3">
                  <Button
                    size="sm"
                    onClick={() => {
                      setPollMin(Math.floor(currentTime / 60));
                      setPollSec(currentTime % 60);
                      setShowPollModal(true);
                    }}
                    className="h-8 px-3 gap-1.5 bg-primary text-white text-xs font-semibold"
                  >
                    <Plus size={13} /> Add Poll
                  </Button>

                  <p className="text-[11px] text-slate-400">
                    Engage attendees with live multiple-choice questions appearing at designated minutes.
                  </p>

                  <div className="space-y-2">
                    {timelinePolls.length === 0 ? (
                      <div className="text-center py-8 bg-slate-50 rounded-xl p-4">
                        <BarChart2 className="w-6 h-6 mx-auto text-slate-300 mb-2" />
                        <p className="font-semibold text-slate-600">No interactive polls</p>
                      </div>
                    ) : (
                      timelinePolls.map((p, idx) => (
                        <div key={idx} className="p-3 rounded-xl bg-violet-500/5 border border-violet-500/20 space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-slate-800">{p.question}</span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-violet-500/20 text-violet-700 font-mono font-bold">
                              At {formatTime(p.time_seconds)}
                            </span>
                          </div>
                          <ul className="text-[11px] text-slate-500 list-disc list-inside space-y-0.5">
                            {p.options.map((opt, i) => (
                              <li key={i}>{opt}</li>
                            ))}
                          </ul>
                          <div className="flex justify-end pt-1">
                            <button
                              onClick={() => setTimelinePolls(timelinePolls.filter((_, i) => i !== idx))}
                              className="text-slate-400 hover:text-red-500"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* ── CHAT SIMULATOR TAB ── */}
              {watchSubTab === "chat_simulator" && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Button
                      size="sm"
                      onClick={() => {
                        setNewChatMin(Math.floor(currentTime / 60));
                        setNewChatSec(currentTime % 60);
                        setShowChatModal(true);
                      }}
                      className="h-8 px-3 gap-1.5 bg-primary text-white text-xs font-semibold"
                    >
                      <Plus size={13} /> Add Chat Message
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleImportSampleChat}
                      className="h-8 px-2.5 gap-1.5 text-xs text-slate-600 border-slate-200"
                    >
                      <Sparkles size={12} className="text-amber-500" /> Quick Import (13 msgs)
                    </Button>
                  </div>

                  <p className="text-[11px] text-slate-400">
                    Simulated messages trigger automatically as video plays, giving the authentic feel of a packed live audience!
                  </p>

                  <div className="space-y-1.5 max-h-[460px] overflow-y-auto pr-1">
                    {simulatedChat.length === 0 ? (
                      <div className="text-center py-10 bg-slate-50 dark:bg-slate-900/30 rounded-xl p-4">
                        <MessageSquare className="w-6 h-6 mx-auto text-slate-300 mb-2" />
                        <p className="font-semibold text-slate-600">No simulated chat added</p>
                      </div>
                    ) : (
                      simulatedChat.map((m, idx) => (
                        <div
                          key={idx}
                          className="flex items-start justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-slate-800 dark:text-slate-100 truncate">
                                {m.sender_name}
                              </span>
                              <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-violet-500/10 text-violet-600 font-mono font-bold">
                                {formatTime(m.time_seconds)}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 break-words">
                              {m.message}
                            </p>
                          </div>
                          <button
                            onClick={() => {
                              setSimulatedChat(simulatedChat.filter((_, i) => i !== idx));
                              toast.success("Message removed");
                            }}
                            className="text-slate-400 hover:text-red-500 p-1"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* ── QUESTIONS TAB ── */}
              {watchSubTab === "questions" && (
                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-slate-50 border text-xs text-slate-600">
                    <p className="font-bold text-slate-800 flex items-center gap-1.5 mb-1">
                      <HelpCircle size={14} className="text-primary" /> Attendee Q&A Inbox
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Questions submitted by students via the "Ask a question" tab during the webinar appear here.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ── Center: Interactive Video Player & Timeline (5 cols) ────── */}
          <div className="lg:col-span-5 bg-white dark:bg-(--card-color) rounded-2xl border border-slate-200/80 dark:border-(--card-border-color) shadow-xs overflow-hidden flex flex-col h-auto lg:h-[calc(100vh-210px)] min-h-[560px]">
            {/* Top Attendee Preview Notice */}
            <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-100 dark:border-(--card-border-color) flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" /> ATTENDEE PREVIEW
              </span>
              <span className="font-mono text-xs font-bold text-slate-700 dark:text-slate-200">
                {formatTime(currentTime)} / {formatTime(totalDurationSeconds)}
              </span>
            </div>

            {/* Player Display Area */}
            <div className="flex-1 bg-black relative flex items-center justify-center overflow-hidden">
              {videoType === "upload" && videoUrl ? (
                <video
                  ref={videoElementRef}
                  src={videoUrl}
                  className="w-full h-full object-contain"
                  controls={false}
                />
              ) : videoType === "youtube" && youtubeUrl ? (
                <div className="w-full h-full relative overflow-hidden flex items-center justify-center">
                  <iframe
                    ref={previewIframeRef}
                    src={`https://www.youtube.com/embed/${extractYouTubeId(youtubeUrl)}?enablejsapi=1&autoplay=1&mute=0&controls=0&modestbranding=1&rel=0&iv_load_policy=3&disablekb=1&fs=0&playsinline=1&start=${previewSeekSec}`}
                    title="YouTube Preview"
                    className="border-0 select-none pointer-events-none"
                    style={{
                      width: "100%",
                      height: "calc(100% + 100px)",
                      marginTop: "-50px",
                      marginBottom: "-50px",
                      transform: "scale(1.15)",
                      transformOrigin: "center center",
                    }}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  />
                  {/* Click shield for builder preview */}
                  <div
                    className="absolute inset-0 z-10 cursor-pointer"
                    onClick={() => {
                      if (!isPlaying) {
                        setIsPlaying(true);
                        setPreviewMuted(false);
                      } else {
                        setIsPlaying(false);
                      }
                    }}
                    onContextMenu={(e) => e.preventDefault()}
                  />
                </div>
              ) : (
                <div className="text-center p-6 text-slate-400">
                  <Video size={40} className="mx-auto mb-2 opacity-50" />
                  <p className="text-xs font-semibold">No video attached yet</p>
                  <p className="text-[11px] mt-1">Configure video in Video source tab on the left.</p>
                </div>
              )}

              {/* Waiting / Pre-Start Poster Overlay */}
              {currentTime === 0 && !isPlaying && (
                <div className="absolute inset-0 bg-black/70 backdrop-blur-xs flex flex-col items-center justify-center text-white z-10 p-6 text-center">
                  <button
                    onClick={() => {
                      setIsPlaying(true);
                      setPreviewMuted(false);
                      sendPreviewYtCommand("unMute");
                      sendPreviewYtCommand("setVolume", [100]);
                      sendPreviewYtCommand("playVideo");
                    }}
                    className="w-16 h-16 rounded-full bg-primary/90 hover:bg-primary flex items-center justify-center mb-3 shadow-2xl transition-transform hover:scale-105 cursor-pointer"
                  >
                    <Play size={28} className="fill-white ml-1" />
                  </button>
                  <h3 className="font-bold text-base tracking-wide">START THE WEBINAR</h3>
                  <p className="text-xs text-slate-300 mt-1 max-w-xs">
                    Attendee view displays this waiting screen until they click start.
                  </p>
                </div>
              )}

              {/* Timed Offer Overlay in Preview! */}
              {currentActiveOffer && (
                <div className="absolute bottom-4 left-4 right-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-3.5 rounded-xl border border-amber-500/30 shadow-2xl flex items-center justify-between gap-3 animate-in slide-in-from-bottom-3 duration-300 z-20">
                  <div className="min-w-0">
                    <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-amber-500 text-white uppercase tracking-wider">
                      LIVE OFFER
                    </span>
                    <p className="font-bold text-slate-900 dark:text-white text-xs mt-1 truncate">
                      {currentActiveOffer.title}
                    </p>
                    {currentActiveOffer.price && (
                      <p className="text-xs font-bold text-emerald-600">{currentActiveOffer.price}</p>
                    )}
                  </div>
                  <a
                    href={currentActiveOffer.button_url}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-2 rounded-lg bg-primary hover:bg-primary/90 text-white font-bold text-xs shrink-0 shadow-xs"
                  >
                    {currentActiveOffer.button_text}
                  </a>
                </div>
              )}

              {/* Timed Poll Overlay in Preview */}
              {currentActivePoll && !currentActiveOffer && (
                <div className="absolute bottom-4 left-4 right-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-3.5 rounded-xl border border-violet-500/30 shadow-2xl space-y-2 animate-in slide-in-from-bottom-3 duration-300 z-20">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-violet-600 text-white uppercase">
                      INTERACTIVE POLL
                    </span>
                    <span className="text-[10px] text-slate-400">Voting open</span>
                  </div>
                  <p className="font-bold text-xs text-slate-900 dark:text-white">{currentActivePoll.question}</p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {currentActivePoll.options.map((opt, i) => (
                      <button
                        key={i}
                        className="p-1.5 text-left rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-medium hover:bg-primary/10 hover:text-primary transition-colors truncate"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Timed Handout Overlay in Preview */}
              {currentActiveHandout && !currentActiveOffer && !currentActivePoll && (
                <div className="absolute bottom-4 left-4 right-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-3.5 rounded-xl border border-blue-500/30 shadow-2xl flex items-center justify-between gap-3 animate-in slide-in-from-bottom-3 duration-300 z-20">
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-600 text-white uppercase">
                      HANDOUT
                    </span>
                    <p className="font-bold text-xs text-slate-900 dark:text-white mt-1 truncate">
                      {currentActiveHandout.title}
                    </p>
                  </div>
                  <a
                    href={currentActiveHandout.file_url}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold flex items-center gap-1 shrink-0"
                  >
                    <Download size={12} /> Download
                  </a>
                </div>
              )}
            </div>

            {/* ── Interactive Timeline ── */}
            <div className="p-4 bg-slate-50 dark:bg-slate-900/80 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs relative">
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      const nextPlaying = !isPlaying;
                      setIsPlaying(nextPlaying);
                      if (nextPlaying) {
                        setPreviewMuted(false);
                      }
                    }}
                    className="h-8 w-8 p-0 rounded-lg bg-white dark:bg-slate-800 text-primary"
                  >
                    {isPlaying ? <Pause size={14} /> : <Play size={14} className="fill-primary" />}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setPreviewMuted(!previewMuted)}
                    className="h-8 w-8 p-0 rounded-lg text-slate-600 dark:text-slate-300 hover:text-primary"
                    title={previewMuted ? "Unmute preview sound" : "Mute preview sound"}
                  >
                    {previewMuted ? <VolumeX size={15} className="text-red-500" /> : <Volume2 size={15} className="text-emerald-500" />}
                  </Button>
                  <span className="text-[11px] font-mono font-semibold text-slate-600 dark:text-slate-300">
                    {formatTime(currentTime)} / {formatTime(totalDurationSeconds)}
                  </span>
                </div>

                {/* Timeline + Menu */}
                <div className="relative">
                  <Button
                    size="sm"
                    onClick={() => setShowTimelinePlusMenu(!showTimelinePlusMenu)}
                    className="h-8 px-3 gap-1.5 text-xs bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow-md cursor-pointer transition-all"
                  >
                    <Plus size={14} /> Add Cue at {formatTime(currentTime)}
                  </Button>

                  {showTimelinePlusMenu && (
                    <div className="absolute right-0 bottom-full mb-2 w-56 bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-800 py-1.5 z-40 animate-in fade-in zoom-in-95">
                      <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                        <span>Add Cue @ {formatTime(currentTime)}</span>
                        <span className="text-primary font-mono">{currentTime}s</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setOfferMin(Math.floor(currentTime / 60));
                          setOfferSec(currentTime % 60);
                          setShowOfferModal(true);
                          setShowTimelinePlusMenu(false);
                        }}
                        className="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2.5 transition-colors cursor-pointer"
                      >
                        <Tag size={14} className="text-amber-500" />
                        <div>
                          <div className="font-semibold">Add offer</div>
                          <div className="text-[10px] text-slate-400">Timed CTA banner & buy button</div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPollMin(Math.floor(currentTime / 60));
                          setPollSec(currentTime % 60);
                          setShowPollModal(true);
                          setShowTimelinePlusMenu(false);
                        }}
                        className="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2.5 transition-colors cursor-pointer"
                      >
                        <BarChart2 size={14} className="text-violet-500" />
                        <div>
                          <div className="font-semibold">Add poll</div>
                          <div className="text-[10px] text-slate-400">Interactive attendee poll</div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setHandoutMin(Math.floor(currentTime / 60));
                          setHandoutSec(currentTime % 60);
                          setShowHandoutModal(true);
                          setShowTimelinePlusMenu(false);
                        }}
                        className="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2.5 transition-colors cursor-pointer"
                      >
                        <FileText size={14} className="text-blue-500" />
                        <div>
                          <div className="font-semibold">Add handout</div>
                          <div className="text-[10px] text-slate-400">Downloadable file / PDF resource</div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setNewChatMin(Math.floor(currentTime / 60));
                          setNewChatSec(currentTime % 60);
                          setShowChatModal(true);
                          setShowTimelinePlusMenu(false);
                        }}
                        className="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2.5 border-t border-slate-100 dark:border-slate-800 mt-1 pt-2 transition-colors cursor-pointer"
                      >
                        <MessageSquare size={14} className="text-emerald-500" />
                        <div>
                          <div className="font-semibold">Add chat simulator message</div>
                          <div className="text-[10px] text-slate-400">Simulate realistic attendee chat</div>
                        </div>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Visual Interactive Timeline Scrubber Track with Pins */}
              <div className="relative pt-2 pb-1 select-none">
                {/* Timeline Rail */}
                <div
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const clickX = e.clientX - rect.left;
                    const pct = Math.max(0, Math.min(1, clickX / rect.width));
                    const newSec = Math.round(pct * Math.max(10, totalDurationSeconds));
                    setCurrentTime(newSec);
                    setPreviewSeekSec(newSec);
                  }}
                  className="relative h-3 w-full bg-slate-200 dark:bg-slate-800 rounded-full cursor-pointer overflow-visible group/rail"
                >
                  {/* Progress Fill */}
                  <div
                    className="absolute top-0 left-0 bottom-0 bg-primary/70 rounded-full transition-all pointer-events-none"
                    style={{
                      width: `${totalDurationSeconds > 0 ? (currentTime / totalDurationSeconds) * 100 : 0}%`,
                    }}
                  />

                  {/* Playhead Scrubber Handle */}
                  <div
                    className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 bg-primary rounded-full shadow-lg border-2 border-white dark:border-slate-900 pointer-events-none transition-all group-hover/rail:scale-125 z-30"
                    style={{
                      left: `${totalDurationSeconds > 0 ? (currentTime / totalDurationSeconds) * 100 : 0}%`,
                    }}
                  />

                  {/* Event Pins along timeline */}
                  {timelineMarkers.map((sec) => {
                    const percent = totalDurationSeconds > 0 ? (sec / totalDurationSeconds) * 100 : 0;
                    const markerInfo = timelineMarkersMap[sec];
                    if (!markerInfo) return null;
                    const isSelected = Math.abs(currentTime - sec) <= 2;

                    let pinBg = "bg-emerald-500 text-white";
                    let PinIcon = MessageSquare;
                    if (markerInfo.types.includes("offer")) {
                      pinBg = "bg-amber-500 text-white";
                      PinIcon = Tag;
                    } else if (markerInfo.types.includes("poll")) {
                      pinBg = "bg-violet-500 text-white";
                      PinIcon = BarChart2;
                    } else if (markerInfo.types.includes("handout")) {
                      pinBg = "bg-blue-500 text-white";
                      PinIcon = FileText;
                    }

                    return (
                      <div
                        key={sec}
                        style={{ left: `${percent}%` }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setCurrentTime(sec);
                          setPreviewSeekSec(sec);
                        }}
                        className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 z-20 cursor-pointer group/pin ${
                          isSelected ? "scale-125 z-30" : "hover:scale-125 hover:z-30"
                        } transition-transform`}
                        title={`${formatTime(sec)}: ${markerInfo.count} events`}
                      >
                        <div
                          className={`w-5 h-5 rounded-full ${pinBg} flex items-center justify-center shadow-md border-2 border-white dark:border-slate-900 text-[10px] font-bold`}
                        >
                          {markerInfo.count > 1 ? (
                            <span className="text-[9px] font-extrabold">{markerInfo.count}</span>
                          ) : (
                            <PinIcon size={10} />
                          )}
                        </div>

                        {/* Pin Hover Tooltip */}
                        <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 hidden group-hover/pin:flex flex-col bg-slate-900 text-white text-[10px] py-1.5 px-2.5 rounded-lg shadow-2xl border border-slate-700 whitespace-nowrap z-40 pointer-events-none">
                          <span className="font-mono font-bold text-amber-300">{formatTime(sec)}</span>
                          {markerInfo.items.slice(0, 3).map((it, idx) => (
                            <span key={idx} className="text-slate-200 truncate max-w-[200px]">
                              {it._kind === "chat"
                                ? `💬 ${it.sender_name}: ${it.message}`
                                : it._kind === "offer"
                                ? `🎁 ${it.title}`
                                : it._kind === "poll"
                                ? `📊 ${it.question}`
                                : `📄 ${it.title}`}
                            </span>
                          ))}
                          {markerInfo.items.length > 3 && (
                            <span className="text-slate-400 text-[9px]">+{markerInfo.items.length - 3} more</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Time Labels */}
                <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1.5">
                  <span>00:00:00</span>
                  <span className="font-semibold text-primary">{formatTime(currentTime)}</span>
                  <span>{formatTime(totalDurationSeconds)}</span>
                </div>
              </div>

              {/* Instructional Subtitle exactly matching customer video */}
              <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center py-0.5">
                This is your webinar timeline. Click anywhere on the timeline to preview specific times throughout the event.
              </p>

              {/* Visual Cue markers list (chips) */}
              {timelineMarkers.length > 0 && (
                <div className="flex items-center gap-1.5 overflow-x-auto py-1 mt-1 no-scrollbar">
                  {timelineMarkers.map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => {
                        setCurrentTime(sec);
                        setPreviewSeekSec(sec);
                      }}
                      className={`text-[10px] px-2.5 py-1 rounded-md font-mono flex items-center gap-1.5 shrink-0 border transition-all cursor-pointer ${
                        Math.abs(currentTime - sec) <= 2
                          ? "bg-primary text-white border-primary shadow-xs font-bold"
                          : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-primary"
                      }`}
                    >
                      <span>{timelineMarkersMap[sec]?.count || 0} cues</span>
                      <ChevronRight size={10} />
                      <span>{formatTime(sec)}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ── Right: Live Simulated Chat Stream (3 cols) ──────────────── */}
          <div className="lg:col-span-3 bg-white dark:bg-(--card-color) rounded-2xl border border-slate-200/80 dark:border-(--card-border-color) shadow-xs overflow-hidden flex flex-col h-auto lg:h-[calc(100vh-210px)] min-h-[560px]">
            {/* Tabs: "Chat" and "Ask a question" */}
            <div className="flex border-b border-slate-100 dark:border-(--card-border-color) text-xs font-bold">
              <button
                onClick={() => setActiveRightTab("chat")}
                className={`flex-1 py-3 text-center border-b-2 transition-all ${
                  activeRightTab === "chat"
                    ? "border-primary text-primary"
                    : "border-transparent text-slate-400 hover:text-slate-600"
                }`}
              >
                Chat ({previewMessages.length})
              </button>
              <button
                onClick={() => setActiveRightTab("question")}
                className={`flex-1 py-3 text-center border-b-2 transition-all ${
                  activeRightTab === "question"
                    ? "border-primary text-primary"
                    : "border-transparent text-slate-400 hover:text-slate-600"
                }`}
              >
                Ask a question
              </button>
            </div>

            {/* Chat Body */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2 text-xs">
              {previewMessages.length === 0 ? (
                <div className="text-center py-16 text-slate-400">
                  <MessageSquare size={24} className="mx-auto mb-2 opacity-40" />
                  <p className="font-semibold">No messages yet at {formatTime(currentTime)}</p>
                  <p className="text-[11px] mt-0.5">Scrub forward to trigger scheduled chats.</p>
                </div>
              ) : (
                previewMessages.map((m, idx) => (
                  <div key={idx} className="space-y-0.5">
                    <span className="font-bold text-primary mr-1">{m.sender_name}:</span>
                    <span className="text-slate-700 dark:text-slate-200">{m.message}</span>
                  </div>
                ))
              )}
            </div>

            {/* Bottom Test Chat Input */}
            <div className="p-3 border-t border-slate-100 dark:border-(--card-border-color) bg-slate-50/50 dark:bg-slate-900/30">
              <p className="text-[11px] text-slate-400 text-center">
                Preview updates in real-time with timeline scrubber
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ── STEP 4: OTHER (Password Protection & Redirect) ────────────────── */}
      {wizardStep === "other" && (
        <div className="bg-white dark:bg-(--card-color) rounded-2xl border border-slate-200/80 dark:border-(--card-border-color) p-6 shadow-xs space-y-6">
          <div className="border-b border-slate-100 dark:border-(--card-border-color) pb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-primary" /> Advanced & Security Settings
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Configure room password protection, post-webinar redirect links and session security.
            </p>
          </div>

          <div className="space-y-4 max-w-xl">
            {/* Password Protection */}
            <div className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold text-xs text-slate-800 dark:text-slate-200">
                    Password Protected Room
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Require attendees to enter a password to enter the watch room.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={passwordEnabled}
                  onChange={(e) => setPasswordEnabled(e.target.checked)}
                  className="w-4 h-4 accent-primary rounded cursor-pointer"
                />
              </div>

              {passwordEnabled && (
                <div className="pt-2">
                  <Label className="text-[11px] font-semibold text-slate-600">Room Password</Label>
                  <Input
                    type="text"
                    value={roomPassword}
                    onChange={(e) => setRoomPassword(e.target.value)}
                    placeholder="e.g. VIP2026"
                    className="h-9 mt-1 text-xs font-mono"
                  />
                </div>
              )}
            </div>

            {/* Post-Webinar Redirect */}
            <div className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold text-xs text-slate-800 dark:text-slate-200">
                    Auto-Redirect Attendees When Webinar Ends
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Forward attendees directly to a checkout page, WhatsApp group, or registration link.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={redirectAfterEnds}
                  onChange={(e) => setRedirectAfterEnds(e.target.checked)}
                  className="w-4 h-4 accent-primary rounded cursor-pointer"
                />
              </div>

              {redirectAfterEnds && (
                <div className="pt-2">
                  <Label className="text-[11px] font-semibold text-slate-600">Destination URL</Label>
                  <Input
                    value={redirectUrl}
                    onChange={(e) => setRedirectUrl(e.target.value)}
                    placeholder="https://autoadssolution.in/checkout"
                    className="h-9 mt-1 text-xs"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: Add Webinar Date (Schedule Modal) ───────────────────────── */}
      {showScheduleModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">Add Webinar Date</h3>
              <button onClick={() => setShowScheduleModal(false)} className="text-slate-400 hover:text-slate-600">
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <Label className="text-[11px] font-semibold">Schedule Type</Label>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  <button
                    type="button"
                    onClick={() => setNewSessionType("ongoing")}
                    className={`p-2 rounded-xl border font-semibold text-center transition-all ${
                      newSessionType === "ongoing"
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-slate-200 text-slate-600"
                    }`}
                  >
                    Ongoing (Recurring)
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewSessionType("specific")}
                    className={`p-2 rounded-xl border font-semibold text-center transition-all ${
                      newSessionType === "specific"
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-slate-200 text-slate-600"
                    }`}
                  >
                    Specific Date
                  </button>
                </div>
              </div>

              {newSessionType === "ongoing" ? (
                <div>
                  <Label className="text-[11px] font-semibold">Day of Week</Label>
                  <select
                    value={newSessionDay}
                    onChange={(e) => setNewSessionDay(e.target.value)}
                    className="w-full h-9 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 text-xs mt-1"
                  >
                    {["Every Day", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <Label className="text-[11px] font-semibold">Select Date</Label>
                  <Input
                    type="date"
                    value={newSessionDate}
                    onChange={(e) => setNewSessionDate(e.target.value)}
                    className="h-9 mt-1 text-xs"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-[11px] font-semibold">Time</Label>
                  <Input
                    type="text"
                    value={newSessionTime}
                    onChange={(e) => setNewSessionTime(e.target.value)}
                    placeholder="08:00 PM"
                    className="h-9 mt-1 text-xs"
                  />
                </div>
                <div>
                  <Label className="text-[11px] font-semibold">Timezone</Label>
                  <select
                    value={newSessionTimeZone}
                    onChange={(e) => setNewSessionTimeZone(e.target.value)}
                    className="w-full h-9 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 text-xs mt-1"
                  >
                    <option value="Asia/Kolkata (IST)">Asia/Kolkata (IST)</option>
                    <option value="UTC">UTC</option>
                    <option value="America/New_York (EST)">America/New_York (EST)</option>
                    <option value="Europe/London (GMT)">Europe/London (GMT)</option>
                    <option value="Asia/Dubai (GST)">Asia/Dubai (GST)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t">
              <Button variant="outline" size="sm" onClick={() => setShowScheduleModal(false)} className="text-xs">
                Cancel
              </Button>
              <Button size="sm" onClick={handleAddSession} className="bg-primary text-white text-xs">
                Add Session
              </Button>
            </div>
          </div>
        </div>
      )}

            {/* ── MODAL: Add new chat simulator message ─────────────────────────── */}
      {showChatModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b pb-3 border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">Add new chat simulator message</h3>
                <div className="flex items-center gap-3 text-xs text-indigo-600 dark:text-indigo-400 mt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setWatchSubTab("chat_simulator");
                      setShowChatModal(false);
                    }}
                    className="hover:underline font-medium cursor-pointer"
                  >
                    Show chat simulator messages ({simulatedChat.length})
                  </button>
                  <span className="text-slate-300 dark:text-slate-700">|</span>
                  <button
                    type="button"
                    onClick={handleImportSampleChat}
                    className="hover:underline font-medium cursor-pointer"
                  >
                    Import chat messages
                  </button>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowChatModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              {/* Chat Username */}
              <div>
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Chat username</Label>
                  <div className="flex items-center gap-1 overflow-x-auto text-[10px]">
                    <span className="text-slate-400">Quick:</span>
                    {["faizan", "zaheed khan", "rahul", "nikita", "mukul", "priya", "amit"].map((name) => (
                      <button
                        key={name}
                        type="button"
                        onClick={() => setNewChatName(name)}
                        className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-slate-600 dark:text-slate-300 hover:text-indigo-600 text-[10px] cursor-pointer"
                      >
                        {name}
                      </button>
                    ))}
                  </div>
                </div>
                <Input
                  value={newChatName}
                  onChange={(e) => setNewChatName(e.target.value)}
                  placeholder="e.g. faizan or zaheed khan"
                  className="h-10 mt-1.5 text-xs rounded-xl"
                  autoFocus
                />
              </div>

              {/* Chat Text */}
              <div>
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Chat text</Label>
                  <div className="flex items-center gap-1 overflow-x-auto text-[10px]">
                    <span className="text-slate-400">Quick:</span>
                    {["yes sir", "clear audio", "done sir", "great explanation", "bonus valid?"].map((msg) => (
                      <button
                        key={msg}
                        type="button"
                        onClick={() => setNewChatMessage(msg)}
                        className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-slate-600 dark:text-slate-300 hover:text-indigo-600 text-[10px] cursor-pointer"
                      >
                        {msg}
                      </button>
                    ))}
                  </div>
                </div>
                <Input
                  value={newChatMessage}
                  onChange={(e) => setNewChatMessage(e.target.value)}
                  placeholder="e.g. yes sir"
                  className="h-10 mt-1.5 text-xs rounded-xl"
                />
              </div>

              {/* Timing (Auto-filled from video playback) */}
              <div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Display time in minutes</Label>
                    <Input
                      type="number"
                      min={0}
                      value={newChatMin}
                      onChange={(e) => setNewChatMin(Number(e.target.value))}
                      className="h-10 mt-1 text-center font-bold text-sm rounded-xl"
                    />
                  </div>
                  <div>
                    <Label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Display time in seconds</Label>
                    <Input
                      type="number"
                      min={0}
                      max={59}
                      value={newChatSec}
                      onChange={(e) => setNewChatSec(Number(e.target.value))}
                      className="h-10 mt-1 text-center font-bold text-sm rounded-xl"
                    />
                  </div>
                </div>
                <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                  <Clock size={11} className="text-indigo-400" />
                  Auto-synced with current video position: <span className="font-mono font-semibold text-primary">{formatTime(newChatMin * 60 + newChatSec)}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowChatModal(false)}
                className="text-xs rounded-xl"
              >
                Cancel
              </Button>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    if (!newChatMessage.trim()) {
                      toast.error("Message content is required");
                      return;
                    }
                    const sec = newChatMin * 60 + newChatSec;
                    const msgItem: ISimulatedChat = {
                      sender_name: newChatName.trim() || "Student",
                      message: newChatMessage.trim(),
                      time_seconds: sec,
                    };
                    setSimulatedChat((prev) => [...prev, msgItem].sort((a, b) => a.time_seconds - b.time_seconds));
                    setNewChatMessage("");
                    toast.success(`Message added at ${formatTime(sec)}! Add another.`);
                  }}
                  className="text-xs text-indigo-600 border-indigo-200 dark:border-indigo-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 rounded-xl cursor-pointer"
                >
                  <Plus size={13} /> Add & Create Another
                </Button>
                <Button
                  size="sm"
                  onClick={handleAddChatMessage}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl px-4 cursor-pointer shadow-md"
                >
                  Add Chat Message
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: Add Timed Offer Banner ────────────────────────────────── */}
      {showOfferModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b pb-3 border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Tag className="w-5 h-5 text-amber-500" />
                <h3 className="font-bold text-base text-slate-900 dark:text-white">Add new timed offer</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowOfferModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              <div>
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Offer Title</Label>
                <Input
                  value={offerTitle}
                  onChange={(e) => setOfferTitle(e.target.value)}
                  placeholder="e.g. Special Discount 50% OFF"
                  className="h-10 mt-1.5 text-xs rounded-xl"
                  autoFocus
                />
              </div>

              <div>
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Offer Subtitle / Description (Optional)</Label>
                <textarea
                  value={offerDesc}
                  onChange={(e) => setOfferDesc(e.target.value)}
                  placeholder="e.g. Only for first 10 live action takers! Special bonus included."
                  rows={2}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs mt-1.5 resize-none bg-transparent"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Button Call-to-Action Text</Label>
                  <Input
                    value={offerBtnText}
                    onChange={(e) => setOfferBtnText(e.target.value)}
                    placeholder="Claim Offer Now"
                    className="h-10 mt-1.5 text-xs rounded-xl"
                  />
                </div>
                <div>
                  <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Price Tag / Badge</Label>
                  <Input
                    value={offerPrice}
                    onChange={(e) => setOfferPrice(e.target.value)}
                    placeholder="₹4,999 (Was ₹9,999)"
                    className="h-10 mt-1.5 text-xs rounded-xl"
                  />
                </div>
              </div>

              <div>
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Checkout / Target URL</Label>
                <Input
                  value={offerBtnUrl}
                  onChange={(e) => setOfferBtnUrl(e.target.value)}
                  placeholder="https://autoadssolution.in/checkout"
                  className="h-10 mt-1.5 text-xs rounded-xl"
                />
              </div>

              {/* Timing */}
              <div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Display time in minutes</Label>
                    <Input
                      type="number"
                      min={0}
                      value={offerMin}
                      onChange={(e) => setOfferMin(Number(e.target.value))}
                      className="h-10 mt-1 text-center font-bold text-sm rounded-xl"
                    />
                  </div>
                  <div>
                    <Label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Display time in seconds</Label>
                    <Input
                      type="number"
                      min={0}
                      max={59}
                      value={offerSec}
                      onChange={(e) => setOfferSec(Number(e.target.value))}
                      className="h-10 mt-1 text-center font-bold text-sm rounded-xl"
                    />
                  </div>
                </div>
                <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                  <Clock size={11} className="text-amber-400" />
                  Auto-synced with video position: <span className="font-mono font-semibold text-amber-400">{formatTime(offerMin * 60 + offerSec)}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowOfferModal(false)}
                className="text-xs rounded-xl"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleAddOffer}
                className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-xl px-5 cursor-pointer shadow-md"
              >
                Add Offer
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: Add Interactive Poll ───────────────────────────────────── */}
      {showPollModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b pb-3 border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <BarChart2 className="w-5 h-5 text-violet-500" />
                <h3 className="font-bold text-base text-slate-900 dark:text-white">Add new interactive poll</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowPollModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              <div>
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Poll Question</Label>
                <Input
                  value={pollQuestion}
                  onChange={(e) => setPollQuestion(e.target.value)}
                  placeholder="e.g. Have you run Facebook ads before?"
                  className="h-10 mt-1.5 text-xs rounded-xl"
                  autoFocus
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Poll Options</Label>
                  <button
                    type="button"
                    onClick={() => setPollOptions([...pollOptions, `Option ${pollOptions.length + 1}`])}
                    className="text-xs text-violet-600 hover:underline flex items-center gap-1 cursor-pointer font-medium"
                  >
                    <Plus size={12} /> Add option
                  </button>
                </div>
                <div className="space-y-2">
                  {pollOptions.map((opt, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <Input
                        value={opt}
                        onChange={(e) => {
                          const updated = [...pollOptions];
                          updated[i] = e.target.value;
                          setPollOptions(updated);
                        }}
                        placeholder={`Option ${i + 1}`}
                        className="h-9 text-xs rounded-xl"
                      />
                      {pollOptions.length > 2 && (
                        <button
                          type="button"
                          onClick={() => setPollOptions(pollOptions.filter((_, idx) => idx !== i))}
                          className="text-slate-400 hover:text-red-500 p-1.5"
                        >
                          <X size={14} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Timing */}
              <div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Display time in minutes</Label>
                    <Input
                      type="number"
                      min={0}
                      value={pollMin}
                      onChange={(e) => setPollMin(Number(e.target.value))}
                      className="h-10 mt-1 text-center font-bold text-sm rounded-xl"
                    />
                  </div>
                  <div>
                    <Label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Display time in seconds</Label>
                    <Input
                      type="number"
                      min={0}
                      max={59}
                      value={pollSec}
                      onChange={(e) => setPollSec(Number(e.target.value))}
                      className="h-10 mt-1 text-center font-bold text-sm rounded-xl"
                    />
                  </div>
                </div>
                <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                  <Clock size={11} className="text-violet-400" />
                  Auto-synced with video position: <span className="font-mono font-semibold text-violet-400">{formatTime(pollMin * 60 + pollSec)}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowPollModal(false)}
                className="text-xs rounded-xl"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleAddPoll}
                className="bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold rounded-xl px-5 cursor-pointer shadow-md"
              >
                Add Poll
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: Add Downloadable Handout ──────────────────────────────── */}
      {showHandoutModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b pb-3 border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-500" />
                <h3 className="font-bold text-base text-slate-900 dark:text-white">Add new downloadable handout</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowHandoutModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              <div>
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Handout Title</Label>
                <Input
                  value={handoutTitle}
                  onChange={(e) => setHandoutTitle(e.target.value)}
                  placeholder="e.g. Ad Copy Cheatsheet & Formulas PDF"
                  className="h-10 mt-1.5 text-xs rounded-xl"
                  autoFocus
                />
              </div>

              <div>
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Download URL</Label>
                <Input
                  value={handoutFileUrl}
                  onChange={(e) => setHandoutFileUrl(e.target.value)}
                  placeholder="https://autoadssolution.in/downloads/cheatsheet.pdf"
                  className="h-10 mt-1.5 text-xs rounded-xl font-mono text-[11px]"
                />
              </div>

              {/* Timing */}
              <div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Display time in minutes</Label>
                    <Input
                      type="number"
                      min={0}
                      value={handoutMin}
                      onChange={(e) => setHandoutMin(Number(e.target.value))}
                      className="h-10 mt-1 text-center font-bold text-sm rounded-xl"
                    />
                  </div>
                  <div>
                    <Label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Display time in seconds</Label>
                    <Input
                      type="number"
                      min={0}
                      max={59}
                      value={handoutSec}
                      onChange={(e) => setHandoutSec(Number(e.target.value))}
                      className="h-10 mt-1 text-center font-bold text-sm rounded-xl"
                    />
                  </div>
                </div>
                <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                  <Clock size={11} className="text-blue-400" />
                  Auto-synced with video position: <span className="font-mono font-semibold text-blue-400">{formatTime(handoutMin * 60 + handoutSec)}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowHandoutModal(false)}
                className="text-xs rounded-xl"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleAddHandout}
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl px-5 cursor-pointer shadow-md"
              >
                Add Handout
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
