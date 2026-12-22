"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Video,
  Plus,
  Edit2,
  Trash2,
  Radio,
  Clock,
  CalendarDays,
  X,
  Upload,
  Youtube,
  Play,
  ExternalLink,
  Search,
  Users,
  ArrowLeft,
  BookOpen,
  CheckCircle,
  GraduationCap,
  Settings,
  BarChart2,
} from "lucide-react";
import { Button } from "@/src/elements/ui/button";
import { Badge } from "@/src/elements/ui/badge";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { API_BASE_URL } from "@/src/constants/route";

// ─── Types ───────────────────────────────────────────────────────────────────
interface IWebinar {
  _id: string;
  course_id: string;
  title: string;
  description?: string;
  scheduled_at: string;
  duration_minutes: number;
  video_type: "youtube" | "upload";
  youtube_url?: string;
  youtube_video_id?: string;
  video_url?: string;
  video_filename?: string;
  status: "scheduled" | "live" | "completed" | "cancelled";
  is_chat_enabled: boolean;
  created_at: string;
  course?: { title: string; _id: string };
}

interface ICourse {
  _id: string;
  title: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
function formatDateTime(dt: string) {
  return new Date(dt).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getStatusBadge(status: string) {
  switch (status) {
    case "live":
      return <Badge className="bg-red-500 hover:bg-red-600 text-white gap-1 animate-pulse">🔴 Live Now</Badge>;
    case "scheduled":
      return <Badge className="bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">Upcoming</Badge>;
    case "completed":
      return <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">Replay Available</Badge>;
    case "cancelled":
      return <Badge variant="secondary">Cancelled</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

const TABS = ["all", "live", "upcoming", "completed"] as const;
type TabType = (typeof TABS)[number];

// ─── Upload progress helper ───────────────────────────────────────────────────
function uploadFileWithProgress(
  url: string,
  formData: FormData,
  onProgress: (pct: number) => void
): Promise<any> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);
    xhr.upload.addEventListener("progress", (e) => {
      if (e.lengthComputable) {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    });
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(JSON.parse(xhr.responseText));
      } else {
        reject(new Error(xhr.responseText || "Upload failed"));
      }
    };
    xhr.onerror = () => reject(new Error("Network error during upload"));
    xhr.send(formData);
  });
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function LiveWebinars() {
  const [webinars, setWebinars] = useState<IWebinar[]>([]);
  const [courses, setCourses] = useState<ICourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [courseFilter, setCourseFilter] = useState("all");

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [editingWebinar, setEditingWebinar] = useState<IWebinar | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  // Form state
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [formTitle, setFormTitle] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formScheduledAt, setFormScheduledAt] = useState("");
  const [formDuration, setFormDuration] = useState(60);
  const [formVideoType, setFormVideoType] = useState<"youtube" | "upload">("upload");
  const [formYoutubeUrl, setFormYoutubeUrl] = useState("");
  const [formStatus, setFormStatus] = useState("scheduled");

  // Video upload state
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [existingVideoUrl, setExistingVideoUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const videoInputRef = useRef<HTMLInputElement>(null);

  // ── Fetch data ─────────────────────────────────────────────────────────────
  const fetchWebinars = useCallback(async () => {
    try {
      setLoading(true);
      const coursesRes = await fetch(`${API_BASE_URL}/courses?limit=200`);
      const coursesData = await coursesRes.json();
      const courseList: ICourse[] = coursesData?.data || [];
      setCourses(courseList);

      const webinarPromises = courseList.map((c) =>
        fetch(`${API_BASE_URL}/courses/${c._id}/webinars`)
          .then((r) => r.json())
          .then((d) => (d.data || []).map((w: IWebinar) => ({ ...w, course: { _id: c._id, title: c.title } })))
          .catch(() => [])
      );
      const allWebinars: IWebinar[][] = await Promise.all(webinarPromises);
      const flat = allWebinars
        .flat()
        .sort((a, b) => new Date(b.scheduled_at).getTime() - new Date(a.scheduled_at).getTime());
      setWebinars(flat);
    } catch {
      toast.error("Failed to load webinars");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWebinars();
  }, [fetchWebinars]);

  // ── Stats counts ────────────────────────────────────────────────────────────
  const liveCount = webinars.filter((w) => w.status === "live").length;
  const upcomingCount = webinars.filter((w) => w.status === "scheduled" && new Date(w.scheduled_at) > new Date()).length;
  const completedCount = webinars.filter((w) => w.status === "completed" || (w.status === "scheduled" && new Date(w.scheduled_at) <= new Date())).length;

  // ── Filtered webinars ───────────────────────────────────────────────────────
  const filtered = webinars.filter((w) => {
    const matchSearch =
      !searchTerm ||
      w.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      w.course?.title.toLowerCase().includes(searchTerm.toLowerCase());

    const matchCourse = courseFilter === "all" || w.course_id === courseFilter;

    const now = new Date();
    const scheduledAt = new Date(w.scheduled_at);

    if (!matchCourse || !matchSearch) return false;

    if (activeTab === "live") return w.status === "live";
    if (activeTab === "upcoming") return w.status === "scheduled" && scheduledAt > now;
    if (activeTab === "completed") return w.status === "completed" || (w.status === "scheduled" && scheduledAt <= now);
    return true;
  });

  // ── Open modal ──────────────────────────────────────────────────────────────
  function openCreate() {
    setEditingWebinar(null);
    setSelectedCourseId(courses[0]?._id || "");
    setFormTitle("");
    setFormDescription("");
    setFormScheduledAt("");
    setFormDuration(60);
    setFormVideoType("upload");
    setFormYoutubeUrl("");
    setFormStatus("scheduled");
    setVideoFile(null);
    setExistingVideoUrl("");
    setUploadProgress(0);
    setShowModal(true);
  }

  function openEdit(w: IWebinar) {
    setEditingWebinar(w);
    setSelectedCourseId(w.course_id);
    setFormTitle(w.title);
    setFormDescription(w.description || "");
    setFormScheduledAt(new Date(w.scheduled_at).toISOString().slice(0, 16));
    setFormDuration(w.duration_minutes);
    setFormVideoType(w.video_type || "youtube");
    setFormYoutubeUrl(w.youtube_url || "");
    setFormStatus(w.status);
    setVideoFile(null);
    setExistingVideoUrl(w.video_url || "");
    setUploadProgress(0);
    setShowModal(true);
  }

  function handleVideoFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const GB = 1024 * 1024 * 1024;
    if (file.size > GB) {
      toast.error("Video file cannot exceed 1GB");
      return;
    }
    setVideoFile(file);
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

  async function handleSave() {
    if (!selectedCourseId) return toast.error("Please select a course");
    if (!formTitle.trim()) return toast.error("Title is required");
    if (!formScheduledAt) return toast.error("Scheduled time is required");
    if (formVideoType === "youtube" && !formYoutubeUrl.trim()) return toast.error("YouTube URL is required");
    if (formVideoType === "upload" && !videoFile && !existingVideoUrl.trim()) return toast.error("Please upload a video file or enter a direct video URL");

    try {
      setSaving(true);
      let uploadedVideoUrl = formatDirectVideoUrl(existingVideoUrl);

      if (formVideoType === "upload" && videoFile) {
        setUploading(true);
        const fd = new FormData();
        fd.append("video", videoFile);
        const result = await uploadFileWithProgress(
          `${API_BASE_URL}/courses/upload-webinar-video`,
          fd,
          (pct) => setUploadProgress(pct)
        );
        if (!result.success) throw new Error(result.message || "Upload failed");
        uploadedVideoUrl = result.url;
        setUploading(false);
        setUploadProgress(0);
      }

      const payload: any = {
        title: formTitle.trim(),
        description: formDescription.trim(),
        scheduled_at: new Date(formScheduledAt).toISOString(),
        duration_minutes: formDuration,
        video_type: formVideoType,
        status: formStatus,
      };

      if (formVideoType === "youtube") {
        payload.youtube_url = formYoutubeUrl.trim();
      } else {
        payload.video_url = uploadedVideoUrl;
        payload.video_filename = videoFile?.name || (uploadedVideoUrl ? "direct_link.mp4" : "");
      }

      const url = editingWebinar
        ? `${API_BASE_URL}/courses/${editingWebinar.course_id}/webinars/${editingWebinar._id}`
        : `${API_BASE_URL}/courses/${selectedCourseId}/webinars`;

      const method = editingWebinar ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);

      toast.success(editingWebinar ? "Webinar updated!" : "Webinar scheduled successfully!");
      setShowModal(false);
      fetchWebinars();
    } catch (err: any) {
      toast.error(err?.message || "Failed to save webinar");
    } finally {
      setSaving(false);
      setUploading(false);
    }
  }

  async function handleDelete(w: IWebinar) {
    if (!confirm(`Delete webinar "${w.title}"?`)) return;
    try {
      setDeleting(w._id);
      const res = await fetch(`${API_BASE_URL}/courses/${w.course_id}/webinars/${w._id}`, { method: "DELETE" });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      toast.success("Webinar deleted");
      fetchWebinars();
    } catch (err: any) {
      toast.error(err?.message || "Delete failed");
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header Container - Matching CourseList & StudentRoster */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-(--card-color) p-6 rounded-2xl border border-slate-200/80 dark:border-(--card-border-color) shadow-sm">
        <div className="flex items-center gap-3">
          <Link href="/courses">
            <Button variant="outline" size="sm" className="h-9 w-9 p-0 rounded-lg">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-400">
                <Video className="w-5 h-5" />
              </span>
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">Live Webinars & Classes</h1>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Schedule interactive live streams or upload pre-recorded classes up to 1GB for your course students.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Link href="/courses">
            <Button variant="outline" className="h-11 px-4 gap-2 border-slate-200 dark:border-slate-800">
              <GraduationCap className="w-4 h-4 text-primary" />
              <span>All Courses</span>
            </Button>
          </Link>
          <Link href="/courses/students">
            <Button variant="outline" className="h-11 px-4 gap-2 border-slate-200 dark:border-slate-800">
              <Users className="w-4 h-4 text-primary" />
              <span>Student Roster</span>
            </Button>
          </Link>
          <Button 
            onClick={openCreate}
            className="h-11 px-5 gap-2 bg-primary hover:bg-primary/90 text-white font-medium shadow-md shadow-primary/20"
          >
            <Plus className="w-4 h-4" />
            <span>Schedule Webinar</span>
          </Button>
        </div>
      </div>

      {/* Stats Summary Cards - Matching CourseList Style */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-(--card-color) border border-slate-200/80 dark:border-(--card-border-color) flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Webinars</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{webinars.length}</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-violet-50 dark:bg-violet-500/10 text-violet-600 flex items-center justify-center">
            <Video className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-(--card-color) border border-slate-200/80 dark:border-(--card-border-color) flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Live Now</p>
            <p className="text-2xl font-bold text-red-600 dark:text-red-400 mt-1">{liveCount}</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-red-50 dark:bg-red-500/10 text-red-600 flex items-center justify-center">
            <Radio className="w-6 h-6 animate-pulse" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-(--card-color) border border-slate-200/80 dark:border-(--card-border-color) flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Upcoming</p>
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">{upcomingCount}</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-600 flex items-center justify-center">
            <CalendarDays className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-(--card-color) border border-slate-200/80 dark:border-(--card-border-color) flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Replays / Completed</p>
            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">{completedCount}</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
            <Play className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Filter / Search Bar - Matching StudentRoster */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        {/* Tabs */}
        <div className="flex gap-1 bg-white dark:bg-(--card-color) border border-slate-200/80 dark:border-(--card-border-color) rounded-xl p-1 shrink-0">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold capitalize transition-all ${
                activeTab === tab
                  ? "bg-primary text-white shadow-xs"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {tab === "live" && <span className="inline-block w-1.5 h-1.5 bg-red-400 rounded-full mr-1.5 animate-pulse" />}
              {tab === "all" ? "All Webinars" : tab === "upcoming" ? "Upcoming" : tab === "completed" ? "Replays" : "🔴 Live"}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <Input 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by webinar title or course..."
            className="pl-10 h-11 bg-white dark:bg-(--card-color) border-slate-200 dark:border-(--card-border-color)"
          />
        </div>

        {/* Course Filter Dropdown */}
        <select 
          value={courseFilter}
          onChange={(e) => setCourseFilter(e.target.value)}
          className="h-11 px-4 rounded-xl border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) text-sm font-medium text-slate-700 dark:text-slate-200"
        >
          <option value="all">All Courses</option>
          {courses.map((c) => (
            <option key={c._id} value={c._id}>{c.title}</option>
          ))}
        </select>
      </div>

      {/* Webinar Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white dark:bg-(--card-color) rounded-2xl border border-slate-200/80 dark:border-(--card-border-color) p-6 animate-pulse h-48" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white dark:bg-(--card-color) rounded-2xl border border-slate-200/80 dark:border-(--card-border-color) p-16 text-center shadow-xs">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-100 dark:bg-white/5 text-slate-400 flex items-center justify-center mb-3">
            <Video className="w-7 h-7" />
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">No webinars scheduled yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-5">
            {activeTab === "all" ? "Create a live class or pre-recorded session to broadcast to your students." : "No webinars in this tab."}
          </p>
          <Button onClick={openCreate} className="h-10 px-5 gap-2 bg-primary text-white font-medium">
            <Plus className="w-4 h-4" />
            <span>Schedule First Webinar</span>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((w) => (
            <WebinarCard key={w._id} webinar={w} onEdit={openEdit} onDelete={handleDelete} deleting={deleting === w._id} />
          ))}
        </div>
      )}

      {/* Create / Edit Modal Dialog */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-(--card-color) rounded-2xl border border-slate-200 dark:border-(--card-border-color) shadow-2xl w-full max-w-lg max-h-[92vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-(--card-border-color)">
              <div className="flex items-center gap-2.5">
                <span className="p-2 rounded-lg bg-primary/10 text-primary">
                  <Video size={18} />
                </span>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {editingWebinar ? "Edit Webinar" : "Schedule Live Webinar"}
                </h2>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Form */}
            <div className="p-6 space-y-4">
              {!editingWebinar && (
                <div>
                  <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Course *</Label>
                  <select
                    value={selectedCourseId}
                    onChange={(e) => setSelectedCourseId(e.target.value)}
                    className="w-full mt-1.5 h-11 px-3 border border-slate-200 dark:border-(--card-border-color) rounded-xl text-sm bg-white dark:bg-(--card-color) text-slate-900 dark:text-white"
                  >
                    <option value="">Select a course...</option>
                    {courses.map((c) => (
                      <option key={c._id} value={c._id}>{c.title}</option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Webinar Title *</Label>
                <Input
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. Masterclass Q&A & Live Case Study"
                  className="mt-1.5 h-11"
                />
              </div>

              <div>
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Description</Label>
                <textarea
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  rows={2}
                  placeholder="What will students learn in this session?"
                  className="w-full mt-1.5 px-3 py-2 border border-slate-200 dark:border-(--card-border-color) rounded-xl text-sm bg-white dark:bg-(--card-color) text-slate-900 dark:text-white resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Date & Time *</Label>
                  <Input
                    type="datetime-local"
                    value={formScheduledAt}
                    onChange={(e) => setFormScheduledAt(e.target.value)}
                    className="mt-1.5 h-11"
                  />
                </div>
                <div>
                  <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Duration (mins)</Label>
                  <Input
                    type="number"
                    value={formDuration}
                    onChange={(e) => setFormDuration(Number(e.target.value))}
                    min={1}
                    max={480}
                    className="mt-1.5 h-11"
                  />
                </div>
              </div>

              {editingWebinar && (
                <div>
                  <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Session Status</Label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value)}
                    className="w-full mt-1.5 h-11 px-3 border border-slate-200 dark:border-(--card-border-color) rounded-xl text-sm bg-white dark:bg-(--card-color) text-slate-900 dark:text-white"
                  >
                    <option value="scheduled">Scheduled</option>
                    <option value="live">🔴 Live Now</option>
                    <option value="completed">Completed / Replay</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              )}

              {/* Video Source Switch */}
              <div>
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Video Source *</Label>
                <div className="grid grid-cols-2 gap-2 mt-1.5">
                  <button
                    type="button"
                    onClick={() => setFormVideoType("youtube")}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all ${
                      formVideoType === "youtube"
                        ? "border-red-500 bg-red-500/10 text-red-600 dark:text-red-400"
                        : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50"
                    }`}
                  >
                    <Youtube size={16} className="text-red-500" />
                    YouTube Stream / Link
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormVideoType("upload")}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all ${
                      formVideoType === "upload"
                        ? "border-blue-500 bg-blue-500/10 text-blue-600 dark:text-blue-400"
                        : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50"
                    }`}
                  >
                    <Upload size={16} className="text-blue-500" />
                    Upload Video (Up to 1GB)
                  </button>
                </div>
              </div>

              {formVideoType === "youtube" && (
                <div>
                  <Input
                    value={formYoutubeUrl}
                    onChange={(e) => setFormYoutubeUrl(e.target.value)}
                    placeholder="https://youtube.com/live/... or https://youtu.be/..."
                    className="h-11"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">Paste your YouTube Live URL, unlisted video, or premiere link.</p>
                </div>
              )}

              {formVideoType === "upload" && (
                <div className="space-y-3">
                  {existingVideoUrl && !videoFile && (
                    <div className="flex items-center justify-between p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs text-emerald-700 dark:text-emerald-400">
                      <span className="flex items-center gap-1.5 font-medium truncate max-w-[80%]">
                        <Play size={13} className="shrink-0 text-emerald-500" />
                        <span className="truncate font-mono">{existingVideoUrl}</span>
                      </span>
                      <a href={existingVideoUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 underline font-semibold shrink-0 ml-2">
                        <ExternalLink size={12} /> Preview
                      </a>
                    </div>
                  )}

                  <div
                    onClick={() => videoInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-colors ${
                      videoFile
                        ? "border-primary bg-primary/5"
                        : "border-slate-200 dark:border-slate-800 hover:border-primary/50 hover:bg-slate-50 dark:hover:bg-slate-900/40"
                    }`}
                  >
                    <Upload className="mx-auto mb-2 text-slate-400" size={24} />
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {videoFile ? videoFile.name : (existingVideoUrl ? "Change uploaded video file" : "Click to select video file from device")}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">MP4, WebM, MOV, MKV (Up to 2GB limit)</p>
                    {videoFile && (
                      <p className="text-xs font-bold text-primary mt-1">
                        {(videoFile.size / (1024 * 1024)).toFixed(1)} MB
                      </p>
                    )}
                  </div>
                  <input
                    ref={videoInputRef}
                    type="file"
                    accept="video/mp4,video/webm,video/avi,video/mov,video/quicktime,video/x-matroska"
                    onChange={handleVideoFileChange}
                    className="hidden"
                  />

                  {uploading && (
                    <div className="mt-3">
                      <div className="flex justify-between text-xs text-slate-500 font-medium mb-1">
                        <span>Uploading Video to Server...</span>
                        <span>{uploadProgress}%</span>
                      </div>
                      <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2">
                        <div
                          className="bg-primary h-2 rounded-full transition-all duration-300"
                          style={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                    </div>
                  )}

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
                      value={existingVideoUrl}
                      onChange={(e) => {
                        setExistingVideoUrl(e.target.value);
                        if (e.target.value.trim() && videoFile) {
                          setVideoFile(null);
                        }
                      }}
                      placeholder="https://.../video.mp4 (e.g. S3, BunnyCDN, Google Drive, Wasabi link)"
                      className="h-10 text-xs font-mono"
                    />
                    <p className="text-[11px] text-slate-400">
                      Paste any direct video file link or Google Drive link for instant publishing without upload waiting time.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-2.5 p-6 border-t border-slate-100 dark:border-(--card-border-color)">
              <Button variant="outline" onClick={() => setShowModal(false)} className="h-10">
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={saving}
                className="h-10 px-5 gap-2 bg-primary text-white font-medium shadow-md shadow-primary/20"
              >
                {saving ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    <span>{uploading ? `Uploading ${uploadProgress}%` : "Saving..."}</span>
                  </>
                ) : editingWebinar ? "Update Webinar" : "Schedule Webinar"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Webinar Card Component ────────────────────────────────────────────────────
function WebinarCard({
  webinar: w,
  onEdit,
  onDelete,
  deleting,
}: {
  webinar: IWebinar;
  onEdit: (w: IWebinar) => void;
  onDelete: (w: IWebinar) => void;
  deleting: boolean;
}) {
  return (
    <div className="bg-white dark:bg-(--card-color) rounded-2xl border border-slate-200/80 dark:border-(--card-border-color) p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-4">
      <div>
        {/* Top Badges */}
        <div className="flex items-center justify-between gap-2 mb-3">
          {getStatusBadge(w.status)}
          <span className="flex items-center gap-1 text-xs font-semibold text-slate-400">
            {w.video_type === "youtube" ? (
              <><Youtube size={14} className="text-red-500" /> YouTube</>
            ) : (
              <><Upload size={14} className="text-blue-500" /> Video (1GB)</>
            )}
          </span>
        </div>

        {/* Title */}
        <h3 className="font-bold text-slate-900 dark:text-white text-base leading-snug line-clamp-2">{w.title}</h3>
        {w.course?.title && (
          <p className="text-xs text-primary font-medium mt-1 flex items-center gap-1.5">
            <GraduationCap size={13} /> {w.course.title}
          </p>
        )}
        {w.description && (
          <p className="text-xs text-slate-500 mt-2 line-clamp-2">{w.description}</p>
        )}
      </div>

      {/* Meta & Actions */}
      <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <CalendarDays size={13} className="text-slate-400" />
            <span>{formatDateTime(w.scheduled_at)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock size={13} className="text-slate-400" />
            <span>{w.duration_minutes}m</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-1">
          {(w.youtube_url || w.video_url) ? (
            <a
              href={`/webinar/watch/${w._id}?instant=true`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
            >
              <Play size={13} className="fill-primary" />
              {w.video_type === "youtube" ? "Watch Session" : "Play Video"}
            </a>
          ) : <span />}

          <div className="flex items-center gap-1.5">
            <Link href={`/courses/webinars/${w._id}/analytics`}>
              <Button
                variant="outline"
                size="sm"
                className="h-8 px-2.5 gap-1.5 rounded-lg text-emerald-600 border-emerald-500/30 hover:bg-emerald-500/10 text-xs font-semibold"
                title="View Analytics & Attendees"
              >
                <BarChart2 size={12} />
                <span>Analytics</span>
              </Button>
            </Link>
            <Link href={`/courses/webinars/${w._id}/builder`}>
              <Button
                variant="outline"
                size="sm"
                className="h-8 px-2.5 gap-1.5 rounded-lg text-primary border-primary/30 hover:bg-primary/5 text-xs font-semibold"
                title="Watch Room Builder"
              >
                <Settings size={12} />
                <span>Room Builder</span>
              </Button>
            </Link>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onEdit(w)}
              className="h-8 w-8 p-0 rounded-lg text-slate-500 hover:text-primary"
              title="Edit"
            >
              <Edit2 size={13} />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onDelete(w)}
              disabled={deleting}
              className="h-8 w-8 p-0 rounded-lg text-slate-500 hover:text-red-600 hover:border-red-200"
              title="Delete"
            >
              {deleting ? <span className="w-3 h-3 border-2 border-red-500/30 border-t-red-500 rounded-full animate-spin" /> : <Trash2 size={13} />}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
