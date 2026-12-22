"use client";

import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import { 
  Building2, Key, RefreshCw, Send, CheckCircle2, 
  ExternalLink, MessageSquare, Copy, Check, ShieldCheck, Zap
} from "lucide-react";
import CommonHeader from "@/src/shared/CommonHeader";
import { Button } from "@/src/elements/ui/button";
import { useSession } from "next-auth/react";
import { useAppSelector } from "@/src/redux/hooks";

interface TemplateItem {
  _id: string;
  template_name: string;
  language: string;
}

interface AgentItem {
  _id: string;
  name: string;
  email: string;
}

interface LeadItem {
  _id: string;
  query_id: string;
  sender_name: string;
  sender_mobile: string;
  product_name: string;
  city: string;
  template_sent: boolean;
  template_name: string;
  createdAt: string;
}

export default function IndiaMartConnectPage() {
  const { data: session }: any = useSession();
  const { selectedWorkspace } = useAppSelector((state) => state.workspace);

  const getApiUrl = (endpoint: string) => {
    const apiBase = typeof window !== "undefined" && window.location.hostname.includes("profiterasoft.com")
      ? "https://api.profiterasoft.com/api"
      : typeof window !== "undefined" && window.location.hostname.includes("autoadssolution.in")
      ? "https://api.autoadssolution.in/api"
      : (process.env.NEXT_PUBLIC_API_URL || "/api");
    return `${apiBase}${endpoint.startsWith("/") ? endpoint : "/" + endpoint}`;
  };

  const getAuthHeaders = () => {
    const token = session?.accessToken;
    const wsId = selectedWorkspace?._id || session?.user?.current_workspace_id || session?.user?.workspace_id;
    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(wsId ? { "x-workspace-id": String(wsId) } : {}),
    };
  };

  const [activeTab, setActiveTab] = useState<"setup" | "leads">("setup");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [copied, setCopied] = useState(false);

  // Form states
  const [glusrCrmKey, setGlusrCrmKey] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [pushWebhookUrl, setPushWebhookUrl] = useState("");
  const [autoSync, setAutoSync] = useState(true);
  const [autoSendTemplate, setAutoSendTemplate] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState("");
  const [selectedAgent, setSelectedAgent] = useState("");
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(null);

  // Lists
  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [agents, setAgents] = useState<AgentItem[]>([]);
  const [leads, setLeads] = useState<LeadItem[]>([]);
  const [totalLeads, setTotalLeads] = useState(0);

  // Load Config
  const fetchConfig = async () => {
    try {
      setLoading(true);
      const res = await fetch(getApiUrl("/indiamart/config"), { headers: getAuthHeaders() });
      const data = await res.json();
      if (data.success && data.config) {
        setGlusrCrmKey(data.config.glusr_crm_key || "");
        setMobileNumber(data.config.mobile_number || "");
        setPushWebhookUrl(data.pushWebhookUrl || "");
        setAutoSync(data.config.auto_sync ?? true);
        setAutoSendTemplate(data.config.auto_send_template ?? false);
        setSelectedTemplate(data.config.template_id || "");
        setSelectedAgent(data.config.assigned_agent_id || "");
        setLastSyncTime(data.config.last_sync_time || null);
        setTemplates(data.templates || []);
        setAgents(data.agents || []);
        setTotalLeads(data.totalLeads || 0);
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to load IndiaMart settings");
    } finally {
      setLoading(false);
    }
  };

  // Load Leads
  const fetchLeads = async () => {
    try {
      const res = await fetch(getApiUrl("/indiamart/leads?limit=50"), { headers: getAuthHeaders() });
      const data = await res.json();
      if (data.success) {
        setLeads(data.leads || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchConfig();
  }, []);

  useEffect(() => {
    if (activeTab === "leads") {
      fetchLeads();
    }
  }, [activeTab]);

  const handleCopyWebhook = () => {
    if (!pushWebhookUrl) return;
    navigator.clipboard.writeText(pushWebhookUrl);
    setCopied(true);
    toast.success("Push Webhook URL copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!glusrCrmKey.trim() && !pushWebhookUrl) {
      toast.error("Please enter your IndiaMart CRM Key");
      return;
    }

    try {
      setSaving(true);
      const res = await fetch(getApiUrl("/indiamart/config"), {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          glusr_crm_key: glusrCrmKey.trim(),
          mobile_number: mobileNumber.trim(),
          auto_sync: autoSync,
          auto_send_template: autoSendTemplate,
          template_id: selectedTemplate || null,
          assigned_agent_id: selectedAgent || null,
        }),
      });

      const data = await res.json();
      if (data.success) {
        toast.success("IndiaMart configuration saved successfully!");
      } else {
        toast.error(data.message || "Failed to save configuration");
      }
    } catch (err) {
      toast.error("Error saving settings");
    } finally {
      setSaving(false);
    }
  };

  const handleSyncNow = async () => {
    if (!glusrCrmKey.trim()) {
      toast.error("Save your CRM Key first before syncing");
      return;
    }

    try {
      setSyncing(true);
      toast.info("Connecting to IndiaMart API...");
      const res = await fetch(getApiUrl("/indiamart/sync-now"), {
        method: "POST",
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(data.message);
        setLastSyncTime(new Date().toISOString());
        fetchLeads();
      } else {
        toast.error(data.message || "Sync failed. Check your CRM Key.");
      }
    } catch (err) {
      toast.error("Network error during sync");
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="space-y-6">
      <CommonHeader
        title="IndiaMart Connect"
        description="Capture IndiaMart buyer inquiries instantly via official Pull & Push APIs, and send automated WhatsApp replies."
      />

      {/* Tabs */}
      <div className="flex items-center gap-3 border-b border-slate-200 dark:border-white/10 pb-3">
        <button
          onClick={() => setActiveTab("setup")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
            activeTab === "setup"
              ? "bg-primary text-white shadow-md shadow-primary/20"
              : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5"
          }`}
        >
          <Building2 size={16} />
          Setup & Auto-Reply
        </button>

        <button
          onClick={() => setActiveTab("leads")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
            activeTab === "leads"
              ? "bg-primary text-white shadow-md shadow-primary/20"
              : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5"
          }`}
        >
          <MessageSquare size={16} />
          Incoming Inquiries ({totalLeads})
        </button>
      </div>

      {activeTab === "setup" ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form (2 cols) */}
          <div className="lg:col-span-2 space-y-6">
            <div className="p-6 rounded-2xl bg-white dark:bg-(--card-color) border border-slate-100 dark:border-white/5 shadow-sm space-y-6">
              {/* Method 1: Push API Webhook */}
              <div className="pb-5 border-b border-slate-100 dark:border-white/5 space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-600 font-bold text-xs">
                    <Zap size={16} />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-800 dark:text-white">Option 1: Real-time Push Webhook (Instant)</h4>
                    <p className="text-xs text-slate-400">Paste this URL in IndiaMart Seller Panel &gt; Lead Manager &gt; Push API</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="text"
                    readOnly
                    value={pushWebhookUrl}
                    className="w-full h-10 px-3 text-xs font-mono rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-black/20 text-slate-700 dark:text-slate-300 focus:outline-none"
                  />
                  <Button
                    onClick={handleCopyWebhook}
                    className="h-10 px-4 flex items-center gap-2 bg-primary hover:bg-primary/90 text-white shrink-0 text-xs"
                  >
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                    {copied ? "Copied" : "Copy"}
                  </Button>
                </div>
              </div>

              {/* Method 2: Pull API (CRM Key) */}
              <div className="flex items-center justify-between pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-600">
                    <Key size={16} />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-800 dark:text-white">Option 2: Pull API Key (GLUSR_CRM_KEY)</h4>
                    <p className="text-xs text-slate-400">Allows automatic background fetching &amp; manual on-demand sync</p>
                  </div>
                </div>

                <Button
                  onClick={handleSyncNow}
                  disabled={syncing || !glusrCrmKey}
                  className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs h-9"
                >
                  <RefreshCw size={14} className={syncing ? "animate-spin" : ""} />
                  {syncing ? "Syncing..." : "Sync Now"}
                </Button>
              </div>

              <form onSubmit={handleSave} className="space-y-5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">
                    IndiaMart CRM Key (GLUSR_CRM_KEY)
                  </label>
                  <input
                    type="password"
                    value={glusrCrmKey}
                    onChange={(e) => setGlusrCrmKey(e.target.value)}
                    placeholder="e.g. mapi_glusr_key_xyz123..."
                    className="w-full h-11 px-4 text-sm rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-black/20 focus:outline-none focus:border-primary text-slate-900 dark:text-white"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">
                    Generated under IndiaMart Seller Panel &gt; Lead Manager &gt; Import/Export Leads &gt; Pull API.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">
                    Registered Mobile Number (Optional)
                  </label>
                  <input
                    type="text"
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    placeholder="e.g. 9876543210"
                    className="w-full h-11 px-4 text-sm rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-black/20 focus:outline-none focus:border-primary text-slate-900 dark:text-white"
                  />
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-white/5 space-y-4">
                  <h4 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2">
                    <Send size={16} className="text-primary" />
                    Automated WhatsApp Reply
                  </h4>

                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      id="autoSend"
                      checked={autoSendTemplate}
                      onChange={(e) => setAutoSendTemplate(e.target.checked)}
                      className="w-4 h-4 rounded text-primary focus:ring-primary"
                    />
                    <label htmlFor="autoSend" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      Send instant WhatsApp template when inquiry arrives
                    </label>
                  </div>

                  {autoSendTemplate && (
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-black/20 border border-slate-100 dark:border-white/5 space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                          Select WhatsApp Template:
                        </label>
                        <select
                          value={selectedTemplate}
                          onChange={(e) => setSelectedTemplate(e.target.value)}
                          className="w-full h-10 px-3 text-sm rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-neutral-900 text-slate-900 dark:text-white focus:outline-none"
                        >
                          <option value="">-- Choose Approved Template --</option>
                          {templates.map((tpl) => (
                            <option key={tpl._id} value={tpl._id}>
                              {tpl.template_name} ({tpl.language})
                            </option>
                          ))}
                        </select>
                        <p className="text-[11px] text-slate-400 mt-1">
                          Variable 1 receives buyer name, Variable 2 receives product requirement.
                        </p>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                          Auto-Assign Lead to Team Member:
                        </label>
                        <select
                          value={selectedAgent}
                          onChange={(e) => setSelectedAgent(e.target.value)}
                          className="w-full h-10 px-3 text-sm rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-neutral-900 text-slate-900 dark:text-white focus:outline-none"
                        >
                          <option value="">-- Choose Agent (Optional) --</option>
                          {agents.map((agent) => (
                            <option key={agent._id} value={agent._id}>
                              {agent.name} ({agent.email})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-4 flex items-center justify-between">
                  <span className="text-xs text-slate-400">
                    {lastSyncTime ? `Last synced: ${new Date(lastSyncTime).toLocaleString()}` : "Not synced yet"}
                  </span>
                  <Button type="submit" disabled={saving} className="bg-primary hover:bg-primary/90 text-white font-semibold">
                    {saving ? "Saving..." : "Save Configuration"}
                  </Button>
                </div>
              </form>
            </div>
          </div>

          {/* Guide Card (1 col) */}
          <div className="space-y-6">
            <div className="p-6 rounded-2xl bg-white dark:bg-(--card-color) border border-slate-100 dark:border-white/5 shadow-sm space-y-4">
              <div className="flex items-center gap-2 text-primary font-bold text-sm">
                <ShieldCheck size={18} />
                Official IndiaMART Integration Guide
              </div>

              <div className="text-xs text-slate-600 dark:text-slate-400 space-y-3 leading-relaxed">
                <p>
                  1. Log in to your IndiaMART seller panel at{" "}
                  <a href="https://seller.indiamart.com" target="_blank" rel="noreferrer" className="text-primary underline">
                    seller.indiamart.com
                  </a>
                </p>
                <p>2. Go to <strong>Lead Manager</strong> &gt; <strong>Import/Export Leads</strong>.</p>
                <p>3. <strong>For Real-time Push:</strong> Click <em>Push API</em>, paste the Webhook URL above, and save.</p>
                <p>4. <strong>For Pull API:</strong> Click <em>Pull API</em> &gt; <em>Generate Key</em>. Copy your <strong>GLUSR_CRM_KEY</strong> and paste it here.</p>
              </div>

              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-700 dark:text-amber-300">
                ⚡ <strong>Tip:</strong> IndiaMart delivers buyer inquiries to multiple suppliers simultaneously. Instant WhatsApp catalog response increases deal closure rate by up to 80%!
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Leads Table */
        <div className="p-6 rounded-2xl bg-white dark:bg-(--card-color) border border-slate-100 dark:border-white/5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-800 dark:text-white">
              Recent Inquiries from IndiaMart
            </h3>
            <Button onClick={fetchLeads} variant="outline" className="text-xs h-8">
              <RefreshCw size={12} className="mr-1.5" /> Refresh
            </Button>
          </div>

          {leads.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-sm">
              No inquiries imported yet. Click &quot;Sync Now&quot; in the Setup tab to pull latest leads.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-white/5 text-xs text-slate-400 uppercase">
                    <th className="py-3 px-4 font-semibold">Buyer Name</th>
                    <th className="py-3 px-4 font-semibold">Phone Number</th>
                    <th className="py-3 px-4 font-semibold">Requirement</th>
                    <th className="py-3 px-4 font-semibold">City</th>
                    <th className="py-3 px-4 font-semibold">WhatsApp Auto-Reply</th>
                    <th className="py-3 px-4 font-semibold">Received</th>
                    <th className="py-3 px-4 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                  {leads.map((lead) => (
                    <tr key={lead._id} className="hover:bg-slate-50 dark:hover:bg-white/2">
                      <td className="py-3.5 px-4 font-medium text-slate-800 dark:text-white">
                        {lead.sender_name}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 font-mono text-xs">
                        +{lead.sender_mobile}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 max-w-xs truncate">
                        {lead.product_name}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 text-xs">
                        {lead.city || "-"}
                      </td>
                      <td className="py-3.5 px-4">
                        {lead.template_sent ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded-full">
                            <CheckCircle2 size={12} /> Sent
                          </span>
                        ) : (
                          <span className="text-[11px] text-slate-400">-</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-400">
                        {new Date(lead.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <a
                          href={`/wa_chat?phone=${lead.sender_mobile}`}
                          className="inline-flex items-center gap-1.5 text-xs text-primary font-semibold hover:underline"
                        >
                          Chat <ExternalLink size={12} />
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
