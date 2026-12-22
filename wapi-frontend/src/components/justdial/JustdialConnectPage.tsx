"use client";

import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import { 
  PhoneCall, Copy, Check, Send, CheckCircle2, 
  ExternalLink, MessageSquare, ShieldCheck, RefreshCw, Key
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
  lead_id: string;
  caller_name: string;
  caller_mobile: string;
  category: string;
  city: string;
  template_sent: boolean;
  template_name: string;
  createdAt: string;
}

export default function JustdialConnectPage() {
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
  const [copied, setCopied] = useState(false);

  // Form states
  const [webhookUrl, setWebhookUrl] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [autoSendTemplate, setAutoSendTemplate] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState("");
  const [selectedAgent, setSelectedAgent] = useState("");

  // Lists
  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [agents, setAgents] = useState<AgentItem[]>([]);
  const [leads, setLeads] = useState<LeadItem[]>([]);
  const [totalLeads, setTotalLeads] = useState(0);

  const fetchConfig = async () => {
    try {
      setLoading(true);
      const res = await fetch(getApiUrl("/justdial/config"), { headers: getAuthHeaders() });
      const data = await res.json();
      if (data.success && data.config) {
        setWebhookUrl(data.webhookUrl || "");
        setIsActive(data.config.is_active ?? true);
        setAutoSendTemplate(data.config.auto_send_template ?? false);
        setSelectedTemplate(data.config.template_id || "");
        setSelectedAgent(data.config.assigned_agent_id || "");
        setTemplates(data.templates || []);
        setAgents(data.agents || []);
        setTotalLeads(data.totalLeads || 0);
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to load Justdial settings");
    } finally {
      setLoading(false);
    }
  };

  const fetchLeads = async () => {
    try {
      const res = await fetch(getApiUrl("/justdial/leads?limit=50"), { headers: getAuthHeaders() });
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

  const handleCopy = () => {
    if (!webhookUrl) return;
    navigator.clipboard.writeText(webhookUrl);
    setCopied(true);
    toast.success("Webhook URL copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await fetch(getApiUrl("/justdial/config"), {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          is_active: isActive,
          auto_send_template: autoSendTemplate,
          template_id: selectedTemplate || null,
          assigned_agent_id: selectedAgent || null,
        }),
      });

      const data = await res.json();
      if (data.success) {
        toast.success("Justdial configuration saved successfully!");
      } else {
        toast.error(data.message || "Failed to save configuration");
      }
    } catch (err) {
      toast.error("Error saving settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <CommonHeader
        title="Justdial Connect"
        description="Receive real-time phone inquiries from Justdial, add them to your CRM, and send automated WhatsApp brochures."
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
          <PhoneCall size={16} />
          Webhook Setup & Auto-Reply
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
          Incoming Call Leads ({totalLeads})
        </button>
      </div>

      {activeTab === "setup" ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            <div className="p-6 rounded-2xl bg-white dark:bg-(--card-color) border border-slate-100 dark:border-white/5 shadow-sm space-y-6">
              <div>
                <h3 className="text-base font-bold text-slate-800 dark:text-white">Your Dedicated Justdial Webhook URL</h3>
                <p className="text-xs text-slate-400 mt-0.5">Configure this Webhook URL in your Justdial Vendor Panel</p>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={webhookUrl}
                  className="w-full h-11 px-4 text-xs font-mono rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-black/20 text-slate-700 dark:text-slate-300 focus:outline-none"
                />
                <Button
                  onClick={handleCopy}
                  className="h-11 px-5 flex items-center gap-2 bg-primary hover:bg-primary/90 text-white shrink-0"
                >
                  {copied ? <Check size={16} /> : <Copy size={16} />}
                  {copied ? "Copied" : "Copy URL"}
                </Button>
              </div>

              <form onSubmit={handleSave} className="space-y-5 pt-4 border-t border-slate-100 dark:border-white/5">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-bold text-slate-800 dark:text-white">
                      Integration Status
                    </label>
                    <p className="text-xs text-slate-400">Accept leads from Justdial webhook</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="w-4 h-4 rounded text-primary focus:ring-primary"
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
                      id="jdAutoSend"
                      checked={autoSendTemplate}
                      onChange={(e) => setAutoSendTemplate(e.target.checked)}
                      className="w-4 h-4 rounded text-primary focus:ring-primary"
                    />
                    <label htmlFor="jdAutoSend" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      Send instant WhatsApp template when customer inquires on Justdial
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
                          Variable 1 receives caller name, Variable 2 receives service category.
                        </p>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                          Auto-Assign to Team Member:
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

                <div className="pt-4 flex justify-end">
                  <Button type="submit" disabled={saving} className="bg-primary hover:bg-primary/90 text-white font-semibold">
                    {saving ? "Saving..." : "Save Settings"}
                  </Button>
                </div>
              </form>
            </div>
          </div>

          {/* Guide Card */}
          <div className="space-y-6">
            <div className="p-6 rounded-2xl bg-white dark:bg-(--card-color) border border-slate-100 dark:border-white/5 shadow-sm space-y-4">
              <div className="flex items-center gap-2 text-primary font-bold text-sm">
                <ShieldCheck size={18} />
                How to connect with Justdial
              </div>

              <div className="text-xs text-slate-600 dark:text-slate-400 space-y-3 leading-relaxed">
                <p>1. Copy your dedicated <strong>Webhook URL</strong> from the box on the left.</p>
                <p>2. Open your <strong>Justdial Vendor Portal</strong> or contact your Justdial Relationship Manager (RM).</p>
                <p>3. Ask them to set your <strong>Lead Delivery Webhook</strong> to this URL.</p>
                <p>4. Whenever someone calls or sends inquiry on Justdial, they will instantly receive your WhatsApp message!</p>
              </div>

              <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-[11px] text-blue-700 dark:text-blue-300">
                🚀 Justdial callers expect fast responses. Automated WhatsApp messages with your business profile make a memorable first impression.
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Leads Table */
        <div className="p-6 rounded-2xl bg-white dark:bg-(--card-color) border border-slate-100 dark:border-white/5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-800 dark:text-white">
              Recent Call Leads from Justdial
            </h3>
            <Button onClick={fetchLeads} variant="outline" className="text-xs h-8">
              <RefreshCw size={12} className="mr-1.5" /> Refresh
            </Button>
          </div>

          {leads.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-sm">
              No Justdial leads received yet. Make sure your Webhook URL is configured in your Justdial portal.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-white/5 text-xs text-slate-400 uppercase">
                    <th className="py-3 px-4 font-semibold">Caller Name</th>
                    <th className="py-3 px-4 font-semibold">Mobile Number</th>
                    <th className="py-3 px-4 font-semibold">Category</th>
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
                        {lead.caller_name}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 font-mono text-xs">
                        +{lead.caller_mobile}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                        {lead.category || "Inquiry"}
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
                          href={`/wa_chat?phone=${lead.caller_mobile}`}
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
