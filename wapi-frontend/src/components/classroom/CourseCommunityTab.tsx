/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect, useRef } from "react";
import { 
  MessageSquare, 
  Mic, 
  Square, 
  Play, 
  Pause, 
  Trash2, 
  Heart, 
  Send, 
  Video, 
  Filter, 
  CornerDownRight, 
  CheckCircle2, 
  Loader2, 
  Sparkles,
  User,
  ShieldCheck,
  AlertCircle,
  PlusCircle,
  Clock
} from "lucide-react";
import { Button } from "@/src/elements/ui/button";
import { Badge } from "@/src/elements/ui/badge";
import { toast } from "sonner";

interface CourseCommunityTabProps {
  courseSlug: string;
  courseTitle: string;
  currentLesson: any;
  studentToken?: string | null;
  studentProfile?: any;
}

export default function CourseCommunityTab({
  courseSlug,
  courseTitle,
  currentLesson,
  studentToken,
  studentProfile
}: CourseCommunityTabProps) {
  const [discussions, setDiscussions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterMode, setFilterMode] = useState<"all" | "lesson">("all");
  const [isPosting, setIsPosting] = useState(false);

  // New Discussion Form
  const [showPostComposer, setShowPostComposer] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newVideoUrl, setNewVideoUrl] = useState("");
  const [includeLessonContext, setIncludeLessonContext] = useState(true);

  // Audio Voice Recording for New Post
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [recordedAudioBlob, setRecordedAudioBlob] = useState<Blob | null>(null);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Reply state
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState("");
  const [isReplying, setIsReplying] = useState(false);

  // Playing audio state
  const [currentlyPlayingAudio, setCurrentlyPlayingAudio] = useState<string | null>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);

  const apiBase = (process.env.NEXT_PUBLIC_API_URL || "https://api.autoadssolution.in/api").replace(/\/api\/?$/, "");
  const getAuthToken = () => {
    if (studentToken) return studentToken;
    if (typeof window !== "undefined") {
      return localStorage.getItem("token") || localStorage.getItem("auth_token") || null;
    }
    return null;
  };

  // Fetch discussions
  const fetchDiscussions = async () => {
    setIsLoading(true);
    try {
      const headers: Record<string, string> = {};
      const token = getAuthToken();
      if (token) headers["Authorization"] = `Bearer ${token}`;

      let url = `/api/learn/course/${courseSlug}/discussions`;
      if (filterMode === "lesson" && currentLesson?._id) {
        url += `?filter=lesson&lesson_id=${currentLesson._id}`;
      }

      const res = await fetch(url, { headers });
      const data = await res.json();
      if (res.ok && data.success) {
        setDiscussions(data.data || []);
      }
    } catch (err) {
      console.error("Failed to fetch discussions:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDiscussions();
  }, [filterMode, currentLesson?._id]);

  // Audio Recording Handlers
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        setRecordedAudioBlob(audioBlob);
        setRecordedAudioUrl(URL.createObjectURL(audioBlob));
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);

      timerIntervalRef.current = setInterval(() => {
        setRecordingSeconds(prev => prev + 1);
      }, 1000);
    } catch (err) {
      console.error("Microphone permission error:", err);
      toast.error("Microphone access denied. Please allow mic permissions in your browser.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    }
  };

  const discardAudio = () => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    setIsRecording(false);
    setRecordedAudioBlob(null);
    setRecordedAudioUrl(null);
    setRecordingSeconds(0);
  };

  // Upload Voice File to Server
  const uploadVoiceNote = async (blob: Blob): Promise<string | null> => {
    try {
      const formData = new FormData();
      formData.append("audio", blob, `voice_${Date.now()}.webm`);
      formData.append("duration", recordingSeconds.toString());

      const headers: Record<string, string> = {};
      const token = getAuthToken();
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`/api/learn/course/${courseSlug}/discussions/upload-voice`, {
        method: "POST",
        headers,
        body: formData
      });
      const data = await res.json();
      if (res.ok && data.success) {
        return data.audio_url;
      }
      return null;
    } catch (err) {
      console.error("Voice upload error:", err);
      return null;
    }
  };

  // Submit New Discussion
  const handleCreateDiscussion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContent.trim() && !recordedAudioBlob && !newVideoUrl.trim()) {
      toast.error("Please add text, audio voice note, or video link.");
      return;
    }

    setIsPosting(true);
    try {
      let uploadedAudioUrl = "";
      if (recordedAudioBlob) {
        toast.loading("Uploading voice note...", { id: "uploading-voice" });
        uploadedAudioUrl = (await uploadVoiceNote(recordedAudioBlob)) || "";
        toast.dismiss("uploading-voice");
      }

      const headers: Record<string, string> = { "Content-Type": "application/json" };
      const token = getAuthToken();
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`/api/learn/course/${courseSlug}/discussions`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          lesson_id: includeLessonContext && currentLesson?._id ? currentLesson._id : null,
          title: newTitle.trim(),
          content: newContent.trim(),
          audio_url: uploadedAudioUrl,
          audio_duration: recordingSeconds,
          video_url: newVideoUrl.trim()
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to post doubt");

      toast.success("Doubt posted to Community!");
      setNewTitle("");
      setNewContent("");
      setNewVideoUrl("");
      discardAudio();
      setShowPostComposer(false);
      fetchDiscussions();
    } catch (err: any) {
      toast.error(err.message || "Could not post");
    } finally {
      setIsPosting(false);
    }
  };

  // Submit Reply
  const handleReplySubmit = async (parentId: string) => {
    if (!replyContent.trim()) return;
    setIsReplying(true);

    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      const token = getAuthToken();
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`/api/learn/course/${courseSlug}/discussions/${parentId}/reply`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          content: replyContent.trim()
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to post reply");

      toast.success("Reply added!");
      setReplyContent("");
      setActiveReplyId(null);
      fetchDiscussions();
    } catch (err: any) {
      toast.error(err.message || "Failed to post reply");
    } finally {
      setIsReplying(false);
    }
  };

  // Like Toggle
  const handleLike = async (discussionId: string) => {
    const token = getAuthToken();
    if (!token) {
      toast.error("Please login to upvote doubts");
      return;
    }

    try {
      const res = await fetch(`/api/learn/course/${courseSlug}/discussions/${discussionId}/like`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setDiscussions(prev => prev.map(d => {
          if (d._id === discussionId) {
            return { ...d, is_liked: data.is_liked, likes_count: data.likes_count };
          }
          return d;
        }));
      }
    } catch (err) {
      console.error("Like failed:", err);
    }
  };

  // Play/Pause Audio
  const togglePlayAudio = (url: string) => {
    const fullUrl = url.startsWith("http") ? url : `${apiBase}${url.startsWith("/") ? "" : "/"}${url}`;
    if (currentlyPlayingAudio === fullUrl) {
      audioPlayerRef.current?.pause();
      setCurrentlyPlayingAudio(null);
    } else {
      if (audioPlayerRef.current) {
        audioPlayerRef.current.pause();
      }
      const audio = new Audio(fullUrl);
      audioPlayerRef.current = audio;
      audio.play();
      setCurrentlyPlayingAudio(fullUrl);
      audio.onended = () => setCurrentlyPlayingAudio(null);
      audio.onerror = () => {
        toast.error("Failed to play audio file");
        setCurrentlyPlayingAudio(null);
      };
    }
  };

  const formatSeconds = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div className="flex flex-col space-y-4">
      {/* Top Bar: Controls & Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/60 p-3 rounded-2xl border border-slate-800">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterMode("all")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              filterMode === "all"
                ? "bg-emerald-500 text-white shadow-sm"
                : "text-slate-400 hover:text-white bg-slate-800/50"
            }`}
          >
            All Course Discussions
          </button>
          {currentLesson && (
            <button
              type="button"
              onClick={() => setFilterMode("lesson")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                filterMode === "lesson"
                  ? "bg-emerald-500 text-white shadow-sm"
                  : "text-slate-400 hover:text-white bg-slate-800/50"
              }`}
            >
              <span>Current Lesson Doubts</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            </button>
          )}
        </div>

        <Button
          type="button"
          onClick={() => setShowPostComposer(!showPostComposer)}
          size="sm"
          className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white text-xs font-bold gap-1.5 rounded-xl shadow-md shadow-emerald-500/10"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>{showPostComposer ? "Close Form" : "Ask Doubt / Share Voice"}</span>
        </Button>
      </div>

      {/* Post Composer Card */}
      {showPostComposer && (
        <form
          onSubmit={handleCreateDiscussion}
          className="bg-slate-900 border border-emerald-500/30 rounded-2xl p-4 shadow-xl space-y-3 animate-in fade-in slide-in-from-top-2 duration-200"
        >
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-white flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-emerald-400" />
              <span>Post New Doubt or Discussion</span>
            </h4>
            {currentLesson && (
              <label className="flex items-center gap-1.5 text-[11px] text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeLessonContext}
                  onChange={(e) => setIncludeLessonContext(e.target.checked)}
                  className="rounded text-emerald-500 focus:ring-0 bg-slate-800 border-slate-700"
                />
                <span>Tag: {currentLesson.title}</span>
              </label>
            )}
          </div>

          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Topic title or question summary (e.g. Step 3 error in API setup)"
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />

          <textarea
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            rows={3}
            placeholder="Apna doubt detail me likhein yaha..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 resize-none"
          />

          {/* Voice Note & Video Note Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              {/* Mic Record Button */}
              {!recordedAudioBlob && !isRecording && (
                <button
                  type="button"
                  onClick={startRecording}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/30 text-xs font-semibold transition-all"
                >
                  <Mic className="w-3.5 h-3.5" />
                  <span>Record Voice Note</span>
                </button>
              )}

              {/* Active Recording Indicator */}
              {isRecording && (
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-semibold animate-pulse">
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                  <span>Recording ({formatSeconds(recordingSeconds)})</span>
                  <button
                    type="button"
                    onClick={stopRecording}
                    className="p-1 rounded bg-rose-500 text-white hover:bg-rose-600 transition-colors ml-1"
                    title="Stop Recording"
                  >
                    <Square className="w-3 h-3 fill-white" />
                  </button>
                </div>
              )}

              {/* Recorded Audio Preview */}
              {recordedAudioBlob && !isRecording && (
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => togglePlayAudio(recordedAudioUrl || "")}
                    className="hover:text-emerald-300"
                  >
                    {currentlyPlayingAudio === recordedAudioUrl ? (
                      <Pause className="w-3.5 h-3.5" />
                    ) : (
                      <Play className="w-3.5 h-3.5 fill-emerald-400" />
                    )}
                  </button>
                  <span>Voice Note ({formatSeconds(recordingSeconds)})</span>
                  <button
                    type="button"
                    onClick={discardAudio}
                    className="text-slate-400 hover:text-rose-400 ml-1"
                    title="Discard audio"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              )}

              {/* Optional Video link */}
              <div className="relative">
                <input
                  type="text"
                  value={newVideoUrl}
                  onChange={(e) => setNewVideoUrl(e.target.value)}
                  placeholder="Optional Video/YouTube URL"
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500 w-44 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={isPosting || isRecording}
              size="sm"
              className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs gap-1.5 rounded-xl px-4"
            >
              {isPosting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              <span>Post Doubt</span>
            </Button>
          </div>
        </form>
      )}

      {/* Discussions Feed */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-12 text-slate-400">
          <Loader2 className="w-6 h-6 animate-spin text-emerald-400 mb-2" />
          <p className="text-xs">Loading community discussions...</p>
        </div>
      ) : discussions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 px-4 rounded-2xl border border-dashed border-slate-800 bg-slate-900/30 text-center">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-3">
            <MessageSquare className="w-6 h-6" />
          </div>
          <h4 className="text-sm font-bold text-white mb-1">No doubts posted yet!</h4>
          <p className="text-xs text-slate-400 max-w-sm mb-4">
            Be the first student to ask a question, share an audio note, or start a discussion with fellow learners.
          </p>
          <Button
            type="button"
            onClick={() => setShowPostComposer(true)}
            size="sm"
            className="bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold gap-1.5"
          >
            <Mic className="w-3.5 h-3.5" />
            <span>Ask First Doubt</span>
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {discussions.map(item => (
            <div
              key={item._id}
              className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-sm hover:border-slate-700/80 transition-all space-y-3"
            >
              {/* Post Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-500 flex items-center justify-center text-white text-xs font-bold uppercase shadow-sm">
                    {item.author_name ? item.author_name.charAt(0) : "S"}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-white">{item.author_name}</span>
                      {item.author_role === "instructor" || item.author_role === "admin" ? (
                        <Badge className="bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 text-[10px] py-0 px-1.5 gap-1">
                          <ShieldCheck className="w-2.5 h-2.5" />
                          <span>Instructor</span>
                        </Badge>
                      ) : (
                        <span className="text-[10px] text-slate-400 font-medium">Student</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5">
                      <Clock className="w-2.5 h-2.5" />
                      <span>{new Date(item.created_at).toLocaleDateString([], { day: "numeric", month: "short" })}</span>
                      {item.lesson_id?.title && (
                        <>
                          <span>•</span>
                          <span className="text-emerald-400/90 font-medium truncate max-w-[200px]">
                            {item.lesson_id.title}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {item.is_pinned && (
                  <Badge className="bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px]">
                    Pinned
                  </Badge>
                )}
              </div>

              {/* Title & Content */}
              {item.title && (
                <h5 className="text-xs font-bold text-slate-100">{item.title}</h5>
              )}
              {item.content && (
                <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                  {item.content}
                </p>
              )}

              {/* Audio Voice Note Player */}
              {item.audio_url && (
                <div className="flex items-center gap-3 p-2.5 rounded-xl bg-purple-950/30 border border-purple-500/20 w-full sm:w-fit">
                  <button
                    type="button"
                    onClick={() => togglePlayAudio(item.audio_url)}
                    className="w-8 h-8 rounded-full bg-purple-500 hover:bg-purple-600 text-white flex items-center justify-center transition-all shadow-md shadow-purple-500/20 shrink-0"
                  >
                    {currentlyPlayingAudio === (item.audio_url.startsWith("http") ? item.audio_url : `${apiBase}${item.audio_url.startsWith("/") ? "" : "/"}${item.audio_url}`) ? (
                      <Pause className="w-3.5 h-3.5 fill-white" />
                    ) : (
                      <Play className="w-3.5 h-3.5 fill-white ml-0.5" />
                    )}
                  </button>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <Mic className="w-3 h-3 text-purple-400" />
                      <span className="text-xs font-bold text-purple-200">Audio Voice Note</span>
                    </div>
                    <span className="text-[10px] text-purple-300/70">
                      {item.audio_duration ? formatSeconds(item.audio_duration) : "Listen to explanation"}
                    </span>
                  </div>
                </div>
              )}

              {/* Video Note Embed */}
              {item.video_url && (
                <div className="pt-1">
                  <a
                    href={item.video_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 underline font-medium"
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>Watch Reference Video ({item.video_url})</span>
                  </a>
                </div>
              )}

              {/* Actions Footer */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-xs">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleLike(item._id)}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-lg transition-all ${
                      item.is_liked
                        ? "text-rose-400 bg-rose-500/10 border border-rose-500/20"
                        : "text-slate-400 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${item.is_liked ? "fill-rose-400 text-rose-400" : ""}`} />
                    <span className="text-[11px] font-semibold">{item.likes_count || 0}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveReplyId(activeReplyId === item._id ? null : item._id)}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-all text-[11px] font-semibold"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>{item.replies?.length || item.replies_count || 0} Replies</span>
                  </button>
                </div>
              </div>

              {/* Nested Replies Section */}
              {item.replies && item.replies.length > 0 && (
                <div className="space-y-2.5 pl-4 border-l-2 border-indigo-500/30 pt-1">
                  {item.replies.map((reply: any) => (
                    <div
                      key={reply._id}
                      className={`p-3 rounded-xl border text-xs leading-relaxed space-y-1.5 ${
                        reply.author_role === "instructor" || reply.author_role === "admin"
                          ? "bg-indigo-950/40 border-indigo-500/30"
                          : "bg-slate-950/60 border-slate-800/80"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-white text-[11px]">{reply.author_name}</span>
                          {(reply.author_role === "instructor" || reply.author_role === "admin") && (
                            <Badge className="bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 text-[9px] py-0 px-1 gap-0.5">
                              <ShieldCheck className="w-2.5 h-2.5" />
                              <span>Instructor Reply</span>
                            </Badge>
                          )}
                        </div>
                        <span className="text-[9px] text-slate-500">
                          {new Date(reply.created_at).toLocaleDateString([], { day: "numeric", month: "short" })}
                        </span>
                      </div>

                      <p className="text-slate-300 text-xs">{reply.content}</p>

                      {reply.audio_url && (
                        <button
                          type="button"
                          onClick={() => togglePlayAudio(reply.audio_url)}
                          className="flex items-center gap-1.5 text-[11px] text-purple-400 hover:text-purple-300 font-semibold"
                        >
                          <Play className="w-3 h-3 fill-purple-400" />
                          <span>Voice Reply</span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Reply Composer Form */}
              {activeReplyId === item._id && (
                <div className="pt-2 pl-4 border-l-2 border-emerald-500/30 flex items-center gap-2">
                  <input
                    type="text"
                    value={replyContent}
                    onChange={(e) => setReplyContent(e.target.value)}
                    placeholder="Write a helpful reply or solution..."
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                  <Button
                    type="button"
                    disabled={!replyContent.trim() || isReplying}
                    onClick={() => handleReplySubmit(item._id)}
                    size="sm"
                    className="bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold px-3 py-1.5"
                  >
                    {isReplying ? <Loader2 className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
                    <span>Reply</span>
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
