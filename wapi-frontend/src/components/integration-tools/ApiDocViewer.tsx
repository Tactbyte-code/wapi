/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { cn } from "@/src/lib/utils";
import { ApiDocViewerData } from "@/src/types/integrationTools";
import { AlertCircle, BadgeCheck, Check, Copy, Terminal, Code2, Globe, Shield } from "lucide-react";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import CodeBlock from "./CodeBlock";
import { API_DOCS } from "@/src/data/ApiDocs";
import { Button } from "@/src/elements/ui/button";
import {
  generateCurl,
  generatePython,
  generateNode,
  generatePhp,
  getBaseUrl,
  downloadPostmanCollection,
  downloadHtmlDocumentation,
  downloadMarkdownDocumentation,
} from "@/src/utils/apiCodeSnippets";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/src/elements/ui/dropdown-menu";
import { Download, ChevronDown, FileCode, FileText, BookOpen } from "lucide-react";

const ApiDocViewer: React.FC<ApiDocViewerData> = ({ sectionId, onOpenDocModal }) => {
  const { t } = useTranslation();
  const section = API_DOCS.find((s) => s.id === sectionId);
  const baseUrl = getBaseUrl();

  // Track active language tab per endpoint index: "curl" | "python" | "node" | "php" | "json"
  const [activeLang, setActiveLang] = useState<Record<number, string>>({});

  const handleCopy = (e: React.MouseEvent, value: string, label = "API path") => {
    e.stopPropagation();
    navigator.clipboard.writeText(value);
    toast.success(`${label} copied to clipboard`);
  };

  const getActiveTabForEndpoint = (idx: number): string => {
    return activeLang[idx] || "curl";
  };

  const setEndpointTab = (idx: number, lang: string) => {
    setActiveLang((prev) => ({ ...prev, [idx]: lang }));
  };

  if (!section) {
    if (sectionId === "dashboard") {
      return (
        <div className="flex flex-col items-center justify-center h-full p-8 text-center space-y-6">
          <div className="w-24 h-24 rounded-full bg-slate-100 dark:bg-(--dark-body) flex items-center justify-center text-slate-400 dark:text-gray-600 shadow-inner">
            <AlertCircle size={48} />
          </div>
          <div className="max-w-md">
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
              {t("api_dashboard")}
            </h3>
            <p className="text-slate-500 dark:text-gray-400 leading-relaxed">
              {t("pending_desc")}
            </p>
          </div>
        </div>
      );
    }
    return <div className="p-8 text-center text-slate-500">{t("no_data")}</div>;
  }

  return (
    <div className="p-4 md:p-8 pb-20 overflow-y-auto h-full space-y-8 md:space-y-9 animate-in fade-in slide-in-from-bottom-4 duration-500 custom-scrollbar">
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 flex-wrap pb-2 border-b border-slate-200/60 dark:border-(--card-border-color)">
          <div className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-3 flex-wrap">
            <Terminal className="text-primary h-10 w-10 p-2 bg-emerald-50 dark:bg-emerald-500/10 rounded-lg shrink-0" />
            <div className="flex flex-col min-w-0">
              {section.title}
              <div className="text-sm text-slate-600 dark:text-gray-400 max-w-2xl font-normal">
                {section.description}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white font-semibold text-xs px-3.5 py-2 h-9 rounded-xl shadow-sm cursor-pointer">
                  <Download size={15} />
                  <span>Download Documentation</span>
                  <ChevronDown size={14} className="opacity-75" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64 p-1.5 rounded-xl shadow-xl border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color)">
                <DropdownMenuItem
                  onClick={() => {
                    downloadPostmanCollection(API_DOCS);
                    toast.success("Postman collection downloaded!");
                  }}
                  className="cursor-pointer gap-2.5 text-xs py-2 px-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10"
                >
                  <FileCode size={16} className="text-orange-500 shrink-0" />
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">Postman Collection (.json)</p>
                    <p className="text-[11px] text-slate-500">Ready to import into Postman</p>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    downloadHtmlDocumentation(API_DOCS);
                    toast.success("API reference HTML downloaded!");
                  }}
                  className="cursor-pointer gap-2.5 text-xs py-2 px-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10"
                >
                  <FileText size={16} className="text-emerald-500 shrink-0" />
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">HTML Guide (Save as PDF)</p>
                    <p className="text-[11px] text-slate-500">Printable offline documentation</p>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    downloadMarkdownDocumentation(API_DOCS);
                    toast.success("Markdown documentation downloaded!");
                  }}
                  className="cursor-pointer gap-2.5 text-xs py-2 px-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10"
                >
                  <BookOpen size={16} className="text-sky-500 shrink-0" />
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">Markdown Documentation (.md)</p>
                    <p className="text-[11px] text-slate-500">Raw markdown file for docs/repo</p>
                  </div>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {onOpenDocModal && (
              <Button
                variant="outline"
                onClick={onOpenDocModal}
                className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 h-9 rounded-xl border-slate-200 dark:border-(--card-border-color) hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
              >
                <BookOpen size={14} className="text-primary" />
                <span>Quick Start Guide</span>
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-6">
        {section.endpoints.map((endpoint, index) => {
          const currentTab = getActiveTabForEndpoint(index);
          const fullEndpointUrl = `${baseUrl}${endpoint.path}`;

          let snippetCode = "";
          let snippetLang = "bash";

          if (currentTab === "curl") {
            snippetCode = generateCurl(endpoint, baseUrl);
            snippetLang = "bash";
          } else if (currentTab === "python") {
            snippetCode = generatePython(endpoint, baseUrl);
            snippetLang = "python";
          } else if (currentTab === "node") {
            snippetCode = generateNode(endpoint, baseUrl);
            snippetLang = "javascript";
          } else if (currentTab === "php") {
            snippetCode = generatePhp(endpoint, baseUrl);
            snippetLang = "php";
          } else if (currentTab === "json") {
            snippetCode = endpoint.payload ? JSON.stringify(endpoint.payload, null, 2) : "{}";
            snippetLang = "json";
          }

          return (
            <div key={index} className="space-y-3 group">
              <div className="flex items-center gap-4 mb-2">
                <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-(--card-color) flex items-center justify-center text-slate-600 dark:text-gray-300 font-bold text-xs shadow-xs shrink-0">
                  {index + 1}
                </div>
                <div className="flex flex-col gap-0.5 min-w-0">
                  <h2 className="text-[17px] font-semibold text-slate-800 dark:text-white transition-colors">
                    {endpoint.title}
                  </h2>
                  {endpoint.description && (
                    <span className="text-xs text-slate-500 dark:text-gray-400">
                      {endpoint.description}
                    </span>
                  )}
                </div>
              </div>

              <div className="bg-white dark:bg-(--card-color) border border-slate-200 dark:border-(--card-border-color) rounded-xl overflow-hidden shadow-sm">
                {/* Method & Path Header */}
                <div className="px-5 py-3.5 border-b border-slate-200 dark:border-(--card-border-color) bg-slate-50/70 dark:bg-black/20 flex items-center gap-3 flex-wrap justify-between">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span
                      className={cn(
                        "px-3 py-1 rounded-lg text-xs font-bold tracking-wider text-white shadow-xs shrink-0",
                        endpoint.method === "POST"
                          ? "bg-primary"
                          : endpoint.method === "GET"
                            ? "bg-sky-600"
                            : endpoint.method === "DELETE"
                              ? "bg-rose-600"
                              : "bg-amber-600"
                      )}
                    >
                      {endpoint.method}
                    </span>

                    <code className="text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 font-mono truncate">
                      {fullEndpointUrl}
                    </code>

                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={(e) => handleCopy(e, fullEndpointUrl, "Full URL")}
                      className="p-1.5 h-7 w-7 text-slate-400 hover:text-primary hover:bg-emerald-50 dark:hover:bg-white/5 rounded-lg shrink-0"
                      title="Copy full URL"
                    >
                      <Copy size={14} />
                    </Button>
                  </div>

                  <div className="flex items-center gap-2 text-[11px] font-bold text-slate-400 dark:text-gray-500 uppercase tracking-wider shrink-0">
                    <BadgeCheck size={14} className="text-emerald-500" />
                    Header: <code className="text-primary font-mono lowercase">x-api-key</code>
                  </div>
                </div>

                <div className="p-4 md:p-6 space-y-6">
                  {/* Required Headers Pill */}
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-black/10 border border-slate-200/80 dark:border-(--card-border-color) flex items-center justify-between gap-4 flex-wrap text-xs">
                    <div className="flex items-center gap-2">
                      <Shield size={14} className="text-primary shrink-0" />
                      <span className="font-semibold text-slate-600 dark:text-gray-300">Required Headers:</span>
                    </div>
                    <div className="flex items-center gap-3 font-mono text-[11px] flex-wrap">
                      <span className="px-2 py-0.5 rounded bg-white dark:bg-(--card-color) border border-slate-200 dark:border-white/10 text-slate-700 dark:text-gray-300">
                        Content-Type: application/json
                      </span>
                      <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-primary font-bold">
                        x-api-key: YOUR_API_KEY
                      </span>
                    </div>
                  </div>

                  {/* Multi-Language Code Example Section */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Code2 size={16} className="text-primary" /> Implementation Code
                      </h4>

                      {/* Language Tabs */}
                      <div className="flex items-center gap-1 bg-slate-100 dark:bg-black/30 p-1 rounded-lg border border-slate-200/70 dark:border-(--card-border-color)">
                        {[
                          { id: "curl", label: "cURL" },
                          { id: "python", label: "Python" },
                          { id: "node", label: "Node.js" },
                          { id: "php", label: "PHP" },
                          ...(endpoint.payload ? [{ id: "json", label: "JSON Body" }] : []),
                        ].map((tab) => (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setEndpointTab(index, tab.id)}
                            className={cn(
                              "px-2.5 py-1 text-xs font-semibold rounded-md transition-all",
                              currentTab === tab.id
                                ? "bg-white dark:bg-(--card-color) text-primary shadow-xs font-bold"
                                : "text-slate-500 dark:text-gray-400 hover:text-slate-800 dark:hover:text-white"
                            )}
                          >
                            {tab.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <CodeBlock code={snippetCode} language={snippetLang} showCopy={true} />
                  </div>

                  {/* Example Response */}
                  {endpoint.response && (
                    <div className="space-y-3">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Check size={16} className="text-emerald-500" /> Example Response (200 OK)
                      </h4>
                      <CodeBlock code={JSON.stringify(endpoint.response, null, 2)} language="json" showCopy={true} />
                    </div>
                  )}

                  {/* Field Reference Table */}
                  {endpoint.fields && (
                    <div className="space-y-3">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider text-xs">
                        Payload Parameters & Field Reference
                      </h4>
                      <div className="border border-slate-200 dark:border-(--card-border-color) rounded-xl overflow-hidden shadow-xs">
                        <table className="w-full text-xs text-left">
                          <thead className="bg-slate-50 dark:bg-black/20 text-slate-500 dark:text-gray-400 uppercase text-[10px] font-black tracking-wider border-b border-slate-200 dark:border-(--card-border-color)">
                            <tr>
                              <th className="px-4 py-2.5">Field</th>
                              <th className="px-4 py-2.5">Type</th>
                              <th className="px-4 py-2.5">Required</th>
                              <th className="px-4 py-2.5">Description</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-(--card-border-color) dark:text-gray-300">
                            {endpoint.fields.map((field, fIdx) => (
                              <tr key={fIdx} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                                <td className="px-4 py-3 font-mono font-bold text-primary">{field.name}</td>
                                <td className="px-4 py-3 text-slate-500 font-mono">{field.type}</td>
                                <td className="px-4 py-3">
                                  {field.required ? (
                                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400">
                                      YES
                                    </span>
                                  ) : (
                                    <span className="text-[10px] text-slate-400">NO</span>
                                  )}
                                </td>
                                <td className="px-4 py-3 text-slate-600 dark:text-gray-400">{field.description}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ApiDocViewer;
