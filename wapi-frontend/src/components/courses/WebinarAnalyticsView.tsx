"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowLeft,
  Users,
  CheckCircle,
  Clock,
  PhoneCall,
  Download,
  Plus,
  Play,
  Settings,
  RotateCcw,
  Search,
  MessageCircle,
  Trash2,
  Filter,
  BarChart2,
  Calendar,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Percent,
  UserCheck,
  AlertTriangle,
  X,
  Send
} from "lucide-react";
import { Button } from "@/src/elements/ui/button";
import { Badge } from "@/src/elements/ui/badge";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { API_BASE_URL } from "@/src/constants/route";

interface IRegistrant {
  _id: string;
  first_name?: string;
  last_name?: string;
  name: string;
  email?: string;
  phone_number?: string;
  session_time?: string;
  has_attended: boolean;
  attended_at?: string;
  total_time_seconds: number;
  total_time_minutes: number;
  farthest_point_percentage: number;
  call_status?: "pending" | "called" | "converted" | "not_interested";
  created_at: string;
}

interface ISessionStat {
  session_time: string;
  registrants: number;
  attendees: number;
  replays: number;
}

interface IPollResult {
  question: string;
  options: Array<{ option: string; votes: number; percentage: number }>;
  totalVotes: number;
}

interface IAnalyticsData {
  webinar: {
    _id: string;
    title: string;
    scheduled_at: string;
    duration_minutes: number;
    duration_seconds: number;
    course?: { title: string; slug: string };
  };
  stats: {
    totalRegistrants: number;
    totalAttendees: number;
    attendanceRate: number;
    completed100Count: number;
    highIntentCount: number;
    avgWatchMinutes: number;
  };
  sessions: ISessionStat[];
  registrants: IRegistrant[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
  polls: IPollResult[];
}

export default function WebinarAnalyticsView() {
  const params = useParams();
  const router = useRouter();
  const webinarId = params?.id as string;

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<IAnalyticsData | null>(null);

  // Filters & Search
  const [search, setSearchTerm] = useState("");
  const [filter, setFilter] = useState<"all" | "attended" | "not_attended" | "completed">("all");
  const [page, setPage] = useState(1);
  const limit = 25;

  // Add Registrant Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [addFirstName, setAddFirstName] = useState("");
  const [addLastName, setAddLastName] = useState("");
  const [addPhone, setAddPhone] = useState("");
  const [addEmail, setAddEmail] = useState("");
  const [addSessionTime, setAddSessionTime] = useState("");
  const [addingRegistrant, setAddingRegistrant] = useState(false);

  // Reset Data Modal
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetting, setResetting] = useState(false);

