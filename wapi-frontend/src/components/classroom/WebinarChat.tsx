/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect, useRef } from "react";
import { Send, MessageCircle, User, Radio, Sparkles, AlertCircle } from "lucide-react";
import { Button } from "@/src/elements/ui/button";
import { Input } from "@/src/elements/ui/input";
import { io, Socket } from "socket.io-client";

interface WebinarChatProps {
  webinarId: string;
  initialMessages?: any[];
  studentProfile?: any;
  isChatEnabled?: boolean;
  onOpenAuth?: () => void;
}

export default function WebinarChat({
  webinarId,
  initialMessages = [],
  studentProfile,
  isChatEnabled = true,
  onOpenAuth
}: WebinarChatProps) {
  const [messages, setMessages] = useState<any[]>(initialMessages);
  const [inputText, setInputText] = useState("");
  const [guestName, setGuestName] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize guest name from localStorage if available
  useEffect(() => {
    if (!studentProfile) {
      const saved = localStorage.getItem("webinar_guest_name");
      if (saved) setGuestName(saved);
    }
  }, [studentProfile]);

  useEffect(() => {
    setMessages(initialMessages);
  }, [initialMessages]);

  // Connect Socket.IO
  useEffect(() => {
    if (!webinarId) return;

    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || "";
    const socket: Socket = io(socketUrl, {
      transports: ["websocket", "polling"],
      path: "/socket.io"
    });

    socket.on("connect", () => {
      setIsConnected(true);
    });

    socket.on("disconnect", () => {
      setIsConnected(false);
    });

    const eventName = `webinar:chat:${webinarId}`;
    socket.on(eventName, (newMsg: any) => {
      setMessages((prev) => {
        // avoid duplicate if same timestamp & message
        const exists = prev.some(
          (m) => m._id === newMsg._id || (m.created_at === newMsg.created_at && m.message === newMsg.message)
        );
        if (exists) return prev;
        return [...prev, newMsg];
      });
    });

    return () => {
      socket.off(eventName);
      socket.disconnect();
    };
  }, [webinarId]);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const activeSenderName = studentProfile?.name || guestName.trim() || "";

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    if (!activeSenderName) {
      if (onOpenAuth) onOpenAuth();
      return;
    }

    const textToSend = inputText.trim();
    setInputText("");
    setIsSending(true);

    try {
      const payload = {
        sender_name: activeSenderName,
        message: textToSend,
        sender_type: studentProfile?.role === "instructor" ? "instructor" : "student",
        sender_phone: studentProfile?.phone_number || ""
      };

      const res = await fetch(`/api/learn/webinars/${webinarId}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success && data.data) {
        setMessages((prev) => [...prev, data.data]);
      }
    } catch (err) {
      console.error("Failed to post chat message:", err);
    } finally {
      setIsSending(false);
    }
  };

  const handleSaveGuestName = (e: React.FormEvent) => {
    e.preventDefault();
    if (guestName.trim()) {
      localStorage.setItem("webinar_guest_name", guestName.trim());
    }
  };

  if (!isChatEnabled) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 text-center text-slate-500 bg-slate-900/60">
        <MessageCircle className="w-8 h-8 mb-2 opacity-50" />
        <p className="text-xs font-semibold text-slate-400">Live Chat is Disabled</p>
        <p className="text-[11px] text-slate-500 mt-1">The instructor has turned off the live discussion for this session.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-slate-900/90 text-slate-100 divide-y divide-white/5">
      {/* Header */}
      <div className="p-3.5 px-4 flex items-center justify-between bg-slate-900 shrink-0">
        <div className="flex items-center gap-2">
          <MessageCircle className="w-4 h-4 text-emerald-400" />
          <h4 className="text-xs font-bold text-white uppercase tracking-wider">Live Discussion & Q&A</h4>
        </div>
        <div className="flex items-center gap-1.5">
          <span className={`w-2 h-2 rounded-full ${isConnected ? "bg-emerald-400 animate-pulse" : "bg-amber-400"}`} />
          <span className="text-[10px] text-slate-400 font-medium">
            {isConnected ? "Realtime" : "Connecting"}
          </span>
        </div>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5 custom-scrollbar min-h-0">
        {messages.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <div className="w-10 h-10 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto">
              <Sparkles className="w-5 h-5" />
            </div>
            <p className="text-xs font-semibold text-slate-300">Welcome to the Live Room!</p>
            <p className="text-[11px] text-slate-500 max-w-xs mx-auto">
              Be the first to say hello, ask questions, or share feedback with the instructor.
            </p>
          </div>
        ) : (
          messages.map((msg, idx) => {
            const isInstructor = msg.sender_type === "instructor";
            const timeStr = msg.created_at 
              ? new Date(msg.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) 
              : "";

            return (
              <div key={msg._id || idx} className={`flex items-start gap-2.5 ${isInstructor ? "bg-emerald-500/10 p-2.5 rounded-xl border border-emerald-500/20" : ""}`}>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                  isInstructor ? "bg-emerald-500 text-slate-950 font-black shadow-md shadow-emerald-500/20" : "bg-white/10 text-slate-300"
                }`}>
                  {msg.sender_name?.charAt(0)?.toUpperCase() || "S"}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className={`text-xs font-bold truncate ${isInstructor ? "text-emerald-300" : "text-white"}`}>
                      {msg.sender_name}
                    </span>
                    {isInstructor && (
                      <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-400 font-extrabold uppercase tracking-wider">
                        Host
                      </span>
                    )}
                    {timeStr && (
                      <span className="text-[10px] text-slate-500 ml-auto">
                        {timeStr}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-300 mt-0.5 break-words leading-relaxed select-text">
                    {msg.message}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-3 bg-slate-900 shrink-0">
        {!activeSenderName ? (
          <form onSubmit={handleSaveGuestName} className="space-y-2">
            <p className="text-[11px] text-slate-400">Enter your name to participate in the live chat:</p>
            <div className="flex gap-2">
              <Input
                placeholder="Your full name..."
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className="h-8 text-xs bg-white/5 border-white/10 text-white rounded-lg"
              />
              <Button type="submit" size="sm" className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs h-8 rounded-lg shrink-0">
                Join Chat
              </Button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleSendMessage} className="space-y-1.5">
            <div className="flex items-center justify-between text-[10px] text-slate-400 px-1">
              <span>Chatting as: <strong className="text-emerald-400">{activeSenderName}</strong></span>
              {!studentProfile && (
                <button
                  type="button"
                  onClick={() => {
                    localStorage.removeItem("webinar_guest_name");
                    setGuestName("");
                  }}
                  className="hover:underline text-slate-500"
                >
                  Change Name
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Input
                placeholder="Ask a question or share thoughts..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                disabled={isSending}
                className="h-9 text-xs bg-white/5 border-white/10 text-white rounded-xl focus:border-emerald-500"
              />
              <Button
                type="submit"
                size="sm"
                disabled={isSending || !inputText.trim()}
                className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold h-9 w-9 p-0 rounded-xl shrink-0 shadow-md shadow-emerald-500/20 disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
