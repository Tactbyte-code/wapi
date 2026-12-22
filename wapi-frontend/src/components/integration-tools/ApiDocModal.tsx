/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/src/elements/ui/dialog";
import { Button } from "@/src/elements/ui/button";
import { API_DOCS } from "@/src/data/ApiDocs";
import { downloadPostmanCollection, getBaseUrl } from "@/src/utils/apiCodeSnippets";
import { BookOpen, Download, Key, Server, ShieldCheck, Terminal, Layers, CheckCircle2, Copy } from "lucide-react";
import { toast } from "sonner";
import CodeBlock from "./CodeBlock";

interface ApiDocModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ApiDocModal: React.FC<ApiDocModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<"quickstart" | "postman" | "status_codes" | "architecture">("quickstart");
  const baseUrl = getBaseUrl();

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  const handleDownload = () => {
    try {
      downloadPostmanCollection(API_DOCS);
      toast.success("Postman collection downloaded successfully!");
    } catch (err: any) {
      toast.error("Failed to download collection: " + err.message);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[88vh] overflow-hidden flex flex-col p-0 border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) rounded-2xl shadow-2xl">
        <DialogHeader className="p-6 pb-4 border-b border-slate-100 dark:border-(--card-border-color) bg-slate-50/50 dark:bg-black/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-primary flex items-center justify-center border border-emerald-500/20">
              <Terminal size={22} />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold text-slate-900 dark:text-white">
                Developer API Reference & Documentation (v1)
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
                Official REST API specifications, authentication guides, and Postman collections.
              </DialogDescription>
            </div>
          </div>

          <div className="flex items-center gap-2 mt-4 pt-2 border-t border-slate-200/60 dark:border-(--card-border-color) overflow-x-auto custom-scrollbar">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setActiveTab("quickstart")}
              className={`h-8 px-3 rounded-lg text-xs font-semibold transition-all ${
                activeTab === "quickstart"
                  ? "bg-primary text-white hover:bg-primary/90 hover:text-white shadow-sm"
                  : "text-slate-600 dark:text-gray-400 hover:bg-slate-100 dark:hover:bg-white/5"
              }`}
            >
              <Key size={14} className="mr-1.5" />
              Quick Start & Auth
            </Button>

            <Button
              size="sm"
              variant="ghost"
              onClick={() => setActiveTab("postman")}
              className={`h-8 px-3 rounded-lg text-xs font-semibold transition-all ${
                activeTab === "postman"
                  ? "bg-primary text-white hover:bg-primary/90 hover:text-white shadow-sm"
                  : "text-slate-600 dark:text-gray-400 hover:bg-slate-100 dark:hover:bg-white/5"
              }`}
            >
              <Download size={14} className="mr-1.5" />
              Postman Collection
            </Button>

            <Button
              size="sm"
              variant="ghost"
              onClick={() => setActiveTab("status_codes")}
              className={`h-8 px-3 rounded-lg text-xs font-semibold transition-all ${
                activeTab === "status_codes"
                  ? "bg-primary text-white hover:bg-primary/90 hover:text-white shadow-sm"
                  : "text-slate-600 dark:text-gray-400 hover:bg-slate-100 dark:hover:bg-white/5"
              }`}
            >
              <ShieldCheck size={14} className="mr-1.5" />
              HTTP Status Codes
            </Button>

            <Button
              size="sm"
              variant="ghost"
              onClick={() => setActiveTab("architecture")}
              className={`h-8 px-3 rounded-lg text-xs font-semibold transition-all ${
                activeTab === "architecture"
                  ? "bg-primary text-white hover:bg-primary/90 hover:text-white shadow-sm"
                  : "text-slate-600 dark:text-gray-400 hover:bg-slate-100 dark:hover:bg-white/5"
              }`}
            >
              <Layers size={14} className="mr-1.5" />
              Architecture
            </Button>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar text-slate-700 dark:text-gray-300 text-sm">
          {activeTab === "quickstart" && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-(--card-border-color) space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase font-bold text-slate-400 dark:text-gray-500 tracking-wider">
                    Base Server URL
                  </span>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleCopy(baseUrl, "Base URL")}
                    className="h-6 px-2 text-[11px] text-primary hover:text-primary hover:bg-primary/10"
                  >
                    <Copy size={12} className="mr-1" /> Copy
                  </Button>
                </div>
                <code className="text-sm font-mono font-bold text-slate-800 dark:text-white block truncate">
                  {baseUrl}
                </code>
              </div>

              <div className="space-y-3">
                <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Key size={16} className="text-primary" /> Authentication Headers
                </h4>
                <p className="text-xs text-slate-500 dark:text-gray-400 leading-relaxed">
                  All requests to protected endpoints require an API Key passed in the request header. You can generate unlimited API keys from the <strong>API Credentials</strong> tab.
                </p>

                <div className="border border-slate-200 dark:border-(--card-border-color) rounded-xl overflow-hidden shadow-xs">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 dark:bg-black/30 font-bold uppercase text-[10px] text-slate-500 border-b border-slate-200 dark:border-(--card-border-color)">
                      <tr>
                        <th className="px-4 py-2.5">Header</th>
                        <th className="px-4 py-2.5">Example Value</th>
                        <th className="px-4 py-2.5">Description</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-(--card-border-color)">
                      <tr>
                        <td className="px-4 py-3 font-mono font-bold text-primary">x-api-key</td>
                        <td className="px-4 py-3 font-mono text-slate-500">wapi_live_9f8e7d6c...</td>
                        <td className="px-4 py-3">Recommended authentication header.</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3 font-mono font-bold text-primary">Authorization</td>
                        <td className="px-4 py-3 font-mono text-slate-500">ApiKey wapi_live_9f8e7d6c...</td>
                        <td className="px-4 py-3">Standard Authorization header format.</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3 font-mono font-bold text-slate-600 dark:text-gray-400">Content-Type</td>
                        <td className="px-4 py-3 font-mono text-slate-500">application/json</td>
                        <td className="px-4 py-3">Required for all POST and PUT requests.</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Terminal size={16} className="text-primary" /> Quick Test Request (cURL)
                </h4>
                <CodeBlock
                  language="bash"
                  code={`curl -X GET "${baseUrl}/api/contacts" \\
  -H "Content-Type: application/json" \\
  -H "x-api-key: YOUR_API_KEY_HERE"`}
                />
              </div>
            </div>
          )}

          {activeTab === "postman" && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="p-6 rounded-2xl bg-gradient-to-br from-emerald-500/10 via-primary/5 to-transparent border border-emerald-500/20 flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="space-y-2 text-center md:text-left">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    Postman Collection v2.1
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-gray-300 max-w-md leading-relaxed">
                    Import ready-to-test API endpoints with pre-configured headers, parameters, variables, and example payloads directly into your Postman workspace.
                  </p>
                </div>
                <Button
                  onClick={handleDownload}
                  className="bg-primary hover:bg-primary/90 text-white font-bold text-xs h-11 px-5 rounded-xl shadow-lg shadow-emerald-500/20 shrink-0 gap-2"
                >
                  <Download size={16} />
                  Download Collection (.json)
                </Button>
              </div>

              <div className="space-y-3">
                <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-emerald-500" /> How to Import into Postman
                </h4>
                <ol className="space-y-2.5 text-xs text-slate-600 dark:text-gray-400 list-decimal list-inside leading-relaxed">
                  <li>Click the <strong>Download Collection</strong> button above to save the JSON file.</li>
                  <li>Open <strong>Postman</strong> on your desktop or browser.</li>
                  <li>Click <strong>Import</strong> in the top-left corner and choose the downloaded file.</li>
                  <li>Go to the imported Collection ➔ <strong>Variables</strong> tab.</li>
                  <li>Update the <code className="text-primary font-mono font-bold">apiKey</code> variable with your real key from the <strong>API Credentials</strong> page.</li>
                  <li>Select any request (e.g. <em>Send Message</em> or <em>Broadcast Campaign</em>) and click <strong>Send</strong>!</li>
                </ol>
              </div>
            </div>
          )}

          {activeTab === "status_codes" && (
            <div className="space-y-4 animate-in fade-in duration-300">
              <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <ShieldCheck size={16} className="text-primary" /> Standard HTTP Status Codes
              </h4>
              <p className="text-xs text-slate-500 dark:text-gray-400">
                The API returns standard HTTP response codes to indicate the success or failure of requests.
              </p>

              <div className="border border-slate-200 dark:border-(--card-border-color) rounded-xl overflow-hidden shadow-xs">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 dark:bg-black/30 font-bold uppercase text-[10px] text-slate-500 border-b border-slate-200 dark:border-(--card-border-color)">
                    <tr>
                      <th className="px-4 py-2.5">Code</th>
                      <th className="px-4 py-2.5">Status</th>
                      <th className="px-4 py-2.5">Meaning</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-(--card-border-color)">
                    <tr>
                      <td className="px-4 py-3 font-mono font-bold text-emerald-600">200</td>
                      <td className="px-4 py-3 font-semibold">OK</td>
                      <td className="px-4 py-3">The request was successful and data is returned.</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-mono font-bold text-emerald-600">201</td>
                      <td className="px-4 py-3 font-semibold">Created</td>
                      <td className="px-4 py-3">Resource (Campaign, Template, Contact) created successfully.</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-mono font-bold text-amber-500">400</td>
                      <td className="px-4 py-3 font-semibold">Bad Request</td>
                      <td className="px-4 py-3">Invalid payload, missing required parameters or malformed JSON.</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-mono font-bold text-red-500">401</td>
                      <td className="px-4 py-3 font-semibold">Unauthorized</td>
                      <td className="px-4 py-3">Missing or invalid API key in header.</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-mono font-bold text-red-500">404</td>
                      <td className="px-4 py-3 font-semibold">Not Found</td>
                      <td className="px-4 py-3">The requested resource or endpoint path does not exist.</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-mono font-bold text-amber-600">429</td>
                      <td className="px-4 py-3 font-semibold">Too Many Requests</td>
                      <td className="px-4 py-3">Rate limit reached. Please back off and retry after a moment.</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-mono font-bold text-red-600">500</td>
                      <td className="px-4 py-3 font-semibold">Internal Error</td>
                      <td className="px-4 py-3">Server encountered an unexpected error.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "architecture" && (
            <div className="space-y-5 animate-in fade-in duration-300">
              <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Layers size={16} className="text-primary" /> Integration Architecture
              </h4>
              <p className="text-xs text-slate-500 dark:text-gray-400 leading-relaxed">
                The gateway enables two-way communication through REST APIs and Webhooks:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-slate-200 dark:border-(--card-border-color) bg-slate-50/50 dark:bg-black/10 space-y-2">
                  <h5 className="font-bold text-xs text-slate-900 dark:text-white uppercase tracking-wider text-primary">
                    1. Outbound Messaging (REST API)
                  </h5>
                  <p className="text-xs text-slate-600 dark:text-gray-400 leading-relaxed">
                    Triggered from your external systems (CRM, ERP, E-Commerce store). Sends transactional and marketing messages via HTTP POST calls authenticated with your API Key.
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 dark:border-(--card-border-color) bg-slate-50/50 dark:bg-black/10 space-y-2">
                  <h5 className="font-bold text-xs text-slate-900 dark:text-white uppercase tracking-wider text-emerald-600">
                    2. Inbound Webhooks (Event Notifications)
                  </h5>
                  <p className="text-xs text-slate-600 dark:text-gray-400 leading-relaxed">
                    Receive incoming messages, status updates (sent, delivered, read), and customer replies sent back from channels in real time.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-blue-200/60 dark:border-blue-900/30 bg-blue-50/40 dark:bg-blue-900/10 text-xs text-blue-700 dark:text-blue-300">
                <strong>Best Practice:</strong> Implement exponential backoff retry mechanisms for network failures and store your API Keys in secure server-side environment variables.
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ApiDocModal;