  // ── Fetch Analytics Data ──────────────────────────────────────────────────
  const fetchAnalytics = useCallback(async () => {
    if (!webinarId) return;
    try {
      setLoading(true);
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      const res = await fetch(
        `${API_BASE_URL}/courses/webinars/${webinarId}/analytics?search=${encodeURIComponent(
          search
        )}&filter=${filter}&page=${page}&limit=${limit}`,
        {
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {})
          }
        }
      );
      const json = await res.json();
      if (json.success) {
        setData(json.data);
      } else {
        toast.error(json.message || "Failed to load analytics");
      }
    } catch (err: any) {
      toast.error(err.message || "Network error loading analytics");
    } finally {
      setLoading(false);
    }
  }, [webinarId, search, filter, page]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  // ── Export Registrants CSV ────────────────────────────────────────────────
  const handleExportCSV = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : "";
    const exportUrl = `${API_BASE_URL}/courses/webinars/${webinarId}/registrants/export?token=${token}`;
    window.open(exportUrl, "_blank");
    toast.success("Downloading registrants CSV...");
  };

  // ── Handle Add Registrant ────────────────────────────────────────────────
  const handleAddRegistrant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addFirstName.trim() && !addPhone.trim()) {
      toast.error("Please provide at least a name or phone number");
      return;
    }
    try {
      setAddingRegistrant(true);
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      const res = await fetch(`${API_BASE_URL}/courses/webinars/${webinarId}/registrants`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          first_name: addFirstName.trim(),
          last_name: addLastName.trim(),
          name: `${addFirstName.trim()} ${addLastName.trim()}`.trim() || "Attendee",
          phone_number: addPhone.trim(),
          email: addEmail.trim(),
          session_time: addSessionTime.trim() || "Live / Instant Session"
        })
      });
      const json = await res.json();
      if (json.success) {
        toast.success("Registrant added successfully!");
        setShowAddModal(false);
        setAddFirstName("");
        setAddLastName("");
        setAddPhone("");
        setAddEmail("");
        setAddSessionTime("");
        fetchAnalytics();
      } else {
        toast.error(json.message || "Failed to add registrant");
      }
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setAddingRegistrant(false);
    }
  };

  // ── Handle Call Status Update ─────────────────────────────────────────────
  const handleUpdateCallStatus = async (registrantId: string, status: string) => {
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      const res = await fetch(`${API_BASE_URL}/courses/webinars/registrants/${registrantId}/call-status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ call_status: status })
      });
      const json = await res.json();
      if (json.success) {
        toast.success(`Marked as ${status}`);
        setData((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            registrants: prev.registrants.map((r) =>
              r._id === registrantId ? { ...r, call_status: status as any } : r
            )
          };
        });
      }
    } catch {
      toast.error("Failed to update status");
    }
  };

  // ── Handle Delete Registrant ─────────────────────────────────────────────
  const handleDeleteRegistrant = async (registrantId: string) => {
    if (!confirm("Are you sure you want to delete this registrant?")) return;
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      const res = await fetch(`${API_BASE_URL}/courses/webinars/registrants/${registrantId}`, {
        method: "DELETE",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      });
      const json = await res.json();
      if (json.success) {
        toast.success("Registrant removed");
        fetchAnalytics();
      }
    } catch {
      toast.error("Failed to delete registrant");
    }
  };

  // ── Handle Reset Analytics ────────────────────────────────────────────────
  const handleResetAnalytics = async () => {
    try {
      setResetting(true);
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      const res = await fetch(`${API_BASE_URL}/courses/webinars/${webinarId}/analytics/reset`, {
        method: "DELETE",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      });
      const json = await res.json();
      if (json.success) {
        toast.success("Analytics data reset successfully");
        setShowResetModal(false);
        fetchAnalytics();
      } else {
        toast.error(json.message);
      }
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setResetting(false);
    }
  };

  const stats = data?.stats;
  const webinar = data?.webinar;
  const registrants = data?.registrants || [];
  const sessions = data?.sessions || [];
  const polls = data?.polls || [];
  const pagination = data?.pagination;

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1400px] mx-auto min-h-screen">
      {/* ── Top Header ── */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <Link href="/courses/webinars">
            <Button variant="outline" size="sm" className="h-9 w-9 p-0 rounded-xl">
              <ArrowLeft size={16} />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                {webinar?.title || "Webinar Analytics"}
              </h1>
              <Badge className="bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 text-xs">
                Analytics & Leads
              </Badge>
            </div>
            {webinar?.course?.title && (
              <p className="text-xs text-slate-500 mt-0.5">
                Course: <span className="font-semibold text-primary">{webinar.course.title}</span>
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            onClick={handleExportCSV}
            className="h-9 px-4 gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl shadow-xs"
          >
            <Download size={14} />
            <span>Export Registrants</span>
          </Button>

          <Button
            onClick={() => setShowAddModal(true)}
            variant="outline"
            className="h-9 px-3 gap-1.5 rounded-xl font-semibold text-slate-700 dark:text-slate-300"
          >
            <Plus size={14} />
            <span>Add Registrant</span>
          </Button>

          <Link href={`/courses/webinars/${webinarId}/builder`}>
            <Button variant="outline" className="h-9 px-3 gap-1.5 rounded-xl font-semibold">
              <Settings size={14} />
              <span>Room Builder</span>
            </Button>
          </Link>

          <a href={`/webinar/watch/${webinarId}`} target="_blank" rel="noreferrer">
            <Button variant="outline" className="h-9 px-3 gap-1.5 rounded-xl font-semibold text-primary border-primary/30">
              <Play size={14} className="fill-primary" />
              <span>Watch Room</span>
              <ExternalLink size={12} />
            </Button>
          </a>
        </div>
      </div>

      {/* ── Key Metrics Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Registrants */}
        <div className="p-5 rounded-2xl bg-white dark:bg-(--card-color) border border-slate-200/80 dark:border-(--card-border-color) shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Registrants</span>
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-600">
              <Users size={18} />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-900 dark:text-white">
            {stats?.totalRegistrants ?? 0}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Leads registered for sessions</p>
        </div>

        {/* Card 2: Webinar Attendees */}
        <div className="p-5 rounded-2xl bg-white dark:bg-(--card-color) border border-slate-200/80 dark:border-(--card-border-color) shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Webinar Attendees</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600">
              <UserCheck size={18} />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
              {stats?.totalAttendees ?? 0}
            </span>
            <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
              {stats?.attendanceRate ?? 0}% Turnout
            </Badge>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Joined & watched the live room</p>
        </div>

        {/* Card 3: Average Watch Time */}
        <div className="p-5 rounded-2xl bg-white dark:bg-(--card-color) border border-slate-200/80 dark:border-(--card-border-color) shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Avg. Watch Time</span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600">
              <Clock size={18} />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-900 dark:text-white">
            {stats?.avgWatchMinutes ?? 0} <span className="text-base font-normal text-slate-400">mins</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Average attendee engagement</p>
        </div>

        {/* Card 4: 100% Completed (Ready to Call) */}
        <div className="p-5 rounded-2xl bg-white dark:bg-(--card-color) border border-slate-200/80 dark:border-(--card-border-color) shadow-xs bg-linear-to-br from-rose-500/5 to-transparent">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">
              🔥 100% Full Watch (Call Now)
            </span>
            <div className="p-2 rounded-xl bg-rose-500/10 text-rose-600">
              <PhoneCall size={18} />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
              {stats?.completed100Count ?? 0}
            </span>
            <Badge className="bg-rose-500 text-white text-[10px] font-bold">High Intent Leads</Badge>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Watched full presentation - ready for sales call</p>
        </div>
      </div>

      {/* ── Sessions Breakdown Table (From Video frame 7) ── */}
      <div className="rounded-2xl bg-white dark:bg-(--card-color) border border-slate-200/80 dark:border-(--card-border-color) overflow-hidden shadow-xs">
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Sessions</h2>
            <p className="text-xs text-slate-400 mt-0.5">Attendee stats by scheduled webinar time</p>
          </div>
          <span className="text-xs font-semibold text-slate-500">
            {sessions.length} Session{sessions.length === 1 ? "" : "s"} Configured
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 dark:bg-slate-900/40 text-slate-500 font-semibold border-b border-slate-200/60 dark:border-slate-800 uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-5">Session Time / Schedule</th>
                <th className="py-3 px-5 text-center">Registrants</th>
                <th className="py-3 px-5 text-center">Webinar Attendees</th>
                <th className="py-3 px-5 text-center">Replay Viewers</th>
                <th className="py-3 px-5 text-center">Turnout Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {sessions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    No sessions registered yet. Share the watch link to start recording attendees.
                  </td>
                </tr>
              ) : (
                sessions.map((s, idx) => {
                  const rate = s.registrants > 0 ? Math.round((s.attendees / s.registrants) * 100) : 0;
                  return (
                    <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/20 transition-colors">
                      <td className="py-3.5 px-5 font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                        <Calendar size={13} className="text-slate-400" />
                        <span>{s.session_time || "Everyday / Instant Session"}</span>
                      </td>
                      <td className="py-3.5 px-5 text-center font-bold text-blue-600 dark:text-blue-400">
                        {s.registrants}
                      </td>
                      <td className="py-3.5 px-5 text-center font-bold text-emerald-600 dark:text-emerald-400">
                        {s.attendees}
                      </td>
                      <td className="py-3.5 px-5 text-center font-bold text-purple-600 dark:text-purple-400">
                        {s.replays}
                      </td>
                      <td className="py-3.5 px-5 text-center">
                        <span className="font-semibold">{rate}%</span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Registrants & Attendees Detailed Table (From Video frame 9 & 18) ── */}
      <div className="rounded-2xl bg-white dark:bg-(--card-color) border border-slate-200/80 dark:border-(--card-border-color) overflow-hidden shadow-xs space-y-0">
        {/* Table Header Controls */}
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Registrants & Watch Activity</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Live tracking of attendees, watch duration, and farthest progress reached
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search */}
            <div className="relative min-w-[240px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
              <Input
                placeholder="Search name, phone..."
                value={search}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
                className="pl-9 h-9 text-xs"
              />
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-semibold">
              <button
                onClick={() => {
                  setFilter("all");
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  filter === "all" ? "bg-white dark:bg-slate-700 shadow-xs text-primary font-bold" : "text-slate-500"
                }`}
              >
                All
              </button>
              <button
                onClick={() => {
                  setFilter("attended");
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  filter === "attended" ? "bg-white dark:bg-slate-700 shadow-xs text-emerald-600 font-bold" : "text-slate-500"
                }`}
              >
                Attended (Yes)
              </button>
              <button
                onClick={() => {
                  setFilter("completed");
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  filter === "completed" ? "bg-white dark:bg-slate-700 shadow-xs text-rose-600 font-bold" : "text-slate-500"
                }`}
              >
                🔥 100% Watched
              </button>
              <button
                onClick={() => {
                  setFilter("not_attended");
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  filter === "not_attended" ? "bg-white dark:bg-slate-700 shadow-xs text-slate-600 font-bold" : "text-slate-500"
                }`}
              >
                No Show (No)
              </button>
            </div>

            <Button
              onClick={handleExportCSV}
              variant="outline"
              size="sm"
              className="h-9 px-3 gap-1.5 text-xs font-semibold rounded-xl text-emerald-600 border-emerald-500/30"
            >
              <Download size={13} />
              <span>Export</span>
            </Button>
          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 dark:bg-slate-900/40 text-slate-500 font-semibold border-b border-slate-200/60 dark:border-slate-800 uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4">First Name</th>
                <th className="py-3 px-4">Last Name</th>
                <th className="py-3 px-4">Phone Number (Call/Chat)</th>
                                <th className="py-3 px-4">Attended Webinar</th>
                <th className="py-3 px-4 text-center">Total Time in Webinar</th>
                <th className="py-3 px-4 text-center">Farthest Point Reached</th>
                <th className="py-3 px-4">Call Follow-Up</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <span className="w-5 h-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin inline-block mr-2" />
                    Loading webinar analytics...
                  </td>
                </tr>
              ) : registrants.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    No registrants found matching your search.
                  </td>
                </tr>
              ) : (
                registrants.map((r) => {
                  const cleanPhone = (r.phone_number || "").replace(/[^0-9]/g, "");
                  const is100Pct = (r.farthest_point_percentage || 0) >= 95;
                  const firstName = r.first_name || (r.name ? r.name.split(" ")[0] : "");
                  const lastName = r.last_name || (r.name ? r.name.split(" ").slice(1).join(" ") : "");

                  return (
                    <tr
                      key={r._id}
                      className={`hover:bg-slate-50/50 dark:hover:bg-slate-900/20 transition-colors ${
                        is100Pct ? "bg-rose-50/20 dark:bg-rose-950/10" : ""
                      }`}
                    >
                      {/* First Name */}
                      <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                        {firstName || "-"}
                      </td>

                      {/* Last Name */}
                      <td className="py-3 px-4 font-medium text-slate-600 dark:text-slate-400">
                        {lastName || "-"}
                      </td>

                      {/* Phone Number with Click to WhatsApp & Call */}
                      <td className="py-3 px-4">
                        {cleanPhone ? (
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-medium text-slate-800 dark:text-slate-200">
                              +{cleanPhone}
                            </span>
                            <a
                              href={`https://wa.me/${cleanPhone}?text=Hi%20${encodeURIComponent(
                                firstName || "there"
                              )},%20thank%20you%20for%20joining%20our%20live%20webinar!`}
                              target="_blank"
                              rel="noreferrer"
                              className="p-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600"
                              title="Chat on WhatsApp"
                            >
                              <MessageCircle size={14} />
                            </a>
                            <a
                              href={`tel:+${cleanPhone}`}
                              className="p-1 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-600"
                              title="Call Lead"
                            >
                              <PhoneCall size={13} />
                            </a>
                          </div>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>



                      {/* Attended Webinar */}
                      <td className="py-3 px-4">
                        {r.has_attended ? (
                          <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-bold">
                            Yes
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-slate-400">
                            No
                          </Badge>
                        )}
                      </td>

                      {/* Total Time in Webinar */}
                      <td className="py-3 px-4 text-center font-semibold text-slate-800 dark:text-slate-200">
                        {r.total_time_minutes > 0 ? `${r.total_time_minutes.toFixed(1)} mins` : "0 mins"}
                      </td>

                      {/* Farthest Point Reached */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2 min-w-[120px]">
                          <div className="flex-1 bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                is100Pct
                                  ? "bg-rose-500"
                                  : (r.farthest_point_percentage || 0) >= 50
                                  ? "bg-amber-500"
                                  : "bg-blue-500"
                              }`}
                              style={{ width: `${Math.min(100, r.farthest_point_percentage || 0)}%` }}
                            />
                          </div>
                          <span
                            className={`text-xs font-bold shrink-0 ${
                              is100Pct ? "text-rose-600 dark:text-rose-400 font-extrabold" : "text-slate-600 dark:text-slate-400"
                            }`}
                          >
                            {r.farthest_point_percentage || 0}%
                          </span>
                        </div>
                      </td>

                      {/* Call Status Dropdown */}
                      <td className="py-3 px-4">
                        <select
                          value={r.call_status || "pending"}
                          onChange={(e) => handleUpdateCallStatus(r._id, e.target.value)}
                          className="h-7 px-2 text-[11px] font-semibold rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-primary"
                        >
                          <option value="pending">⏳ Pending Call</option>
                          <option value="called">📞 Called</option>
                          <option value="converted">🎉 Converted</option>
                          <option value="not_interested">❌ Not Interested</option>
                        </select>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteRegistrant(r._id)}
                          className="h-7 w-7 p-0 text-slate-400 hover:text-red-500"
                          title="Remove Lead"
                        >
                          <Trash2 size={13} />
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination && pagination.pages > 1 && (
          <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
            <span>
              Showing {(page - 1) * limit + 1} to {Math.min(page * limit, pagination.total)} of {pagination.total} registrants
            </span>
            <div className="flex items-center gap-1.5">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="h-8 px-2.5 rounded-lg text-xs"
              >
                <ChevronLeft size={14} />
                <span>Prev</span>
              </Button>
              <span className="font-semibold px-2">Page {page} of {pagination.pages}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
                disabled={page >= pagination.pages}
                className="h-8 px-2.5 rounded-lg text-xs"
              >
                <span>Next</span>
                <ChevronRight size={14} />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* ── Poll Results Section (From Video frame 13) ── */}
      <div className="rounded-2xl bg-white dark:bg-(--card-color) border border-slate-200/80 dark:border-(--card-border-color) p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Poll Results</h2>
            <p className="text-xs text-slate-400 mt-0.5">Attendee votes and response breakdown</p>
          </div>
          <Badge variant="outline" className="text-xs">
            {polls.length} Active Poll{polls.length === 1 ? "" : "s"}
          </Badge>
        </div>

        {polls.length === 0 ? (
          <div className="p-8 text-center bg-slate-50/50 dark:bg-slate-900/30 rounded-xl border border-dashed border-slate-200 dark:border-slate-800">
            <BarChart2 className="mx-auto text-slate-400 mb-2" size={24} />
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Whoops! Looks like this webinar does not have any polls yet.
            </p>
            <p className="text-[11px] text-slate-400 mt-1">
              Poll analytics will appear here after polls are added to this webinar in Room Builder.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {polls.map((poll, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-xs text-slate-900 dark:text-white">{poll.question}</h4>
                  <Badge variant="secondary" className="text-[10px]">
                    {poll.totalVotes} Vote{poll.totalVotes === 1 ? "" : "s"}
                  </Badge>
                </div>
                <div className="space-y-2">
                  {poll.options.map((opt, oIdx) => (
                    <div key={oIdx} className="space-y-1">
                      <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400">
                        <span>{opt.option}</span>
                        <span className="font-bold">{opt.percentage}% ({opt.votes})</span>
                      </div>
                      <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-primary h-full rounded-full transition-all"
                          style={{ width: `${opt.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Bottom Section: Reset Data & Analytics (From Video frame 13) ── */}
      <div className="pt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setShowResetModal(true)}
          className="text-xs font-medium text-slate-400 hover:text-red-500 transition-colors flex items-center gap-1.5"
        >
          <RotateCcw size={12} />
          <span>Reset Data & Analytics</span>
        </button>

        <p className="text-[11px] text-slate-400">
          © 2026 Webinar Genie / AutoAds Live Engine. All rights reserved.
        </p>
      </div>

      {/* ── Modal: Add Registrant ── */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-(--card-color) rounded-2xl border border-slate-200 dark:border-(--card-border-color) max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">Add New Registrant / Lead</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddRegistrant} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs">First Name</Label>
                  <Input
                    value={addFirstName}
                    onChange={(e) => setAddFirstName(e.target.value)}
                    placeholder="e.g. Rahul"
                    className="h-9 mt-1 text-xs"
                    required
                  />
                </div>
                <div>
                  <Label className="text-xs">Last Name</Label>
                  <Input
                    value={addLastName}
                    onChange={(e) => setAddLastName(e.target.value)}
                    placeholder="e.g. Sharma"
                    className="h-9 mt-1 text-xs"
                  />
                </div>
              </div>

              <div>
                <Label className="text-xs">WhatsApp Phone Number</Label>
                <Input
                  value={addPhone}
                  onChange={(e) => setAddPhone(e.target.value)}
                  placeholder="e.g. 919876543210"
                  className="h-9 mt-1 text-xs font-mono"
                  required
                />
              </div>



              <div>
                <Label className="text-xs">Session Time</Label>
                <Input
                  value={addSessionTime}
                  onChange={(e) => setAddSessionTime(e.target.value)}
                  placeholder="e.g. Everyday at 12:00 PM"
                  className="h-9 mt-1 text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <Button type="button" variant="outline" size="sm" onClick={() => setShowAddModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm" disabled={addingRegistrant} className="bg-primary text-white">
                  {addingRegistrant ? "Saving..." : "Add Registrant"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Modal: Reset Analytics Confirmation ── */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-(--card-color) rounded-2xl border border-red-200 dark:border-red-900/50 max-w-sm w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-red-600">
              <div className="p-2.5 rounded-xl bg-red-500/10">
                <AlertTriangle size={22} />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">Reset Analytics?</h3>
                <p className="text-xs text-slate-400">This action cannot be undone</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300">
              This will permanently delete all registrant records, attendance logs, and poll answers for this webinar.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={() => setShowResetModal(false)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleResetAnalytics}
                disabled={resetting}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                {resetting ? "Resetting..." : "Yes, Reset Data"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
