"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { toast } from "sonner";
import {
  MapPin, Search, Play, Square, Download, Copy, Users,
  Mail, Phone, Globe, Star, Trash2, RefreshCw, ExternalLink, MessageSquare
} from "lucide-react";
import CommonHeader from "@/src/shared/CommonHeader";
import { Button } from "@/src/elements/ui/button";
import { useSession } from "next-auth/react";
import { useAppSelector } from "@/src/redux/hooks";

interface LeadItem {
  index?: number;
  source?: string;
  name: string;
  category?: string;
  phone?: string;
  phone_normalized?: string;
  phone_type?: "mobile" | "landline" | "none";
  email?: string;
  whatsapp?: string;
  instagram?: string;
  facebook?: string;
  linkedin?: string;
  website?: string;
  rating?: string;
  reviews?: string;
  address?: string;
  maps_url?: string;
}

interface JobMeta {
  id: string;
  query: string;
  limit: number;
  status: string;
  createdAt: string;
  totalLeads: number;
}

export default function GmapLeadExtractorPage() {
  const { data: session }: any = useSession();
  const { selectedWorkspace } = useAppSelector((state) => state.workspace);

  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");
  const [areas, setAreas] = useState("");
  const [limit, setLimit] = useState(25);
  const [extractEmails, setExtractEmails] = useState(true);

  const [currentJobId, setCurrentJobId] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [progress, setProgress] = useState({ current: 0, total: 25 });
  const [leads, setLeads] = useState<LeadItem[]>([]);
  const [history, setHistory] = useState<JobMeta[]>([]);

  // Filters
  const [searchFilter, setSearchFilter] = useState("");
  const [filterMobile, setFilterMobile] = useState(false);
  const [filterEmail, setFilterEmail] = useState(false);
  const [filterNoWeb, setFilterNoWeb] = useState(false);
  const [filterLowRating, setFilterLowRating] = useState(false);

  // Import to Contacts
  const [importTag, setImportTag] = useState("gmap_leads");
  const [importing, setImporting] = useState(false);

  const pollTimerRef = useRef<NodeJS.Timeout | null>(null);

  const getApiUrl = (endpoint: string) => {
    const apiBase =
      typeof window !== "undefined" && window.location.hostname.includes("profiterasoft.com")
        ? "https://api.profiterasoft.com/api"
        : process.env.NEXT_PUBLIC_API_URL || "/api";
    return `${apiBase}${endpoint.startsWith("/") ? endpoint : "/" + endpoint}`;
  };

  const getAuthHeaders = (json = true): Record<string, string> => {
    const token = session?.accessToken;
    const wsId = selectedWorkspace?._id || session?.user?.current_workspace_id || session?.user?.workspace_id;
    const headers: Record<string, string> = {};
    if (json) headers["Content-Type"] = "application/json";
    if (token) headers["Authorization"] = `Bearer ${token}`;
    if (wsId) headers["x-workspace-id"] = String(wsId);
    return headers;
  };

  const fetchHistory = async () => {
    try {
      const res = await fetch(getApiUrl("/gmap-leads/jobs"), { headers: getAuthHeaders() });
      const data = await res.json();
      if (data.success) setHistory(data.data || []);
    } catch {}
  };

  useEffect(() => {
    if (session?.accessToken) {
      fetchHistory();
    }
    return () => {
      if (pollTimerRef.current) clearInterval(pollTimerRef.current);
    };
  }, [session?.accessToken]);

  const stopPolling = () => {
    if (pollTimerRef.current) {
      clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  };

  const startPolling = (jobId: string) => {
    stopPolling();
    pollTimerRef.current = setInterval(async () => {
      try {
        const res = await fetch(getApiUrl(`/gmap-leads/jobs/${jobId}`), { headers: getAuthHeaders() });
        const json = await res.json();
        if (!json.success || !json.data) return;
        const job = json.data;
        setLeads(job.leads || []);
        setStatusMessage(job.statusMessage || "Extracting...");
        if (job.progress) setProgress(job.progress);

        if (job.status !== "running") {
          stopPolling();
          setRunning(false);
          fetchHistory();
          if (job.status === "error") {
            toast.error(job.statusMessage || "Extraction failed");
          } else {
            toast.success(`Extraction finished: ${(job.leads || []).length} leads`);
          }
        }
      } catch {}
    }, 1500);
  };

  const handleStart = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyword.trim()) return toast.error("Please enter a business keyword");

    stopPolling();
    setLeads([]);
    setRunning(true);
    setProgress({ current: 0, total: limit });
    setStatusMessage("Starting Google Maps extractor...");

    try {
      const res = await fetch(getApiUrl("/gmap-leads/start"), {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          keyword: keyword.trim(),
          location: location.trim(),
          areas: areas.trim(),
          limit,
          extractEmails,
        }),
      });
      const json = await res.json();
      if (!json.success) {
        setRunning(false);
        return toast.error(json.message || "Failed to start extraction");
      }
      setCurrentJobId(json.data.jobId);
      startPolling(json.data.jobId);
    } catch (err: any) {
      setRunning(false);
      toast.error(err?.message || "Failed to start extraction");
    }
  };

  const handleStop = async () => {
    if (!currentJobId) return;
    stopPolling();
    await fetch(getApiUrl(`/gmap-leads/stop/${currentJobId}`), {
      method: "POST",
      headers: getAuthHeaders(),
    });
    setRunning(false);
    setStatusMessage(`Stopped: ${leads.length} leads extracted.`);
    fetchHistory();
    toast.info("Extraction stopped");
  };

  const loadSavedJob = async (jobId: string) => {
    stopPolling();
    try {
      const res = await fetch(getApiUrl(`/gmap-leads/jobs/${jobId}`), { headers: getAuthHeaders() });
      const json = await res.json();
      if (!json.success) return toast.error("Could not load saved search");
      setCurrentJobId(json.data.id);
      setLeads(json.data.leads || []);
      setRunning(json.data.status === "running");
      setStatusMessage(json.data.statusMessage || `Loaded ${(json.data.leads || []).length} leads`);
      if (json.data.status === "running") startPolling(jobId);
    } catch {
      toast.error("Failed to load job");
    }
  };

  const deleteSavedJob = async (jobId: string) => {
    await fetch(getApiUrl(`/gmap-leads/jobs/${jobId}`), {
      method: "DELETE",
      headers: getAuthHeaders(),
    });
    if (currentJobId === jobId) {
      setCurrentJobId(null);
      setLeads([]);
    }
    fetchHistory();
  };

  const downloadFile = async (type: "csv" | "xlsx") => {
    if (!currentJobId) return;
    try {
      const res = await fetch(getApiUrl(`/gmap-leads/jobs/${currentJobId}/export-${type}`), {
        headers: getAuthHeaders(false),
      });
      if (!res.ok) throw new Error("Download failed");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `gmap-leads-${currentJobId}.${type}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      toast.error(`Failed to export ${type.toUpperCase()}`);
    }
  };

  const handleCopyMobiles = async () => {
    const phones = filteredLeads
      .filter((l) => l.phone_type !== "landline")
      .map((l) => l.phone_normalized || l.phone)
      .filter(Boolean);
    if (!phones.length) return toast.error("No mobile numbers to copy");
    await navigator.clipboard.writeText(phones.join("\n"));
    toast.success(`Copied ${phones.length} mobile numbers`);
  };

  const handleImportToContacts = async () => {
    if (!currentJobId || leads.length === 0) return;
    setImporting(true);
    try {
      const res = await fetch(getApiUrl(`/gmap-leads/jobs/${currentJobId}/import-contacts`), {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          tagName: importTag.trim() || "gmap_leads",
          mobileOnly: true,
        }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message || "Import failed");
      toast.success(json.message);
    } catch (err: any) {
      toast.error(err?.message || "Failed to import contacts");
    } finally {
      setImporting(false);
    }
  };

  const filteredLeads = useMemo(() => {
    const q = searchFilter.trim().toLowerCase();
    return leads.filter((l) => {
      if (filterMobile && l.phone_type !== "mobile") return false;
      if (filterEmail && !l.email) return false;
      if (filterNoWeb && l.website) return false;
      if (filterLowRating) {
        const r = parseFloat(l.rating || "");
        if (isNaN(r) || r >= 4.0) return false;
      }
      if (!q) return true;
      return [l.name, l.category, l.phone, l.phone_normalized, l.email, l.address, l.website].some((v) =>
        String(v || "").toLowerCase().includes(q)
      );
    });
  }, [leads, searchFilter, filterMobile, filterEmail, filterNoWeb, filterLowRating]);

  const mobileCount = useMemo(() => leads.filter((l) => l.phone_type === "mobile").length, [leads]);
  const emailCount = useMemo(() => leads.filter((l) => l.email || l.instagram || l.facebook).length, [leads]);
  const noWebCount = useMemo(() => leads.filter((l) => !l.website).length, [leads]);
  const pct = Math.min(100, Math.round((leads.length / Math.max(1, progress.total || limit)) * 100));

  return (
    <div className="space-y-6">
      <CommonHeader
        title="Google Maps Lead Extractor"
        description="Extract verified local & B2B business leads from Google Maps, enrich emails/socials, and import directly into Contacts."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Control Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white dark:bg-(--card-color) border border-slate-200 dark:border-(--card-border-color) rounded-xl p-5 shadow-xs">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Search size={16} className="text-primary" />
              New Google Maps Extraction
            </h3>
            <form onSubmit={handleStart} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Business Keyword / Category *
                </label>
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="e.g. Hospital, Dentist, Real Estate"
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--dark-sidebar) text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  City / Location
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Delhi, Pune, Mumbai"
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--dark-sidebar) text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Pincodes / Sub-Areas (Optional)
                </label>
                <input
                  type="text"
                  value={areas}
                  onChange={(e) => setAreas(e.target.value)}
                  placeholder="e.g. 411007, Aundh, Baner"
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--dark-sidebar) text-sm"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Comma-separated pincodes or localities for targeted extraction.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 items-center">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Max Leads
                  </label>
                  <select
                    value={limit}
                    onChange={(e) => setLimit(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--dark-sidebar) text-sm"
                  >
                    <option value={10}>10 leads</option>
                    <option value={25}>25 leads</option>
                    <option value={50}>50 leads</option>
                    <option value={100}>100 leads</option>
                    <option value={200}>200 leads</option>
                  </select>
                </div>

                <label className="flex items-center gap-2 pt-5 cursor-pointer text-xs font-medium text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={extractEmails}
                    onChange={(e) => setExtractEmails(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  <span>Deep Crawl (Emails/Socials)</span>
                </label>
              </div>

              <div className="flex gap-2 pt-1">
                <Button type="submit" disabled={running} className="flex-1 gap-2 bg-primary text-white">
                  <Play size={14} />
                  {running ? "Extracting..." : "Start Extraction"}
                </Button>
                <Button type="button" variant="outline" disabled={!running} onClick={handleStop} className="gap-1.5 text-red-600">
                  <Square size={14} />
                  Stop
                </Button>
              </div>
            </form>
          </div>

          {/* Saved History */}
          <div className="bg-white dark:bg-(--card-color) border border-slate-200 dark:border-(--card-border-color) rounded-xl p-5 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Saved Searches</h3>
              <button onClick={fetchHistory} className="text-xs text-primary flex items-center gap-1 hover:underline">
                <RefreshCw size={12} /> Refresh
              </button>
            </div>
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {history.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-6">No saved extractions yet.</p>
              ) : (
                history.map((j) => (
                  <div
                    key={j.id}
                    onClick={() => loadSavedJob(j.id)}
                    className="flex items-center justify-between p-2.5 rounded-lg border border-slate-100 dark:border-(--card-border-color) hover:bg-slate-50 dark:hover:bg-(--dark-sidebar) cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">{j.query}</div>
                      <div className="text-[11px] text-slate-400">
                        {j.totalLeads} leads &middot; {new Date(j.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteSavedJob(j.id);
                      }}
                      className="text-slate-400 hover:text-red-500 p-1"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Results Area */}
        <div className="lg:col-span-8 space-y-5">
          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white dark:bg-(--card-color) border border-slate-200 dark:border-(--card-border-color) rounded-xl p-4">
              <div className="text-xs text-slate-500">Total Leads</div>
              <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{leads.length}</div>
            </div>
            <div className="bg-white dark:bg-(--card-color) border border-slate-200 dark:border-(--card-border-color) rounded-xl p-4">
              <div className="text-xs text-slate-500">Mobile Numbers</div>
              <div className="text-2xl font-bold text-emerald-600 mt-1">{mobileCount}</div>
            </div>
            <div className="bg-white dark:bg-(--card-color) border border-slate-200 dark:border-(--card-border-color) rounded-xl p-4">
              <div className="text-xs text-slate-500">Emails / Socials</div>
              <div className="text-2xl font-bold text-blue-600 mt-1">{emailCount}</div>
            </div>
            <div className="bg-white dark:bg-(--card-color) border border-slate-200 dark:border-(--card-border-color) rounded-xl p-4">
              <div className="text-xs text-slate-500">No Website</div>
              <div className="text-2xl font-bold text-amber-600 mt-1">{noWebCount}</div>
            </div>
          </div>

          {/* Progress */}
          {(running || statusMessage) && (
            <div className="bg-white dark:bg-(--card-color) border border-slate-200 dark:border-(--card-border-color) rounded-xl p-4">
              <div className="flex justify-between text-xs font-medium mb-2">
                <span className="text-slate-700 dark:text-slate-200">{statusMessage}</span>
                <span className="text-primary font-semibold">{running ? `${pct}%` : "Done"}</span>
              </div>
              <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-primary transition-all duration-300" style={{ width: `${running ? pct : 100}%` }} />
              </div>
            </div>
          )}

          {/* Import to Contacts Bar */}
          {leads.length > 0 && currentJobId && (
            <div className="bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-emerald-900 dark:text-emerald-200 font-medium">
                <Users size={16} className="text-emerald-600" />
                <span>Save extracted mobile leads directly to Profiterasoft Contacts with tag:</span>
                <input
                  type="text"
                  value={importTag}
                  onChange={(e) => setImportTag(e.target.value)}
                  className="h-8 px-2.5 rounded-md border border-emerald-300 dark:border-emerald-800 bg-white dark:bg-(--dark-sidebar) text-xs w-36"
                />
              </div>
              <Button
                size="sm"
                onClick={handleImportToContacts}
                disabled={importing}
                className="bg-emerald-600 hover:bg-emerald-700 text-white h-8 text-xs gap-1.5"
              >
                <Users size={13} />
                {importing ? "Importing..." : "Import to Contacts"}
              </Button>
            </div>
          )}

          {/* Table & Filters */}
          <div className="bg-white dark:bg-(--card-color) border border-slate-200 dark:border-(--card-border-color) rounded-xl overflow-hidden shadow-xs">
            <div className="p-4 border-b border-slate-100 dark:border-(--card-border-color) flex flex-wrap gap-2.5 justify-between items-center">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="search"
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  placeholder="Filter name, phone, email..."
                  className="h-9 px-3 rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--dark-sidebar) text-xs w-52"
                />
                <label className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-(--card-border-color) cursor-pointer">
                  <input type="checkbox" checked={filterMobile} onChange={(e) => setFilterMobile(e.target.checked)} />
                  <span>Mobile Only</span>
                </label>
                <label className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-(--card-border-color) cursor-pointer">
                  <input type="checkbox" checked={filterEmail} onChange={(e) => setFilterEmail(e.target.checked)} />
                  <span>Has Email</span>
                </label>
                <label className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-(--card-border-color) cursor-pointer">
                  <input type="checkbox" checked={filterNoWeb} onChange={(e) => setFilterNoWeb(e.target.checked)} />
                  <span>No Website</span>
                </label>
                <label className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-(--card-border-color) cursor-pointer">
                  <input type="checkbox" checked={filterLowRating} onChange={(e) => setFilterLowRating(e.target.checked)} />
                  <span>Rating &lt; 4.0</span>
                </label>
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="outline" disabled={!leads.length} onClick={handleCopyMobiles} className="h-8 text-xs gap-1">
                  <Copy size={12} /> Copy Mobiles
                </Button>
                <Button size="sm" variant="outline" disabled={!leads.length || !currentJobId} onClick={() => downloadFile("csv")} className="h-8 text-xs gap-1">
                  <Download size={12} /> CSV
                </Button>
                <Button size="sm" disabled={!leads.length || !currentJobId} onClick={() => downloadFile("xlsx")} className="h-8 text-xs gap-1 bg-primary text-white">
                  <Download size={12} /> Excel
                </Button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-(--dark-sidebar) text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-(--card-border-color)">
                    <th className="p-3 font-semibold">#</th>
                    <th className="p-3 font-semibold">Business</th>
                    <th className="p-3 font-semibold">Phone</th>
                    <th className="p-3 font-semibold">Email &amp; Socials</th>
                    <th className="p-3 font-semibold">Rating</th>
                    <th className="p-3 font-semibold">Website</th>
                    <th className="p-3 font-semibold">Address</th>
                    <th className="p-3 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLeads.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-10 text-center text-slate-400">
                        {leads.length === 0
                          ? "Enter a keyword and city on the left, then click Start Extraction."
                          : "No leads match your current filter."}
                      </td>
                    </tr>
                  ) : (
                    filteredLeads.map((l, idx) => {
                      const digits = String(l.phone_normalized || l.phone || "").replace(/\D/g, "");
                      const waNum = digits.length === 10 ? `91${digits}` : digits;
                      return (
                        <tr key={`${l.name}-${idx}`} className="border-b border-slate-100 dark:border-(--card-border-color) hover:bg-slate-50/70 dark:hover:bg-(--dark-sidebar)/50">
                          <td className="p-3 text-slate-500">{idx + 1}</td>
                          <td className="p-3">
                            <div className="font-semibold text-slate-900 dark:text-white">{l.name}</div>
                            {l.category && <div className="text-[11px] text-slate-400">{l.category}</div>}
                          </td>
                          <td className="p-3 whitespace-nowrap">
                            {l.phone ? (
                              <div>
                                <div className="font-semibold">{l.phone_normalized || l.phone}</div>
                                <span
                                  className={`inline-block mt-1 text-[10px] px-1.5 py-0.5 rounded font-semibold ${
                                    l.phone_type === "mobile"
                                      ? "bg-emerald-100 text-emerald-700"
                                      : "bg-amber-100 text-amber-700"
                                  }`}
                                >
                                  {l.phone_type === "mobile" ? "Mobile" : "Landline"}
                                </span>
                              </div>
                            ) : (
                              <span className="text-slate-300">-</span>
                            )}
                          </td>
                          <td className="p-3">
                            {l.email ? (
                              <a href={`mailto:${l.email}`} className="text-blue-600 hover:underline flex items-center gap-1">
                                <Mail size={11} /> {l.email}
                              </a>
                            ) : (
                              <span className="text-slate-300">-</span>
                            )}
                            <div className="flex flex-wrap gap-1.5 mt-1.5">
                              {l.instagram && (
                                <a
                                  href={l.instagram}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="px-2 py-0.5 rounded-md border border-pink-200 bg-pink-50 text-pink-700 hover:bg-pink-100 dark:bg-pink-950/40 dark:border-pink-800 dark:text-pink-300 text-[11px] font-semibold transition-colors"
                                >
                                  IG
                                </a>
                              )}
                              {l.facebook && (
                                <a
                                  href={l.facebook}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="px-2 py-0.5 rounded-md border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-950/40 dark:border-blue-800 dark:text-blue-300 text-[11px] font-semibold transition-colors"
                                >
                                  FB
                                </a>
                              )}
                              {l.linkedin && (
                                <a
                                  href={l.linkedin}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="px-2 py-0.5 rounded-md border border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100 dark:bg-sky-950/40 dark:border-sky-800 dark:text-sky-300 text-[11px] font-semibold transition-colors"
                                >
                                  LI
                                </a>
                              )}
                            </div>
                          </td>
                          <td className="p-3 whitespace-nowrap">
                            {l.rating ? (
                              <span className="inline-flex items-center gap-1">
                                <Star size={12} className="text-amber-500 fill-amber-500" />
                                {l.rating} ({l.reviews || "0"})
                              </span>
                            ) : (
                              "-"
                            )}
                          </td>
                          <td className="p-3 whitespace-nowrap">
                            {l.website ? (
                              <a href={l.website} target="_blank" rel="noreferrer" className="text-primary hover:underline inline-flex items-center gap-1">
                                <Globe size={12} /> Visit
                              </a>
                            ) : (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">No Site</span>
                            )}
                          </td>
                          <td className="p-3 max-w-[220px] text-slate-500">{l.address || "-"}</td>
                          <td className="p-3 whitespace-nowrap">
                            <div className="flex gap-1.5">
                              {waNum && l.phone_type !== "landline" && (
                                <a
                                  href={`https://wa.me/${waNum}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs text-[11px] font-semibold inline-flex items-center gap-1 transition-colors"
                                >
                                  <MessageSquare size={12} /> WhatsApp
                                </a>
                              )}
                              {l.maps_url && (
                                <a
                                  href={l.maps_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 dark:border-slate-700 dark:text-slate-200 text-[11px] font-semibold inline-flex items-center gap-1 transition-colors"
                                >
                                  <ExternalLink size={12} /> Map
                                </a>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
