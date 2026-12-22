/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useRef, useEffect } from "react";
import { 
  Bot, 
  Send, 
  Sparkles, 
  Loader2, 
  Volume2, 
  VolumeX, 
  Copy, 
  Check, 
  RotateCcw,
  Mic,
  MicOff,
  Plus,
  Camera,
  Image as ImageIcon,
  FileText,
  X,
  Paperclip,
  ZoomIn,
  Maximize2,
  Minimize2
} from "lucide-react";
import { Button } from "@/src/elements/ui/button";
import { toast } from "sonner";

interface AttachmentData {
  data: string; // base64
  mimeType: string;
  name: string;
  size?: number;
}

interface Message {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: string;
  attachment?: AttachmentData;
}

interface ClassroomAiBotProps {
  courseSlug: string;
  courseTitle: string;
  currentLesson: any;
  studentToken?: string | null;
  className?: string;
  isFullScreen?: boolean;
  onToggleFullScreen?: () => void;
  onClose?: () => void;
}

export default function ClassroomAiBot({
  courseSlug,
  courseTitle,
  currentLesson,
  studentToken,
  className = "",
  isFullScreen = false,
  onToggleFullScreen,
  onClose
}: ClassroomAiBotProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome-1",
      role: "assistant",
      text: `Namaste! Main aapka **AI Learning Mentor** hoon. ${currentLesson?.title ? `Abhi aap lesson **"${currentLesson.title}"** padh rahe hain.` : ""} Koi bhi doubt, sawal, ya screenshot bejhijhak puchiye!`,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isPlusMenuOpen, setIsPlusMenuOpen] = useState(false);
  const [attachment, setAttachment] = useState<AttachmentData | null>(null);
  const [previewModalImg, setPreviewModalImg] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Quick prompt suggestions
  const quickPrompts = [
    { label: "💡 Simple Explanation", text: `Is lesson "${currentLesson?.title || 'topic'}" ko simple aur easy shabdon me explain karein.` },
    { label: "📌 Key Takeaways", text: `Is lesson ke top 3 sabse important points kya hain?` },
    { label: "🛠️ Practical Steps", text: `Is concept ko real-life implementation me kaise use karein?` },
    { label: "🎯 Practice Quiz", text: `Is lesson se jude 2 practice sawal puchiye taaki main test kar sakoon.` }
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Close plus menu on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsPlusMenuOpen(false);
      }
    };
    if (isPlusMenuOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
    }
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [isPlusMenuOpen]);

  // Setup Web Speech Recognition
  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = "hi-IN"; // Hindi + Indian English

        recognition.onstart = () => {
          setIsRecording(true);
          toast.info("Bolna shuru karein... (Listening)");
        };

        recognition.onresult = (event: any) => {
          let transcript = "";
          for (let i = event.resultIndex; i < event.results.length; i++) {
            transcript += event.results[i][0].transcript;
          }
          if (transcript) {
            setInput(prev => (prev ? `${prev} ${transcript}` : transcript));
          }
        };

        recognition.onerror = (event: any) => {
          console.error("Speech recognition error:", event.error);
          setIsRecording(false);
          if (event.error !== "no-speech") {
            toast.error(`Voice input error: ${event.error}`);
          }
        };

        recognition.onend = () => {
          setIsRecording(false);
        };

        recognitionRef.current = recognition;
      }
    }
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      toast.error("Voice input is not supported in this browser. Please use Google Chrome.");
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      try {
        recognitionRef.current.start();
      } catch (err) {
        console.error("Could not start speech recognition:", err);
        recognitionRef.current.stop();
        setTimeout(() => {
          try {
            recognitionRef.current.start();
          } catch {
            // ignore
          }
        }, 300);
      }
    }
  };

  // Handle File Input and Base64 conversion
  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 20 * 1024 * 1024) {
      toast.error("File size must be under 20MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = (loadEvt) => {
      const base64Data = loadEvt.target?.result as string;
      setAttachment({
        data: base64Data,
        mimeType: file.type || "image/jpeg",
        name: file.name,
        size: file.size
      });
      setIsPlusMenuOpen(false);
      toast.success(`Attached: ${file.name}`);
    };
    reader.readAsDataURL(file);
    e.target.value = ""; // reset input
  };

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || input).trim();
    if ((!query && !attachment) || isLoading) return;

    const currentAttachment = attachment;
    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      text: query || (currentAttachment ? "📷 [Attached Image / Media]" : ""),
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      attachment: currentAttachment || undefined
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInput("");
    setAttachment(null);
    setIsLoading(true);

    try {
      const token = studentToken || (typeof window !== "undefined" ? localStorage.getItem("token") || localStorage.getItem("auth_token") || localStorage.getItem(`student_token_${courseSlug}`) : null);
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const res = await fetch(`/api/learn/course/${courseSlug}/doubt-solver`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          lesson_id: currentLesson?._id,
          question: query || "Please inspect this attached image/media and answer my doubt regarding this lesson.",
          attachment: currentAttachment ? {
            data: currentAttachment.data,
            mimeType: currentAttachment.mimeType,
            name: currentAttachment.name
          } : undefined,
          history: messages.map(m => ({ role: m.role, text: m.text }))
        })
      });

      const data = await res.json().catch(() => ({}));
      const answerText = data.answer || data.message || "Aapka doubt receive ho gaya hai. Hamare course syllabus aur lesson notes ko follow karein, aur specific doubt ke liye bejhijhak aur puchiye!";

      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        text: answerText,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      };

      setMessages(prev => [...prev, botMsg]);
    } catch (err: any) {
      console.error("AI assistant error:", err);
      const fallbackMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        text: `Aapka sawal: *"${query}"*\n\nIs lesson (**${currentLesson?.title || courseTitle}**) ke context me: Video ke practical steps ko dhyan se dekhein aur apply karein. Agar koi error ya problem aa rahi hai, to aap screenshot ke sath ya Community tab me post karke direct instructor se bhi pooch sakte hain!`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      };
      setMessages(prev => [...prev, fallbackMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success("Answer copied!");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSpeak = (id: string, text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      toast.error("Text-to-speech not supported in this browser");
      return;
    }

    if (isSpeaking === id) {
      window.speechSynthesis.cancel();
      setIsSpeaking(null);
      return;
    }

    window.speechSynthesis.cancel();
    const cleanText = text.replace(/[*#_`]/g, "");
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = "hi-IN";
    utterance.onend = () => setIsSpeaking(null);
    utterance.onerror = () => setIsSpeaking(null);
    setIsSpeaking(id);
    window.speechSynthesis.speak(utterance);
  };

  const clearChat = () => {
    window.speechSynthesis?.cancel();
    setIsSpeaking(null);
    setAttachment(null);
    setMessages([
      {
        id: "welcome-reset",
        role: "assistant",
        text: `Chat reset! ${currentLesson?.title ? `Lesson **"${currentLesson.title}"** ke baare me koi naya doubt puchiye.` : "Aapka doubt solve karne ke liye main tayar hoon."}`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      }
    ]);
  };

  return (
    <div className={`flex flex-col ${isFullScreen ? "h-full w-full" : "h-[580px] rounded-2xl border border-slate-800 shadow-2xl"} bg-slate-900 overflow-hidden relative ${className}`}>
      {/* Hidden File Inputs for Camera, Photo, Files */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleFileSelected}
      />
      <input
        ref={photoInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileSelected}
      />
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,application/pdf"
        className="hidden"
        onChange={handleFileSelected}
      />

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-indigo-950/90 via-slate-900 to-purple-950/90 border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-500 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="text-xs font-bold text-white tracking-wide">AI Doubt Assistant</h3>
              <span className="flex items-center gap-1 text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded-full border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Active
              </span>
            </div>
            <p className="text-[11px] text-slate-400 truncate max-w-[200px] sm:max-w-xs md:max-w-md">
              Trained on: {currentLesson?.title || courseTitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={clearChat}
            title="Reset Chat"
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 transition-all text-xs flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="text-[10px] hidden sm:inline">Reset</span>
          </button>

          {onToggleFullScreen && (
            <button
              type="button"
              onClick={onToggleFullScreen}
              title={isFullScreen ? "Exit Full Screen" : "Full Screen Mode"}
              className="p-1.5 text-indigo-300 hover:text-white bg-indigo-500/10 hover:bg-indigo-500/20 rounded-lg transition-all text-xs flex items-center gap-1 border border-indigo-500/20"
            >
              {isFullScreen ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5" />
                  <span className="text-[10px] hidden sm:inline">Exit Fullscreen</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span className="text-[10px] hidden sm:inline">Fullscreen</span>
                </>
              )}
            </button>
          )}

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              title="Close"
              className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all text-xs flex items-center"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs scrollbar-thin scrollbar-thumb-slate-700">
        {messages.map(msg => (
          <div
            key={msg.id}
            className={`flex items-start gap-2.5 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
          >
            {msg.role === "assistant" ? (
              <div className="w-6 h-6 rounded-lg bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0 mt-0.5">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
            ) : (
              <div className="w-6 h-6 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5 text-[10px] font-bold">
                You
              </div>
            )}

            <div
              className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed shadow-sm group ${
                msg.role === "user"
                  ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-tr-none"
                  : "bg-slate-800/90 border border-slate-700/60 text-slate-200 rounded-tl-none"
              }`}
            >
              {/* Attachment Preview if present in message */}
              {msg.attachment && (
                <div className="mb-2">
                  {msg.attachment.mimeType.startsWith("image/") ? (
                    <div 
                      className="relative rounded-xl overflow-hidden border border-white/20 cursor-pointer max-w-[220px] max-h-[160px] group/img"
                      onClick={() => setPreviewModalImg(msg.attachment!.data)}
                      title="Click to view full image"
                    >
                      <img 
                        src={msg.attachment.data} 
                        alt={msg.attachment.name} 
                        className="w-full h-auto object-cover rounded-xl"
                      />
                      <div className="absolute inset-0 bg-black/30 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center text-white">
                        <ZoomIn className="w-5 h-5 drop-shadow" />
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 p-2 rounded-xl bg-black/20 border border-white/10 text-xs">
                      <FileText className="w-4 h-4 text-emerald-300" />
                      <span className="truncate max-w-[160px] font-medium">{msg.attachment.name}</span>
                    </div>
                  )}
                </div>
              )}

              <div className="whitespace-pre-line break-words text-[13px]">
                {msg.text}
              </div>

              <div className="flex items-center justify-between gap-3 mt-1.5 pt-1 border-t border-white/5 text-[10px] text-slate-400">
                <span>{msg.timestamp}</span>

                {msg.role === "assistant" && (
                  <div className="flex items-center gap-2 opacity-80 group-hover:opacity-100 transition-opacity">
                    <button
                      type="button"
                      onClick={() => handleSpeak(msg.id, msg.text)}
                      title={isSpeaking === msg.id ? "Stop voice" : "Listen in voice"}
                      className="hover:text-indigo-400 transition-colors"
                    >
                      {isSpeaking === msg.id ? <VolumeX className="w-3 h-3 text-indigo-400" /> : <Volume2 className="w-3 h-3" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(msg.id, msg.text)}
                      title="Copy Answer"
                      className="hover:text-emerald-400 transition-colors"
                    >
                      {copiedId === msg.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-start gap-2.5">
            <div className="w-6 h-6 rounded-lg bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0 mt-0.5">
              <Sparkles className="w-3.5 h-3.5 animate-spin" />
            </div>
            <div className="bg-slate-800/80 border border-slate-700/60 rounded-2xl rounded-tl-none px-4 py-3 flex items-center gap-2 text-slate-400">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
              <span className="text-xs">AI Lesson Mentor soch raha hai...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts Chips */}
      <div className="px-4 py-2 bg-slate-950/60 border-t border-slate-800/80 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
        {quickPrompts.map((q, idx) => (
          <button
            key={idx}
            type="button"
            disabled={isLoading}
            onClick={() => handleSendMessage(q.text)}
            className="shrink-0 px-2.5 py-1 rounded-full bg-slate-800/80 hover:bg-indigo-600/30 hover:border-indigo-500/40 border border-slate-700/60 text-[11px] text-slate-300 hover:text-white transition-all"
          >
            {q.label}
          </button>
        ))}
      </div>

      {/* Attachment Preview Bar above Input (ChatGPT style) */}
      {attachment && (
        <div className="px-3 pt-2 bg-slate-900 border-t border-slate-800 flex items-center gap-2">
          <div className="flex items-center gap-2 bg-slate-800/90 border border-slate-700 px-3 py-1.5 rounded-xl text-xs text-slate-200">
            {attachment.mimeType.startsWith("image/") ? (
              <img src={attachment.data} alt="preview" className="w-7 h-7 rounded-lg object-cover border border-slate-600" />
            ) : (
              <Paperclip className="w-4 h-4 text-emerald-400" />
            )}
            <span className="truncate max-w-[180px] font-medium">{attachment.name}</span>
            <button
              type="button"
              onClick={() => setAttachment(null)}
              className="p-1 hover:bg-white/10 rounded-full text-slate-400 hover:text-rose-400 transition-colors ml-1"
              title="Remove attachment"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Recording Status Banner */}
      {isRecording && (
        <div className="px-3 py-1.5 bg-rose-500/10 border-t border-rose-500/30 flex items-center justify-between text-[11px] text-rose-300 animate-pulse">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-rose-500" />
            <span>Listening... Bolna shuru karein (Voice Input Active)</span>
          </div>
          <button
            type="button"
            onClick={toggleRecording}
            className="text-[10px] underline font-bold hover:text-white"
          >
            Done
          </button>
        </div>
      )}

      {/* Input Composer (ChatGPT Style with +, Mic, and Send) */}
      <div className="p-3 bg-slate-900 border-t border-slate-800 relative">
        {/* ChatGPT '+' Popover Menu */}
        {isPlusMenuOpen && (
          <div 
            ref={menuRef}
            className="absolute bottom-16 left-3 w-52 bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl p-1.5 space-y-1 z-30 animate-in fade-in slide-in-from-bottom-2 duration-150"
          >
            <button
              type="button"
              onClick={() => {
                cameraInputRef.current?.click();
              }}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-slate-200 hover:text-white hover:bg-slate-700/80 transition-colors text-xs text-left"
            >
              <div className="w-7 h-7 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0">
                <Camera className="w-4 h-4" />
              </div>
              <div>
                <div className="font-semibold">Camera</div>
                <div className="text-[10px] text-slate-400">Take a photo of error/screen</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                photoInputRef.current?.click();
              }}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-slate-200 hover:text-white hover:bg-slate-700/80 transition-colors text-xs text-left"
            >
              <div className="w-7 h-7 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center shrink-0">
                <ImageIcon className="w-4 h-4" />
              </div>
              <div>
                <div className="font-semibold">Photos</div>
                <div className="text-[10px] text-slate-400">Choose from gallery/screenshot</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                fileInputRef.current?.click();
              }}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-slate-200 hover:text-white hover:bg-slate-700/80 transition-colors text-xs text-left"
            >
              <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4" />
              </div>
              <div>
                <div className="font-semibold">Files</div>
                <div className="text-[10px] text-slate-400">Upload document or media</div>
              </div>
            </button>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-2"
        >
          {/* Plus (+) Button */}
          <button
            type="button"
            onClick={() => setIsPlusMenuOpen(prev => !prev)}
            title="Attach Media / Camera / Files"
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-all ${
              isPlusMenuOpen 
                ? "bg-indigo-600 text-white rotate-45" 
                : "bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700"
            }`}
          >
            <Plus className="w-5 h-5 transition-transform" />
          </button>

          {/* Text Input */}
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isRecording ? "Listening... bolte rahiye..." : `Ask any doubt about "${currentLesson?.title || 'this lesson'}"...`}
            disabled={isLoading}
            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
          />

          {/* Microphone (Voice Input) Button */}
          <button
            type="button"
            onClick={toggleRecording}
            title={isRecording ? "Stop Voice Input" : "Speak your doubt (Voice Input)"}
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-all ${
              isRecording
                ? "bg-rose-600 text-white animate-pulse shadow-lg shadow-rose-600/40"
                : "bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700"
            }`}
          >
            {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>

          {/* Send / Ask Button */}
          <Button
            type="submit"
            disabled={(!input.trim() && !attachment) || isLoading}
            size="sm"
            className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-3 py-2 text-xs font-semibold gap-1.5 shadow-md shadow-indigo-600/20 h-9"
          >
            {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">Ask</span>
          </Button>
        </form>
      </div>

      {/* Image Lightbox Modal */}
      {previewModalImg && (
        <div 
          className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setPreviewModalImg(null)}
        >
          <div className="relative max-w-3xl max-h-[90vh] overflow-hidden rounded-2xl bg-black border border-white/20">
            <button
              type="button"
              onClick={() => setPreviewModalImg(null)}
              className="absolute top-3 right-3 p-2 bg-black/60 hover:bg-black text-white rounded-full transition-colors z-10"
            >
              <X className="w-5 h-5" />
            </button>
            <img src={previewModalImg} alt="Preview" className="w-full h-auto max-h-[85vh] object-contain" />
          </div>
        </div>
      )}
    </div>
  );
}
