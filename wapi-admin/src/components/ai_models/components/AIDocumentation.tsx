/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState } from "react";
import { 
  Sparkles, 
  Copy, 
  Check, 
  ExternalLink, 
  Bot, 
  MessageSquare, 
  Globe, 
  ShieldCheck, 
  Terminal, 
  BookOpen, 
  Key, 
  Cpu, 
  Zap, 
  Sliders, 
  CheckCircle2, 
  ArrowRight,
  Code2,
  HelpCircle,
  Flame
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/src/elements/ui/card";
import { Button } from "@/src/elements/ui/button";
import { Badge } from "@/src/elements/ui/badge";

export default function AIDocumentation({ onSwitchToModels, onAddNew }: { onSwitchToModels: () => void; onAddNew: () => void }) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(id);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const providers = [
    {
      name: "OpenAI",
      badge: "Industry Standard",
      badgeColor: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
      description: "Fast, highly intelligent multimodal reasoning models for auto-replies, flows, and copywriting.",
      portalUrl: "https://platform.openai.com/api-keys",
      models: ["gpt-4o-mini (Recommended Default)", "gpt-4o", "o3-mini", "o1"],
      endpoint: "https://api.openai.com/v1/chat/completions",
      headerExample: 'Authorization: Bearer sk-proj-...',
      headerKey: "Authorization",
      headerVal: "Bearer YOUR_OPENAI_API_KEY",
    },
    {
      name: "Google Gemini",
      badge: "High Speed & 2M Context",
      badgeColor: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
      description: "Next-generation ultra-fast models with extensive context length for document processing and customer queries.",
      portalUrl: "https://aistudio.google.com/app/apikey",
      models: ["gemini-2.0-flash (Ultra Fast)", "gemini-1.5-pro (Deep Analysis)", "gemini-1.5-flash"],
      endpoint: "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent",
      headerExample: "x-goog-api-key: AIzaSy...",
      headerKey: "x-goog-api-key",
      headerVal: "YOUR_GEMINI_API_KEY",
    },
    {
      name: "Anthropic Claude",
      badge: "Top Writing & Empathy",
      badgeColor: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
      description: "Exceptional human-like nuanced conversational capabilities, safe responses, and tone modulation.",
      portalUrl: "https://console.anthropic.com/settings/keys",
      models: ["claude-3-5-sonnet-20241022", "claude-3-5-haiku-20241022"],
      endpoint: "https://api.anthropic.com/v1/messages",
      headerExample: "x-api-key: sk-ant-...",
      headerKey: "x-api-key",
      headerVal: "YOUR_ANTHROPIC_API_KEY",
    },
    {
      name: "Groq (Llama 3.3 & DeepSeek)",
      badge: "Sub-Second Latency (<0.5s)",
      badgeColor: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20",
      description: "Lightning-fast inference on LPU chips. Ideal for instantaneous live chat auto-replies.",
      portalUrl: "https://console.groq.com/keys",
      models: ["llama-3.3-70b-versatile", "deepseek-r1-distill-llama-70b"],
      endpoint: "https://api.groq.com/openai/v1/chat/completions",
      headerExample: "Authorization: Bearer gsk_...",
      headerKey: "Authorization",
      headerVal: "Bearer YOUR_GROQ_API_KEY",
    },
    {
      name: "Mistral AI",
      badge: "European Multilingual",
      badgeColor: "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20",
      description: "Enterprise-grade European AI models with high precision in French, Spanish, German, Hindi, and English.",
      portalUrl: "https://console.mistral.ai/api-keys/",
      models: ["mistral-large-latest", "mistral-small-latest"],
      endpoint: "https://api.mistral.ai/v1/chat/completions",
      headerExample: "Authorization: Bearer ...",
      headerKey: "Authorization",
      headerVal: "Bearer YOUR_MISTRAL_API_KEY",
    },
  ];

  const features = [
    {
      icon: <Bot className="w-6 h-6 text-emerald-500" />,
      title: "WhatsApp Bot Flows & Dynamic Replies",
      desc: "Connect your AI Model to bot triggers to handle customer queries 24/7 without human intervention."
    },
    {
      icon: <Globe className="w-6 h-6 text-blue-500" />,
      title: "Live Chat Multilingual Translation",
      desc: "Instant translation of incoming customer messages and outgoing agent replies across 30+ international languages."
    },
    {
      icon: <Sparkles className="w-6 h-6 text-purple-500" />,
      title: "Tone Shift & Professional Rephrase",
      desc: "Convert informal drafts into Professional, Empathetic, Friendly, or Concise messages with 1 click."
    },
    {
      icon: <Zap className="w-6 h-6 text-amber-500" />,
      title: "Smart Reply Suggestions",
      desc: "Analyzes the conversation context and proposes 3 tailored response options directly in the agent chat box."
    }
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Hero Banner */}
      <Card className="border-none shadow-sm bg-gradient-to-br from-emerald-600 via-teal-700 to-slate-900 text-white rounded-2xl overflow-hidden relative">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-white/10 to-transparent pointer-events-none" />
        <CardContent className="p-6 md:p-8 relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-emerald-100 text-xs font-semibold tracking-wide border border-white/20">
            <Sparkles className="w-3.5 h-3.5 text-emerald-300 animate-pulse" />
            AutoAds AI Intelligence Hub 2026
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
            AI Engine Integration & Configuration Guide
          </h2>
          <p className="text-white/80 max-w-2xl text-sm md:text-base leading-relaxed">
            AutoAds platform connects with world-leading LLM providers to power WhatsApp Bots, live chat translation, tone adjustment, and automated smart reply suggestions.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button 
              onClick={onSwitchToModels}
              className="bg-white hover:bg-emerald-50 text-emerald-900 font-bold px-5 py-2.5 rounded-xl shadow-lg hover:shadow-xl transition-all"
            >
              <Cpu className="w-4 h-4 mr-2 text-emerald-700" />
              Manage Configured Models
            </Button>
            <Button 
              onClick={onAddNew}
              variant="outline"
              className="bg-emerald-950/40 hover:bg-emerald-950/60 border-white/30 text-white font-semibold px-5 py-2.5 rounded-xl backdrop-blur-md"
            >
              <Zap className="w-4 h-4 mr-2 text-emerald-300" />
              Add Custom Model
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 3 Step Quick Setup */}
      <div className="space-y-3">
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
          <Sliders className="w-5 h-5 text-(--text-green-primary)" />
          Quick 3-Step Setup Procedure
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="rounded-xl border border-slate-200/80 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-5 shadow-xs">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-extrabold flex items-center justify-center text-sm mb-3">
              1
            </div>
            <h4 className="font-bold text-sm text-slate-900 dark:text-white mb-1">Get Your API Key</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Sign up or log in to your preferred provider below (OpenAI, Google Gemini, Anthropic, or Groq) and generate an API key.
            </p>
          </Card>

          <Card className="rounded-xl border border-slate-200/80 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-5 shadow-xs">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-extrabold flex items-center justify-center text-sm mb-3">
              2
            </div>
            <h4 className="font-bold text-sm text-slate-900 dark:text-white mb-1">Insert Key in Models List</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              In the Models tab, click <strong>Edit</strong> on any pre-configured model and replace the placeholder with your actual API key.
            </p>
          </Card>

          <Card className="rounded-xl border border-slate-200/80 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-5 shadow-xs">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-extrabold flex items-center justify-center text-sm mb-3">
              3
            </div>
            <h4 className="font-bold text-sm text-slate-900 dark:text-white mb-1">Test & Set As Default</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Use the built-in <strong>Test Model</strong> button to verify live prompt response, then toggle it as Active / Default.
            </p>
          </Card>
        </div>
      </div>

      {/* Provider API Cards */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
            <Key className="w-5 h-5 text-(--text-green-primary)" />
            Supported Providers & Endpoint Specifications
          </h3>
          <span className="text-xs text-slate-400">All models pre-seeded in database</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {providers.map((p, idx) => (
            <Card key={idx} className="rounded-2xl border border-slate-200/90 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) shadow-sm hover:shadow-md transition-shadow overflow-hidden">
              <CardHeader className="p-5 pb-3 border-b border-slate-100 dark:border-slate-800/80">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="font-extrabold text-base text-slate-900 dark:text-white">{p.name}</span>
                    <Badge variant="outline" className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${p.badgeColor}`}>
                      {p.badge}
                    </Badge>
                  </div>
                  <a
                    href={p.portalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center text-xs font-semibold text-(--text-green-primary) hover:underline gap-1"
                  >
                    Get API Key <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <CardDescription className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {p.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-5 space-y-3.5 text-xs">
                {/* Available Models */}
                <div>
                  <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">Top Models:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {p.models.map((m, mIdx) => (
                      <span key={mIdx} className="px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded font-mono text-[11px]">
                        {m}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Endpoint */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Base API Endpoint:</span>
                    <button 
                      onClick={() => copyToClipboard(p.endpoint, `end-${idx}`)}
                      className="text-slate-400 hover:text-slate-700 dark:hover:text-white inline-flex items-center gap-1"
                    >
                      {copiedKey === `end-${idx}` ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedKey === `end-${idx}` ? "Copied" : "Copy"}</span>
                    </button>
                  </div>
                  <div className="p-2 rounded bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-300 font-mono text-[11px] break-all border border-slate-100 dark:border-slate-800">
                    {p.endpoint}
                  </div>
                </div>

                {/* Header format */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Authentication Header:</span>
                    <button 
                      onClick={() => copyToClipboard(p.headerExample, `hdr-${idx}`)}
                      className="text-slate-400 hover:text-slate-700 dark:hover:text-white inline-flex items-center gap-1"
                    >
                      {copiedKey === `hdr-${idx}` ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedKey === `hdr-${idx}` ? "Copied" : "Copy"}</span>
                    </button>
                  </div>
                  <div className="p-2 rounded bg-slate-50 dark:bg-slate-950 text-emerald-600 dark:text-emerald-400 font-mono text-[11px] border border-slate-100 dark:border-slate-800">
                    {p.headerExample}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* AI Features Enabled in System */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
          <Cpu className="w-5 h-5 text-(--text-green-primary)" />
          How AI Powers AutoAds Modules
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {features.map((f, idx) => (
            <Card key={idx} className="rounded-xl border border-slate-200/80 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-5 shadow-xs">
              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 shrink-0">
                  {f.icon}
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white mb-1">{f.title}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{f.desc}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Troubleshooting FAQ */}
      <Card className="rounded-2xl border border-slate-200/80 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-6 shadow-xs space-y-4">
        <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-(--text-green-primary)" />
          Troubleshooting & FAQs
        </h3>
        <div className="space-y-3 text-xs text-slate-600 dark:text-slate-400">
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
            <p className="font-semibold text-slate-800 dark:text-slate-200 mb-1">
              Q: Error 401 "Invalid Authentication / Incorrect API key"
            </p>
            <p>Ensure that in the Headers section, you have entered <code className="text-emerald-600">Bearer YOUR_ACTUAL_API_KEY</code> without trailing spaces or quotes.</p>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
            <p className="font-semibold text-slate-800 dark:text-slate-200 mb-1">
              Q: Error 429 "Quota Exceeded / Rate Limit"
            </p>
            <p>This means your credit balance on OpenAI, Anthropic, or Mistral has been exhausted or you hit your organization billing limit. Add credit in the provider's billing dashboard or switch to Google Gemini (free tier) or Groq.</p>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
            <p className="font-semibold text-slate-800 dark:text-slate-200 mb-1">
              Q: Which model gives the fastest reply time for WhatsApp Chatbots?
            </p>
            <p><strong>Groq Llama 3.3 70B</strong> (latency ~300ms) or <strong>OpenAI GPT-4o mini</strong> / <strong>Gemini 2.0 Flash</strong> provide the fastest responses.</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
