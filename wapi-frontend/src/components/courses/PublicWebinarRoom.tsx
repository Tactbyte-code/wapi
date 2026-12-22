"use client";



import React, { useState, useEffect, useRef } from "react";

import { useParams } from "next/navigation";

import {

  Users,

  MessageSquare,

  Send,

  Play,

  Volume2,

  VolumeX,

  Maximize,

  PictureInPicture2,

  ExternalLink,

  Tag,

  Radio,

  Sparkles,

  BarChart2,

  FileText,

  Download,

  Check,

  Calendar,

  Clock,

  Lock,

  ArrowRight,

  ShieldAlert,

  AlertCircle,

  Scan,

  User,
  Phone,
  Mail,
  UserCheck,
} from "lucide-react";

import { Button } from "@/src/elements/ui/button";

import { Input } from "@/src/elements/ui/input";

import { API_BASE_URL } from "@/src/constants/route";



interface ISimulatedChat {

  sender_name: string;

  message: string;

  time_seconds: number;

}



interface ITimelineOffer {

  title: string;

  description?: string;

  button_text: string;

  button_url: string;

  price?: string;

  time_seconds: number;

  duration_seconds: number;

}



interface ITimelinePoll {

  question: string;

  options: string[];

  time_seconds: number;

}



interface ITimelineHandout {

  title: string;

  file_url: string;

  time_seconds: number;

}



interface IRoomData {

  _id: string;

  title: string;

  description: string;

  scheduled_at?: string;

  duration_seconds: number;

  show_brand_logo: boolean;

  redirect_after_webinar_ends: boolean;

  redirect_url: string;

  waiting_image_url: string;

  brand_image_url?: string;

  allow_fullscreen: boolean;

  is_simulated_live: boolean;

  video_type: "youtube" | "upload";

  youtube_url: string;

  youtube_video_id: string;

  video_url: string;

  simulated_chat: ISimulatedChat[];

  timeline_offers: ITimelineOffer[];

  timeline_polls: ITimelinePoll[];

  timeline_handouts: ITimelineHandout[];

  is_chat_enabled: boolean;

  course?: { title: string; instructor_name?: string; thumbnail?: string };

  session_state: "upcoming" | "live" | "ended";

  playback_start_seconds: number;

  countdown_seconds: number;

  password_enabled?: boolean;

  room_password?: string;

  attendee_sign_in_required?: boolean;
}



export default function PublicWebinarRoom() {

  const params = useParams();

  const webinarId = params?.id as string;



  const [room, setRoom] = useState<IRoomData | null>(null);

  const [loading, setLoading] = useState(true);



  // Live session state

  const [sessionState, setSessionState] = useState<"upcoming" | "live" | "ended">("upcoming");

  const [countdownSecs, setCountdownSecs] = useState<number>(0);

  const [hasStarted, setHasStarted] = useState(false);

  const [playbackTime, setPlaybackTime] = useState(0);

  const [isPlaying, setIsPlaying] = useState(false);

  const [isMuted, setIsMuted] = useState(true);



  // Chat & Q&A state

  const [activeTab, setActiveTab] = useState<"chat" | "question">("chat");

  const [chatMessages, setChatMessages] = useState<Array<{ sender_name: string; message: string }>>([]);

  const [userMsg, setUserMsg] = useState("");

  const [userName, setUserName] = useState("");

  const [hasEnteredName, setHasEnteredName] = useState(false);

  const [userQuestion, setUserQuestion] = useState("");

  const [questionSubmitted, setQuestionSubmitted] = useState(false);



  // Timed cues

  const [activeOffer, setActiveOffer] = useState<ITimelineOffer | null>(null);

  const [activePoll, setActivePoll] = useState<ITimelinePoll | null>(null);

  const [activeHandout, setActiveHandout] = useState<ITimelineHandout | null>(null);

  const [votedOption, setVotedOption] = useState<string | null>(null);



  // Password lock

  const [passwordInput, setPasswordInput] = useState("");

  const [isUnlocked, setIsUnlocked] = useState(true);

  const [passwordError, setPasswordError] = useState(false);



  const [viewerCount, setViewerCount] = useState(136);

  // Attendee tracking state

  const [attendeeId, setAttendeeId] = useState<string>("");

  const [attendeePhone, setAttendeePhone] = useState<string>("");

  const [attendeeEmail, setAttendeeEmail] = useState<string>("");
  const [isRegistered, setIsRegistered] = useState<boolean>(true);
  const [regFormName, setRegFormName] = useState<string>("");
  const [regFormPhone, setRegFormPhone] = useState<string>("");
  const [regFormEmail, setRegFormEmail] = useState<string>("");
  const [regSubmitting, setRegSubmitting] = useState<boolean>(false);
  const [regError, setRegError] = useState<string>("");




  const [isMobile, setIsMobile] = useState(false);

  // Video frame sizing: 'fit' (Original 16:9 full view, no cut), 'fill' (Filled/Expanded), 'standard' (16:9 box)

  const [frameSizeMode, setFrameSizeMode] = useState<"fit" | "fill" | "standard">("fit");

  const [showFrameMenu, setShowFrameMenu] = useState(false);

  const [isStreamLoaded, setIsStreamLoaded] = useState(false);

  const [isFloatingPiP, setIsFloatingPiP] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsStreamLoaded(true);
    }, 2200);
    return () => clearTimeout(timer);
  }, []);



  useEffect(() => {

    const checkMobile = () => {

      setIsMobile(

        window.innerWidth < 1024 ||

        /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)

      );

    };

    checkMobile();

    window.addEventListener("resize", checkMobile);

    return () => window.removeEventListener("resize", checkMobile);

  }, []);



  const videoRef = useRef<HTMLVideoElement>(null);

  const iframeRef = useRef<HTMLIFrameElement>(null);

  const stageMediaContainerRef = useRef<HTMLDivElement>(null);

  const initialOffsetRef = useRef<number | null>(null);

  const currentPlaybackSecRef = useRef<number>(0);

  const chatBottomRef = useRef<HTMLDivElement>(null);

  const playerContainerRef = useRef<HTMLDivElement>(null);



  // ── 1. Fetch Room Data ───────────────────────────────────────────────────────

  useEffect(() => {

    async function loadRoom() {

      try {

        setLoading(true);

        const res = await fetch(`${API_BASE_URL}/courses/public/webinars/${webinarId}/room`);

        const data = await res.json();

        if (data.success && data.data) {

          const r: IRoomData = data.data;

          setRoom(r);



          // Check if user requested preview, instant replay, or PiP mode

          const urlParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;

          const isPreviewOrInstant = urlParams && (urlParams.get('preview') === 'true' || urlParams.get('instant') === 'true' || urlParams.get('replay') === 'true' || urlParams.get('pip') === 'true');



          // Password protection check (bypass in preview or PiP mode)

          if (r.password_enabled && r.room_password && !isPreviewOrInstant) {

            setIsUnlocked(false);

          } else {

            setIsUnlocked(true);

          }


          // Attendee sign-in requirement check (bypass in preview/instant)
          if (r.attendee_sign_in_required && !isPreviewOrInstant) {
            const storedPhone = typeof window !== 'undefined' ? (urlParams?.get("phone") || localStorage.getItem(`webinar_phone_${webinarId}`)) : "";
            const storedName = typeof window !== 'undefined' ? (urlParams?.get("name") || localStorage.getItem(`webinar_name_${webinarId}`)) : "";
            if (!storedName || (!storedPhone && !localStorage.getItem(`webinar_email_${webinarId}`))) {
              setIsRegistered(false);
            } else {
              setIsRegistered(true);
            }
          } else {
            setIsRegistered(true);
          }


          const finalState = isPreviewOrInstant ? "live" : (r.session_state || "upcoming");

          setSessionState(finalState);

          setCountdownSecs(isPreviewOrInstant ? 0 : (r.countdown_seconds || 0));



          if (finalState === "live") {

            setHasStarted(true);

            setIsPlaying(true);

          } else {

            setHasStarted(false);

            setIsPlaying(false);

          }



          if (initialOffsetRef.current === null) {

            const startFromParam = urlParams?.get('start');

            if (startFromParam) {

              initialOffsetRef.current = Math.max(0, parseInt(startFromParam, 10));

            } else {

              initialOffsetRef.current = Math.max(0, Math.floor(r.playback_start_seconds || 0));

            }

          }



          if (finalState === "live") {

            const startSec = Math.max(0, r.playback_start_seconds || 0);

            setPlaybackTime(startSec);



            // Populate all chat messages up to current live time

            if (r.simulated_chat && r.simulated_chat.length > 0) {

              const pastChats = r.simulated_chat.filter((m) => m.time_seconds <= startSec);

              setChatMessages(pastChats);

            }

          } else if (finalState === "ended") {

            if (r.redirect_after_webinar_ends && r.redirect_url) {

              window.location.href = r.redirect_url;

            }

          }

        }

      } catch {

        console.error("Failed to load room");

      } finally {

        setLoading(false);

      }

    }

    if (webinarId) loadRoom();

  }, [webinarId]);



  // Fluctuating live viewer count

  useEffect(() => {

    const interval = setInterval(() => {

      setViewerCount((prev) => Math.max(88, prev + Math.floor(Math.random() * 5) - 2));

    }, 7000);

    return () => clearInterval(interval);

  }, []);





  // ── Attendee Tracking & Heartbeat Ping ───────────────────────────────────────

  useEffect(() => {

    if (typeof window !== "undefined" && webinarId) {

      const urlParams = new URLSearchParams(window.location.search);

      const phoneParam = urlParams.get("phone") || localStorage.getItem(`webinar_phone_${webinarId}`) || "";

      const nameParam = urlParams.get("name") || localStorage.getItem(`webinar_name_${webinarId}`) || "";

      const emailParam = urlParams.get("email") || localStorage.getItem(`webinar_email_${webinarId}`) || "";

      const regIdParam = urlParams.get("reg_id") || localStorage.getItem(`webinar_reg_id_${webinarId}`) || "";



      if (nameParam) {

        setUserName(nameParam);

        setHasEnteredName(true);

      }

      if (phoneParam) setAttendeePhone(phoneParam);

      if (regIdParam) setAttendeeId(regIdParam);



      // Record initial visit / attendance

      fetch(`${API_BASE_URL}/courses/public/webinars/${webinarId}/track`, {

        method: "POST",

        headers: { "Content-Type": "application/json" },

        body: JSON.stringify({

          registrant_id: regIdParam || undefined,

          phone_number: phoneParam,

          name: nameParam || "Guest Attendee",

          email: emailParam,

          watch_seconds_delta: 0,

          current_playback_seconds: 0,

          duration_seconds: 3600,

        }),

      })

        .then((r) => r.json())

        .then((d) => {

          if (d.success && d.data?.registrant_id) {

            setAttendeeId(d.data.registrant_id);

            localStorage.setItem(`webinar_reg_id_${webinarId}`, d.data.registrant_id);

          }

        })

        .catch(() => {});

    }

  }, [webinarId]);



  // Periodic attendance & farthest watch point heartbeat ping every 10 seconds

  useEffect(() => {

    let pingInterval: any;

    if (sessionState === "live" && hasStarted && isPlaying && webinarId) {

      pingInterval = setInterval(() => {

        fetch(`${API_BASE_URL}/courses/public/webinars/${webinarId}/track`, {

          method: "POST",

          headers: { "Content-Type": "application/json" },

          body: JSON.stringify({

            registrant_id: attendeeId || undefined,

            phone_number: attendeePhone,

            name: userName || "Guest Attendee",

            watch_seconds_delta: 10,

            current_playback_seconds: Math.floor(playbackTime),

            duration_seconds: room?.duration_seconds || 3600,

          }),

        })

          .then((r) => r.json())

          .then((d) => {

            if (d.success && d.data?.registrant_id && !attendeeId) {

              setAttendeeId(d.data.registrant_id);

              localStorage.setItem(`webinar_reg_id_${webinarId}`, d.data.registrant_id);

            }

          })

          .catch(() => {});

      }, 10000);

    }

    return () => clearInterval(pingInterval);

  }, [sessionState, hasStarted, isPlaying, webinarId, attendeeId, attendeePhone, userName, playbackTime, room]);



  // ── 2. Countdown Clock (for Upcoming State) ──────────────────────────────────

  useEffect(() => {

    let timer: any;

    if (sessionState === "upcoming" && countdownSecs > 0) {

      timer = setInterval(() => {

        setCountdownSecs((prev) => {

          if (prev <= 1) {

            // Auto transition to live!

            setSessionState("live");

            setPlaybackTime(0);

            setHasStarted(true);

            setIsPlaying(true);

            return 0;

          }

          return prev - 1;

        });

      }, 1000);

    }

    return () => clearInterval(timer);

  }, [sessionState, countdownSecs]);



  // ── 3. Simulated Live Playback Timer ─────────────────────────────────────────

  useEffect(() => {

    let interval: any;

    if (sessionState === "live" && hasStarted && isPlaying) {

      interval = setInterval(() => {

        setPlaybackTime((prev) => {

          const next = prev + 1;

          currentPlaybackSecRef.current = next;

          const totalDuration = room?.duration_seconds || 3600;



          if (next >= totalDuration) {

            setIsPlaying(false);

            setSessionState("ended");

            if (room?.redirect_after_webinar_ends && room?.redirect_url) {

              window.location.href = room.redirect_url;

            }

            return totalDuration;

          }

          return next;

        });

      }, 1000);

    }

    return () => clearInterval(interval);

  }, [sessionState, hasStarted, isPlaying, room]);



  // ── 4. Live Cues & Real-time Simulated Chat Ingestion ────────────────────────

  useEffect(() => {

    if (!room || sessionState !== "live") return;



    // Ingest simulated chats that hit exactly this second

    if (room.simulated_chat && room.simulated_chat.length > 0) {

      const currentSecondMessages = room.simulated_chat.filter(

        (m) => m.time_seconds === playbackTime

      );

      if (currentSecondMessages.length > 0) {

        setChatMessages((prev) => [...prev, ...currentSecondMessages]);

      }

    }



    // Timed Offer Trigger

    const offer = room.timeline_offers?.find(

      (o) => playbackTime >= o.time_seconds && playbackTime <= o.time_seconds + (o.duration_seconds || 300)

    );

    setActiveOffer(offer || null);



    // Timed Poll Trigger (active 120s)

    const poll = room.timeline_polls?.find(

      (p) => playbackTime >= p.time_seconds && playbackTime <= p.time_seconds + 120

    );

    setActivePoll(poll || null);



    // Timed Handout Trigger (active 180s)

    const handout = room.timeline_handouts?.find(

      (h) => playbackTime >= h.time_seconds && playbackTime <= h.time_seconds + 180

    );

    setActiveHandout(handout || null);

  }, [playbackTime, room, sessionState]);



  // Auto-scroll chat

  useEffect(() => {

    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });

  }, [chatMessages]);



  // ── Handlers & Audio Controller ─────────────────────────────────────────────

  const sendYtCommand = (func: string, args: any = "") => {

    if (iframeRef.current && iframeRef.current.contentWindow) {

      try {

        iframeRef.current.contentWindow.postMessage(JSON.stringify({ event: "command", func, args }), "*");

      } catch (e) {}

    }

  };



  const handleUnmute = () => {

    setIsMuted(false);

    sendYtCommand("unMute");

    sendYtCommand("setVolume", [100]);

    sendYtCommand("playVideo");

    if (videoRef.current) {

      videoRef.current.muted = false;

      videoRef.current.volume = 1.0;

      videoRef.current.play().catch(() => {});

    }

  };



  const handleToggleMute = () => {

    if (isMuted) {

      handleUnmute();

    } else {

      setIsMuted(true);

      sendYtCommand("mute");

      if (videoRef.current) {

        videoRef.current.muted = true;

      }

    }

  };



  // Attempt unmute upon component mount

  useEffect(() => {

    [100, 400, 800, 1500, 2500].forEach((delay) => {

      setTimeout(() => {

        sendYtCommand("unMute");

        sendYtCommand("setVolume", [100]);

        sendYtCommand("playVideo");

      }, delay);

    });

  }, []);



  // Live Broadcast Enforcer: Ensure video never pauses and continues playing

  useEffect(() => {

    const playEnforcer = setInterval(() => {

      if (sessionState === "live" && isUnlocked) {

        sendYtCommand("playVideo");

        if (videoRef.current && videoRef.current.paused) {

          videoRef.current.play().catch(() => {});

        }

      }

    }, 2500);

    return () => clearInterval(playEnforcer);

  }, [sessionState, isUnlocked]);



  // Unmute automatically on the very first user interaction anywhere on the window

  useEffect(() => {

    const handleFirstInteraction = () => {

      handleUnmute();

      window.removeEventListener("click", handleFirstInteraction);

      window.removeEventListener("keydown", handleFirstInteraction);

      window.removeEventListener("touchstart", handleFirstInteraction);

    };

    window.addEventListener("click", handleFirstInteraction);

    window.addEventListener("keydown", handleFirstInteraction);

    window.addEventListener("touchstart", handleFirstInteraction);

    return () => {

      window.removeEventListener("click", handleFirstInteraction);

      window.removeEventListener("keydown", handleFirstInteraction);

      window.removeEventListener("touchstart", handleFirstInteraction);

    };

  }, []);



  // Listen to YouTube player status events for accurate mute indicator & auto-resume on any pause

  useEffect(() => {

    const handleWindowMessage = (event: MessageEvent) => {

      try {

        const data = typeof event.data === "string" ? JSON.parse(event.data) : event.data;

        if (data && data.event === "infoDelivery" && data.info) {

          if (typeof data.info.currentTime === "number" && data.info.currentTime > 0) {

            currentPlaybackSecRef.current = Math.floor(data.info.currentTime);

            setPlaybackTime(Math.floor(data.info.currentTime));

          }

          if (typeof data.info.muted === "boolean") {

            setIsMuted(data.info.muted);

          }

          if (data.info.playerState === 1) {

            setIsStreamLoaded(true);

          }

          if (data.info.playerState === 2) {

            // Live stream cannot pause! Force resume instantly

            sendYtCommand("playVideo");

          }

        }

        if (data && data.event === "onStateChange" && data.info === 2) {

          // Live stream cannot pause! Force resume instantly

          sendYtCommand("playVideo");

        }

      } catch (e) {}

    };

    window.addEventListener("message", handleWindowMessage);

    return () => window.removeEventListener("message", handleWindowMessage);

  }, []);



  // Prevent keyboard pause or seek shortcuts (Space, Left/Right Arrow, J, K, L)

  useEffect(() => {

    const handleKeyDown = (e: KeyboardEvent) => {

      const target = e.target as HTMLElement;

      const isInput = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);

      if (!isInput && ["Space", "ArrowLeft", "ArrowRight", "KeyK", "KeyJ", "KeyL"].includes(e.code)) {

        e.preventDefault();

        e.stopPropagation();

      }

    };

    window.addEventListener("keydown", handleKeyDown, true);

    return () => window.removeEventListener("keydown", handleKeyDown, true);

  }, []);



  const handleTogglePiP = async () => {
    try {
      // 1. Mobile, Tablet or browser lacking Document PiP: In-App Floating Mini-Player
      if (isMobile || !("documentPictureInPicture" in window)) {
        setIsFloatingPiP((prev) => !prev);
        return;
      }

      // 2. Direct HTML5 Video (Uploaded Video Files)
      if (videoRef.current) {
        if (document.pictureInPictureElement) {
          await document.exitPictureInPicture();
        } else {
          await videoRef.current.requestPictureInPicture();
        }
        return;
      }

      // 3. YouTube Streams on Desktop Chrome/Edge
      if (room?.video_type === "youtube" && room.youtube_video_id) {
        const currentSec = Math.max(
          0,
          currentPlaybackSecRef.current || Math.floor(playbackTime) || initialOffsetRef.current || 0
        );
        const pipUrl = `${window.location.origin}/pip.html?v=${encodeURIComponent(room.youtube_video_id)}&type=youtube&start=${currentSec}&unmute=${isMuted ? "0" : "1"}`;

        if (isMuted) {
          setIsMuted(false);
        }

        if ("documentPictureInPicture" in window) {
          const existingPiP = (window as any).__webinarPiP;
          if (existingPiP && !existingPiP.closed) {
            existingPiP.close();
            (window as any).__webinarPiP = null;
            return;
          }

          const pipWindow = await (window as any).documentPictureInPicture.requestWindow({
            width: 520,
            height: 295,
          });
          (window as any).__webinarPiP = pipWindow;

          pipWindow.document.documentElement.style.width = "100%";
          pipWindow.document.documentElement.style.height = "100%";
          pipWindow.document.documentElement.style.margin = "0";
          pipWindow.document.documentElement.style.padding = "0";
          pipWindow.document.documentElement.style.overflow = "hidden";
          pipWindow.document.documentElement.style.backgroundColor = "#000";

          pipWindow.document.body.style.width = "100%";
          pipWindow.document.body.style.height = "100%";
          pipWindow.document.body.style.margin = "0";
          pipWindow.document.body.style.padding = "0";
          pipWindow.document.body.style.overflow = "hidden";
          pipWindow.document.body.style.backgroundColor = "#000";

          const pipIframe = pipWindow.document.createElement("iframe");
          pipIframe.style.width = "100%";
          pipIframe.style.height = "100%";
          pipIframe.style.border = "none";
          pipIframe.setAttribute("allow", "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share");
          pipIframe.setAttribute("allowfullscreen", "true");
          pipIframe.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
          pipIframe.src = pipUrl;

          pipWindow.document.body.appendChild(pipIframe);

          pipWindow.addEventListener("pagehide", () => {
            (window as any).__webinarPiP = null;
            sendYtCommand("unMute");
            sendYtCommand("setVolume", [100]);
            sendYtCommand("playVideo");
          });
          return;
        }
      }

      setIsFloatingPiP((prev) => !prev);
    } catch (e) {
      console.warn("PiP fallback:", e);
      setIsFloatingPiP((prev) => !prev);
    }
  };





  function handleSendChat() {

    if (!userMsg.trim()) return;

    const name = userName.trim() || "Attendee";

    setChatMessages((prev) => [...prev, { sender_name: name, message: userMsg.trim() }]);



    fetch(`${API_BASE_URL}/courses/public/webinars/${webinarId}/chat`, {

      method: "POST",

      headers: { "Content-Type": "application/json" },

      body: JSON.stringify({ sender_name: name, message: userMsg.trim() }),

    }).catch(() => {});



    setUserMsg("");

  }



  function handleSendQuestion() {

    if (!userQuestion.trim()) return;

    const name = userName.trim() || "Attendee";



    fetch(`${API_BASE_URL}/courses/public/webinars/${webinarId}/chat`, {

      method: "POST",

      headers: { "Content-Type": "application/json" },

      body: JSON.stringify({

        sender_name: name,

        message: `[Question] ${userQuestion.trim()}`,

        sender_type: "student",

      }),

    }).catch(() => {});



    setUserQuestion("");

    setQuestionSubmitted(true);

    setTimeout(() => setQuestionSubmitted(false), 4000);

  }



    async function handleAttendeeSubmit(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (!regFormName.trim()) {
      setRegError("Please enter your full name.");
      return;
    }
    if (!regFormPhone.trim() && !regFormEmail.trim()) {
      setRegError("Please enter your phone number or email address.");
      return;
    }
    setRegSubmitting(true);
    setRegError("");

    try {
      const res = await fetch(`${API_BASE_URL}/courses/public/webinars/${webinarId}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: regFormName.trim(),
          phone_number: regFormPhone.trim(),
          email: regFormEmail.trim(),
          session_time: "Live / Scheduled Session"
        })
      });
      const data = await res.json();
      if (data.success && data.data) {
        const reg = data.data;
        setAttendeeId(reg._id);
        setAttendeePhone(reg.phone_number || regFormPhone.trim());
        setAttendeeEmail(reg.email || regFormEmail.trim());
        setUserName(reg.name || regFormName.trim());
        setHasEnteredName(true);

        if (typeof window !== "undefined") {
          localStorage.setItem(`webinar_reg_id_${webinarId}`, reg._id);
          localStorage.setItem(`webinar_name_${webinarId}`, reg.name || regFormName.trim());
          if (regFormPhone.trim()) localStorage.setItem(`webinar_phone_${webinarId}`, regFormPhone.trim());
          if (regFormEmail.trim()) localStorage.setItem(`webinar_email_${webinarId}`, regFormEmail.trim());
        }

        setIsRegistered(true);
        // Immediate attendance tracking ping with real credentials
        fetch(`${API_BASE_URL}/courses/public/webinars/${webinarId}/track`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            registrant_id: reg._id,
            phone_number: regFormPhone.trim(),
            name: regFormName.trim(),
            email: regFormEmail.trim(),
            watch_seconds_delta: 0,
            current_playback_seconds: Math.floor(playbackTime || 0),
            duration_seconds: room?.duration_seconds || 3600
          })
        }).catch(() => {});
      } else {
        setRegError(data.message || "Registration failed. Please try again.");
      }
    } catch (err: any) {
      setRegError(err.message || "Failed to register. Please try again.");
    } finally {
      setRegSubmitting(false);
    }
  }

  function handleUnlock() {

    if (room && passwordInput.trim() === room.room_password?.trim()) {

      setIsUnlocked(true);

      setPasswordError(false);

      setIsMuted(false);

      handleUnmute();

      [100, 300, 700, 1500, 2500].forEach((delay) => {

        setTimeout(() => handleUnmute(), delay);

      });

    } else {

      setPasswordError(true);

    }

  }



  function toggleFullscreen() {

    if (!playerContainerRef.current) return;

    if (!document.fullscreenElement) {

      playerContainerRef.current.requestFullscreen().catch(() => {});

    } else {

      document.exitFullscreen().catch(() => {});

    }

  }



  // Countdown time components

  const days = Math.floor(countdownSecs / 86400);

  const hours = Math.floor((countdownSecs % 86400) / 3600);

  const minutes = Math.floor((countdownSecs % 3600) / 60);

  const seconds = countdownSecs % 60;



  // ── Render Dedicated PiP Mode (Instant - 0ms delay, no waiting for API) ─────────────

  const isPiPMode = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("pip") === "true";

  if (isPiPMode) {

    const urlParams = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;

    const pipYtId = urlParams?.get("v") || room?.youtube_video_id;

    const pipVideoUrl = urlParams?.get("src") || room?.video_url;

    const pipVideoType = urlParams?.get("type") || room?.video_type || (pipYtId ? "youtube" : "upload");

    const startFromUrl = urlParams?.get("start") ? parseInt(urlParams.get("start")!, 10) : (initialOffsetRef.current || 0);



    return (

      <div className="w-screen h-screen bg-black flex items-center justify-center overflow-hidden m-0 p-0 select-none relative">

        {pipVideoType === "youtube" && pipYtId ? (

          <div className="w-full h-full relative flex items-center justify-center bg-black overflow-hidden">

            <div className="relative w-full aspect-video max-h-full max-w-full bg-black overflow-hidden flex items-center justify-center">

              <iframe

                id="pip-yt-iframe"

                src={`https://www.youtube-nocookie.com/embed/${pipYtId}?autoplay=1&mute=1&controls=0&modestbranding=1&rel=0&iv_load_policy=3&disablekb=1&fs=0&playsinline=1&enablejsapi=1&origin=${typeof window !== "undefined" ? window.location.origin : ""}&start=${startFromUrl}`}

                title="Live Stream Broadcast"

                referrerPolicy="strict-origin-when-cross-origin"

                className="w-full border-0 absolute select-none"
                style={{
                  width: "100%",
                  height: "calc(100% + 84px)",
                  top: "-42px",
                  left: "0",
                  transform: "scale(1.08)",
                  transformOrigin: "center center",
                }}

                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"

                allowFullScreen

                onLoad={() => {

                  const el = document.getElementById("pip-yt-iframe") as HTMLIFrameElement;

                  if (el && el.contentWindow) {

                    [50, 150, 300, 600, 1000, 1500, 2500].forEach((delay) => {

                      setTimeout(() => {

                        el.contentWindow?.postMessage(JSON.stringify({ event: "command", func: "seekTo", args: [startFromUrl, true] }), "*");

                        el.contentWindow?.postMessage(JSON.stringify({ event: "command", func: "playVideo", args: "" }), "*");

                        el.contentWindow?.postMessage(JSON.stringify({ event: "command", func: "unMute", args: "" }), "*");

                        el.contentWindow?.postMessage(JSON.stringify({ event: "command", func: "setVolume", args: [100] }), "*");

                      }, delay);

                    });

                  }

                }}

              />

              {/* Click shield: click unmutes if muted, never pauses */}

              <div

                className="absolute inset-0 z-10 cursor-pointer select-none bg-transparent"

                onClick={() => {

                  const el = document.getElementById("pip-yt-iframe") as HTMLIFrameElement;

                  if (el && el.contentWindow) {

                    el.contentWindow.postMessage(JSON.stringify({ event: "command", func: "unMute", args: "" }), "*");

                    el.contentWindow.postMessage(JSON.stringify({ event: "command", func: "setVolume", args: [100] }), "*");

                    el.contentWindow.postMessage(JSON.stringify({ event: "command", func: "playVideo", args: "" }), "*");

                  }

                }}

              />

            </div>

          </div>

        ) : pipVideoUrl ? (

          <video

            ref={videoRef}

            src={pipVideoUrl}

            autoPlay

            playsInline

            controls={false}

            className="w-full h-full object-contain"

            onLoadedMetadata={() => {

              if (videoRef.current && startFromUrl > 0) {

                videoRef.current.currentTime = startFromUrl;

                videoRef.current.play().catch(() => {});

              }

            }}

          />

        ) : (

          <div className="text-white text-xs">Loading live broadcast...</div>

        )}

      </div>

    );

  }



  // ── Render Loading / Not Found ──────────────────────────────────────────────

  if (loading) {

    return (

      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white">

        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />

        <p className="text-xs text-slate-400 font-medium tracking-wide">Connecting to secure live broadcast room...</p>

      </div>

    );

  }



  if (!room) {

    return (

      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white text-center p-6">

        <div className="max-w-md bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-2xl">

          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-3" />

          <h2 className="text-xl font-bold">Webinar session not found</h2>

          <p className="text-slate-400 text-xs mt-2">

            The session link might be expired or incorrect. Please verify with the event host.

          </p>

        </div>

      </div>

    );

  }



  // ── Render Attendee Sign-in Registration Gate ──────────────────────────────
  if (!isRegistered && room?.attendee_sign_in_required) {
    return (
      <div
        className="min-h-screen bg-slate-950 flex items-center justify-center text-white p-6 relative overflow-hidden bg-cover bg-center"
        style={{
          backgroundImage: room.waiting_image_url || room.brand_image_url ? `url(${room.waiting_image_url || room.brand_image_url})` : undefined,
        }}
      >
        <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-md z-0" />
        <div className="w-full max-w-md bg-slate-900/90 border border-slate-800 backdrop-blur-xl p-8 rounded-3xl shadow-2xl z-10 text-center">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/30 flex items-center justify-center mx-auto mb-4 text-primary">
            <UserCheck size={28} />
          </div>
          <h2 className="text-xl font-bold">{room.title}</h2>
          <p className="text-xs text-slate-400 mt-1">Please enter your details to attend this live masterclass.</p>

          <form onSubmit={handleAttendeeSubmit} className="mt-6 space-y-3.5 text-left">
            <div>
              <label className="text-[11px] font-semibold text-slate-300 block mb-1">Your Full Name *</label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
                <Input
                  type="text"
                  required
                  placeholder="Enter your name"
                  value={regFormName}
                  onChange={(e) => setRegFormName(e.target.value)}
                  className="h-10 pl-9 bg-slate-950 border-slate-800 text-xs text-white"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-300 block mb-1">WhatsApp / Phone Number *</label>
              <div className="relative">
                <Phone className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
                <Input
                  type="tel"
                  placeholder="Enter phone number"
                  value={regFormPhone}
                  onChange={(e) => setRegFormPhone(e.target.value)}
                  className="h-10 pl-9 bg-slate-950 border-slate-800 text-xs text-white"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-300 block mb-1">Email Address (Optional)</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
                <Input
                  type="email"
                  placeholder="Enter email address"
                  value={regFormEmail}
                  onChange={(e) => setRegFormEmail(e.target.value)}
                  className="h-10 pl-9 bg-slate-950 border-slate-800 text-xs text-white"
                />
              </div>
            </div>

            {regError && (
              <p className="text-[11px] text-red-400 font-medium text-center">{regError}</p>
            )}

            <Button
              type="submit"
              disabled={regSubmitting}
              className="w-full h-11 bg-primary hover:bg-primary/90 text-white font-bold text-xs shadow-lg shadow-primary/20 mt-2"
            >
              {regSubmitting ? "Registering..." : "Join Webinar Room"}
            </Button>
          </form>
        </div>
      </div>
    );
  }

  // ── Render Password Screen ──────────────────────────────────────────────────

  if (!isUnlocked) {

    return (

      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white p-6 relative overflow-hidden">

        <div className="w-full max-w-md bg-slate-900/90 border border-slate-800 backdrop-blur-xl p-8 rounded-3xl shadow-2xl z-10 text-center">

          <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto mb-4 text-amber-400">

            <Lock size={26} />

          </div>

          <h2 className="text-xl font-bold">{room.title}</h2>

          <p className="text-xs text-slate-400 mt-1">This live masterclass is password protected.</p>



          <div className="mt-6 space-y-3">

            <Input

              type="password"

              placeholder="Enter room access password"

              value={passwordInput}

              onChange={(e) => setPasswordInput(e.target.value)}

              onKeyDown={(e) => e.key === "Enter" && handleUnlock()}

              className="h-11 bg-slate-950 border-slate-800 text-center text-sm font-semibold tracking-wider text-white"

            />

            {passwordError && (

              <p className="text-[11px] text-red-400 font-medium">Incorrect password. Please try again.</p>

            )}

            <Button

              onClick={handleUnlock}

              className="w-full h-11 bg-primary hover:bg-primary/90 text-white font-bold text-xs shadow-lg shadow-primary/20"

            >

              Enter Watch Room

            </Button>

          </div>

        </div>

      </div>

    );

  }



  // ── Render Webinar Ended State ──────────────────────────────────────────────

  if (sessionState === "ended") {

    return (

      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white p-6">

        <div className="max-w-lg bg-slate-900 border border-slate-800 p-8 rounded-3xl text-center shadow-2xl">

          <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/30 flex items-center justify-center mx-auto mb-4 text-primary">

            <Sparkles size={28} />

          </div>

          <h2 className="text-2xl font-black">{room.title}</h2>

          <p className="text-xs text-slate-400 mt-2">

            This live broadcast masterclass has concluded. Thank you for attending!

          </p>

          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">

            <button

              onClick={() => {

                setSessionState("live");

                setPlaybackTime(0);

                setHasStarted(true);

                setIsPlaying(true);

              }}

              className="px-6 py-3 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold text-xs shadow-xl shadow-primary/20 flex items-center gap-2 cursor-pointer transition-all hover:scale-105"

            >

              <Play size={14} className="fill-white" />

              <span>Watch Instant Session / Replay</span>

            </button>

          </div>

          {room.redirect_url && (

            <a

              href={room.redirect_url}

              className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold text-xs shadow-xl shadow-primary/20"

            >

              <span>Continue to Next Steps</span>

              <ArrowRight size={14} />

            </a>

          )}

        </div>

      </div>

    );

  }



  // ── Render Upcoming / Countdown Waiting Room State ──────────────────────────

  if (sessionState === "upcoming") {

    return (

      <div

        className="min-h-screen bg-slate-950 text-white flex flex-col justify-between p-6 sm:p-10 relative overflow-hidden bg-cover bg-center"

        style={{

          backgroundImage: room.waiting_image_url || room.brand_image_url ? `url(${room.waiting_image_url || room.brand_image_url})` : undefined,

        }}

      >

        {/* Dark overlay backdrop */}

        <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-md z-0" />



        {/* Top Header */}

        <header className="relative z-10 flex items-center justify-between">

          <div className="flex items-center gap-2">

            {room.show_brand_logo && (

              <span className="font-extrabold text-sm sm:text-base tracking-tight bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">

                AUTOADS LIVE

              </span>

            )}

            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">

              UPCOMING SESSION

            </span>

          </div>



          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/80 border border-slate-800 text-xs font-semibold text-slate-300">

            <Users size={13} className="text-emerald-400" />

            <span>{viewerCount} waiting</span>

          </div>

        </header>



        {/* Center Countdown Hero */}

        <main className="relative z-10 max-w-2xl mx-auto text-center my-auto py-10 space-y-6">

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/20 border border-red-500/30 text-red-400 text-xs font-bold animate-pulse">

            <Radio size={13} />

            <span>LIVE BROADCAST STARTING SOON</span>

          </div>



          <h1 className="text-2xl sm:text-4xl font-black leading-tight tracking-tight drop-shadow-md">

            {room.title}

          </h1>



          {room.description && (

            <p className="text-xs sm:text-sm text-slate-300 max-w-lg mx-auto leading-relaxed drop-shadow">

              {room.description}

            </p>

          )}



          {/* Countdown Clock Grid (Days : Hours : Mins : Secs) */}

          <div className="pt-4 pb-2">

            <p className="text-xs uppercase font-extrabold tracking-widest text-slate-400 mb-4">

              Webinar Starts In

            </p>

            <div className="grid grid-cols-4 gap-2 sm:gap-4 max-w-md mx-auto">

              <div className="bg-slate-900/90 border border-slate-800 p-3 sm:p-4 rounded-2xl shadow-xl backdrop-blur-md">

                <div className="text-2xl sm:text-4xl font-black font-mono text-white">

                  {String(days).padStart(2, "0")}

                </div>

                <div className="text-[10px] sm:text-xs font-bold uppercase text-slate-400 mt-1">Days</div>

              </div>

              <div className="bg-slate-900/90 border border-slate-800 p-3 sm:p-4 rounded-2xl shadow-xl backdrop-blur-md">

                <div className="text-2xl sm:text-4xl font-black font-mono text-white">

                  {String(hours).padStart(2, "0")}

                </div>

                <div className="text-[10px] sm:text-xs font-bold uppercase text-slate-400 mt-1">Hours</div>

              </div>

              <div className="bg-slate-900/90 border border-slate-800 p-3 sm:p-4 rounded-2xl shadow-xl backdrop-blur-md">

                <div className="text-2xl sm:text-4xl font-black font-mono text-white">

                  {String(minutes).padStart(2, "0")}

                </div>

                <div className="text-[10px] sm:text-xs font-bold uppercase text-slate-400 mt-1">Mins</div>

              </div>

              <div className="bg-slate-900/90 border border-slate-800 p-3 sm:p-4 rounded-2xl shadow-xl backdrop-blur-md border-primary/40">

                <div className="text-2xl sm:text-4xl font-black font-mono text-primary">

                  {String(seconds).padStart(2, "0")}

                </div>

                <div className="text-[10px] sm:text-xs font-bold uppercase text-primary mt-1">Secs</div>

              </div>

            </div>

          </div>



          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/80 max-w-md mx-auto text-xs text-slate-300 space-y-1">

            <p className="font-semibold text-white">Please keep this browser tab open</p>

            <p className="text-[11px] text-slate-400">

              The live masterclass stream and interactive chat will start automatically when the timer reaches zero.

            </p>

          </div>

        </main>



        {/* Footer */}

        <footer className="relative z-10 text-center text-xs text-slate-500">

          Powered by AutoAds Simulated Live Engine

        </footer>

      </div>

    );

  }



  // ── Render Live Session View (Simulated Live Streaming) ──────────────────────

  return (

    <div className="min-h-screen bg-slate-950 text-white flex flex-col overflow-hidden">

      {/* ── Top Header ───────────────────────────────────────────────────── */}

      <header className="h-14 px-4 sm:px-6 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between z-20">

        <div className="flex items-center gap-3 min-w-0">

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-600/20 border border-red-500/40 text-red-400 font-bold text-xs">

            <Radio size={12} className="animate-pulse" />

            <span>LIVE</span>

          </div>



          <h1 className="font-bold text-sm sm:text-base text-white truncate max-w-md">

            {room.title}

          </h1>

        </div>



        <div className="flex items-center gap-3">

          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800 text-slate-300 text-xs font-semibold">

            <Users size={13} className="text-emerald-400" />

            <span>{viewerCount} watching</span>

          </div>

        </div>

      </header>



      {/* ── Main Watch Stage ─────────────────────────────────────────────── */}

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden relative min-h-0">

        {/* Video Player (Center / Left) */}

        {/* Placeholder in main stage when video is floating in In-App PiP mini player */}
        {isFloatingPiP && (
          <div className="flex-1 min-h-[42vh] sm:min-h-[50vh] lg:min-h-0 bg-slate-950 flex flex-col items-center justify-center p-6 text-center border-b lg:border-b-0 lg:border-r border-slate-800">
            <div className="w-14 h-14 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mb-3">
              <PictureInPicture2 size={26} className="text-emerald-400 animate-pulse" />
            </div>
            <h3 className="text-base font-bold text-white mb-1">Live Stream Playing in Mini-Player</h3>
            <p className="text-xs text-slate-400 mb-4 max-w-xs">
              Live broadcast is active in floating window. You can interact with chat, view offers &amp; polls below.
            </p>
            <Button
              onClick={() => setIsFloatingPiP(false)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-2 shadow-lg cursor-pointer"
            >
              <Maximize size={14} />
              <span>Expand Video to Main Screen</span>
            </Button>
          </div>
        )}

        {/* Video Player (Center / Left) */}
        <div
          id="webinar-stage-host"
          ref={playerContainerRef}
          className={`transition-all duration-300 ${
            isFloatingPiP
              ? "fixed bottom-4 right-4 z-50 w-[290px] sm:w-[380px] aspect-video rounded-2xl shadow-2xl border-2 border-emerald-500/90 bg-black overflow-hidden group"
              : "flex-1 min-h-[42vh] sm:min-h-[50vh] lg:min-h-0 bg-black flex items-center justify-center relative overflow-hidden"
          }`}
        >
          {/* Floating PiP Header Controls (When in Floating Mini-Player mode) */}
          {isFloatingPiP && (
            <div className="absolute top-2 right-2 z-50 flex items-center gap-1.5 opacity-90 hover:opacity-100 transition-opacity">
              <button
                onClick={() => setIsFloatingPiP(false)}
                className="p-1.5 rounded-lg bg-black/80 hover:bg-black text-white text-xs border border-white/20 shadow-md flex items-center gap-1 cursor-pointer"
                title="Expand to Full Stage"
              >
                <Maximize size={13} className="text-emerald-400" />
                <span className="text-[10px] font-bold">Expand</span>
              </button>
              <button
                onClick={() => setIsFloatingPiP(false)}
                className="w-6 h-6 rounded-lg bg-black/80 hover:bg-red-600 text-white text-xs border border-white/20 shadow-md flex items-center justify-center cursor-pointer font-bold"
                title="Close Mini-Player"
              >
                ✕
              </button>
            </div>
          )}

          {/* Live Stream Video View (Direct Autoplay - No start button screen) */}

          <div className="w-full h-full relative flex items-center justify-center overflow-hidden bg-black select-none">

              {room.video_type === "upload" && room.video_url ? (

                <div className="w-full h-full relative overflow-hidden flex items-center justify-center">

                  <video

                    ref={videoRef}

                    src={room.video_url}

                    autoPlay

                    playsInline

                    className="w-full h-full object-contain pointer-events-none select-none"

                    controls={false}

                    onPause={() => {

                      // Live broadcast cannot pause!

                      videoRef.current?.play().catch(() => {});

                    }}

                    onLoadedMetadata={() => {

                      if (videoRef.current && playbackTime > 0) {

                        videoRef.current.currentTime = playbackTime;

                      }

                    }}

                    onEnded={() => {

                      if (room.redirect_after_webinar_ends && room.redirect_url) {

                        window.location.href = room.redirect_url;

                      }

                    }}

                  />

                  {/* Click shield for direct video: click unmutes if muted, never pauses */}

                  <div

                    className="absolute inset-0 z-10 cursor-pointer select-none"

                    onClick={() => {

                      if (isMuted) {

                        handleUnmute();

                      } else if (videoRef.current && videoRef.current.paused) {

                        videoRef.current.play().catch(() => {});

                      }

                    }}

                    onContextMenu={(e) => e.preventDefault()}

                  />

                </div>

              ) : room.video_type === "youtube" && room.youtube_video_id ? (
                /* Whitelabel Masked YouTube: 16:9 aspect fit, zero YouTube title/watermark/thumbnail */
                <div
                  ref={stageMediaContainerRef}
                  className="w-full h-full relative flex items-center justify-center bg-black overflow-hidden select-none"
                >
                  <div
                    className={`relative bg-black overflow-hidden flex items-center justify-center transition-all duration-300 ${
                      frameSizeMode === "fill"
                        ? "w-full h-full"
                        : "w-full aspect-video max-h-full max-w-full"
                    }`}
                  >
                    <iframe
                      ref={iframeRef}
                      src={`https://www.youtube-nocookie.com/embed/${room.youtube_video_id}?autoplay=1&mute=1&controls=0&modestbranding=1&rel=0&iv_load_policy=3&disablekb=1&fs=0&playsinline=1&enablejsapi=1&origin=${typeof window !== "undefined" ? window.location.origin : ""}&start=${initialOffsetRef.current || 0}`}
                      title="Live Stream Broadcast"
                      referrerPolicy="strict-origin-when-cross-origin"
                      onLoad={() => {
                        [100, 300, 600, 1200, 2000].forEach((delay) => {
                          setTimeout(() => {
                            sendYtCommand("playVideo");
                          }, delay);
                        });
                      }}
                      className="w-full border-0 absolute select-none transition-all duration-300"
                      style={
                        frameSizeMode === "fill"
                          ? {
                              width: "135%",
                              height: "135%",
                              top: "-17.5%",
                              left: "-17.5%",
                              transform: "scale(1.15)",
                              transformOrigin: "center center",
                            }
                          : {
                              width: "100%",
                              height: "calc(100% + 84px)",
                              top: "-42px",
                              left: "0",
                              transform: "scale(1.08)",
                              transformOrigin: "center center",
                            }
                      }
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                    />

                    {/* Live Broadcast Curtain: completely masks YouTube thumbnail, title & red play button */}
                    {!isStreamLoaded && (
                      <div className="absolute inset-0 z-25 bg-slate-950 flex flex-col items-center justify-center p-6 text-center select-none pointer-events-none transition-opacity duration-700">
                        <div className="relative mb-4">
                          <div className="w-16 h-16 rounded-full border-4 border-red-500/30 border-t-red-500 animate-spin" />
                          <Radio className="w-7 h-7 text-red-500 absolute inset-0 m-auto animate-pulse" />
                        </div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/20 border border-red-500/40 text-red-400 font-bold text-xs uppercase tracking-wider mb-2">
                          <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                          LIVE BROADCAST STREAM
                        </div>
                        <h3 className="text-base sm:text-lg font-bold text-white max-w-md line-clamp-1">{room.title}</h3>
                        <p className="text-xs text-slate-400 mt-1">Connecting to high-definition live satellite feed...</p>
                      </div>
                    )}

                    {/* Top-Left Live Watermark Badge */}
                    <div className="absolute top-3 left-3 z-20 flex items-center gap-2 pointer-events-none select-none">
                      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-600/90 text-white font-bold text-xs tracking-wider shadow-lg shadow-red-900/40">
                        <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                        <span>LIVE</span>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-black/60 backdrop-blur-sm text-[11px] font-semibold text-slate-300 border border-white/10 hidden sm:inline-block">
                        1080p HD
                      </span>
                    </div>

                    {/* Top-Right Viewers Badge */}
                    <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/70 backdrop-blur-md text-white text-xs font-semibold border border-white/10 shadow-lg pointer-events-none select-none">
                      <Users size={13} className="text-emerald-400" />
                      <span>{viewerCount} Live</span>
                    </div>

                    {/* Transparent Click Shield: Click anywhere to unmute live sound + disables right-click + NEVER PAUSES */}
                    <div
                      className="absolute inset-0 z-20 cursor-pointer select-none bg-transparent"
                      onClick={() => {
                        if (isMuted) {
                          handleUnmute();
                        } else {
                          sendYtCommand("playVideo");
                          if (videoRef.current && videoRef.current.paused) {
                            videoRef.current.play().catch(() => {});
                          }
                        }
                      }}
                      onContextMenu={(e) => e.preventDefault()}
                    />
                  </div>
                </div>
              ) : (

                <div className="text-slate-500 text-center">

                  <p>Stream broadcast in progress</p>

                </div>

              )}






              {/* Custom Live Audio & Stream Controls Bar (NO SEEK BAR!) */}

              <div className="absolute bottom-4 left-4 z-40 flex items-center gap-2 bg-slate-900/90 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-slate-700/60 shadow-xl">




                {/* Frame Size Switcher for Attendee */}

                <div className="relative">

                  <button

                    onClick={() => setShowFrameMenu(!showFrameMenu)}

                    className="text-slate-300 hover:text-white flex items-center gap-1 cursor-pointer"

                    title="Change Video Frame Size"

                  >

                    <Scan size={14} className="text-primary" />

                    <span className="text-[11px] font-semibold capitalize hidden sm:inline">

                      {frameSizeMode === "fit" ? "Fit 16:9" : "Full Zoom"}

                    </span>

                  </button>



                  {showFrameMenu && (

                    <div className="absolute bottom-9 left-0 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-1.5 z-50 min-w-[130px] flex flex-col gap-1">

                      <button

                        onClick={() => {

                          setFrameSizeMode("fit");

                          setShowFrameMenu(false);

                        }}

                        className={`text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-between ${

                          frameSizeMode === "fit" ? "bg-primary text-white" : "text-slate-300 hover:bg-slate-800"

                        }`}

                      >

                        <span>Fit (Complete)</span>

                        {frameSizeMode === "fit" && <Check size={12} />}

                      </button>

                      <button

                        onClick={() => {

                          setFrameSizeMode("fill");

                          setShowFrameMenu(false);

                        }}

                        className={`text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-between ${

                          frameSizeMode === "fill" ? "bg-primary text-white" : "text-slate-300 hover:bg-slate-800"

                        }`}

                      >

                        <span>Fill (No black bars)</span>

                        {frameSizeMode === "fill" && <Check size={12} />}

                      </button>

                    </div>

                  )}

                </div>



                {room.allow_fullscreen && (

                  <button

                    onClick={toggleFullscreen}

                    className="text-slate-300 hover:text-white ml-2 pl-2 border-l border-slate-700 cursor-pointer"

                    title="Fullscreen"

                  >

                    <Maximize size={15} />

                  </button>

                )}



                {/* Picture in Picture Button for Mobile / Multitasking */}

                <button

                  onClick={handleTogglePiP}

                  className="text-slate-300 hover:text-white ml-2 pl-2 border-l border-slate-700 cursor-pointer flex items-center gap-1"

                  title={isFloatingPiP ? "Dock back to main stage" : "Picture-in-Picture (Float video while using chat/mobile)"}

                >

                  <PictureInPicture2 size={15} className={isFloatingPiP ? "text-amber-400" : "text-emerald-400"} />

                  <span className="text-[11px] font-semibold hidden sm:inline">{isFloatingPiP ? "Dock" : "PiP"}</span>

                </button>

              </div>



              {/* Timed CTA Offer Overlay */}

              {activeOffer && (

                <div className="absolute bottom-6 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md bg-white text-slate-900 p-5 rounded-2xl shadow-2xl border border-amber-400 z-30 animate-in slide-in-from-bottom-4 duration-300">

                  <div className="flex items-start justify-between gap-3">

                    <div>

                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-amber-500 text-white tracking-wider">

                        EXCLUSIVE LIVE OFFER

                      </span>

                      <h3 className="font-extrabold text-sm sm:text-base text-slate-900 mt-1.5 leading-snug">

                        {activeOffer.title}

                      </h3>

                      {activeOffer.description && (

                        <p className="text-xs text-slate-600 mt-1 line-clamp-2">{activeOffer.description}</p>

                      )}

                      {activeOffer.price && (

                        <p className="text-base font-black text-emerald-600 mt-2">{activeOffer.price}</p>

                      )}

                    </div>

                  </div>



                  <a

                    href={activeOffer.button_url}

                    target="_blank"

                    rel="noreferrer"

                    className="mt-3.5 w-full block py-3 text-center rounded-xl bg-primary hover:bg-primary/90 text-white font-extrabold text-xs shadow-md shadow-primary/20 tracking-wide"

                  >

                    {activeOffer.button_text || "Claim Offer Now"}

                  </a>

                </div>

              )}



              {/* Timed Poll Overlay */}

              {activePoll && !activeOffer && (

                <div className="absolute bottom-6 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md bg-slate-900/95 text-white p-5 rounded-2xl shadow-2xl border border-violet-500/50 z-30 animate-in slide-in-from-bottom-4 duration-300">

                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-violet-600 text-white uppercase tracking-wider">

                    LIVE POLL

                  </span>

                  <h4 className="font-bold text-sm mt-2">{activePoll.question}</h4>

                  <div className="space-y-1.5 mt-3">

                    {activePoll.options.map((opt, idx) => (

                      <button

                        key={idx}

                        onClick={() => setVotedOption(opt)}

                        className={`w-full text-left p-2.5 rounded-xl text-xs font-semibold border transition-all flex items-center justify-between ${

                          votedOption === opt

                            ? "bg-violet-600/30 border-violet-500 text-violet-300"

                            : "bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-200"

                        }`}

                      >

                        <span>{opt}</span>

                        {votedOption === opt && <Check size={14} className="text-violet-400" />}

                      </button>

                    ))}

                  </div>

                </div>

              )}



              {/* Timed Handout Overlay */}

              {activeHandout && !activeOffer && !activePoll && (

                <div className="absolute bottom-6 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md bg-slate-900/95 text-white p-4 rounded-2xl shadow-2xl border border-blue-500/50 z-30 flex items-center justify-between gap-3 animate-in slide-in-from-bottom-4 duration-300">

                  <div className="min-w-0">

                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-600 text-white uppercase tracking-wider">

                      RESOURCE / HANDOUT

                    </span>

                    <p className="font-bold text-xs mt-1 truncate">{activeHandout.title}</p>

                  </div>

                  <a

                    href={activeHandout.file_url}

                    target="_blank"

                    rel="noreferrer"

                    className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5 shrink-0 shadow-md"

                  >

                    <Download size={13} />

                    <span>Download</span>

                  </a>

                </div>

              )}

            </div>

        </div>



        {/* ── Live Chat Sidebar (Right) ─────────────────────────────────── */}

        <div className="w-full lg:w-80 xl:w-96 bg-slate-900 border-t lg:border-t-0 lg:border-l border-slate-800 flex flex-col h-60 sm:h-72 lg:h-auto shrink-0">

          {/* Chat Tabs */}

          <div className="flex border-b border-slate-800 text-xs font-bold">

            <button

              onClick={() => setActiveTab("chat")}

              className={`flex-1 py-3 text-center border-b-2 transition-all ${

                activeTab === "chat" ? "border-primary text-primary" : "border-transparent text-slate-400"

              }`}

            >

              Live Chat

            </button>

            <button

              onClick={() => setActiveTab("question")}

              className={`flex-1 py-3 text-center border-b-2 transition-all ${

                activeTab === "question" ? "border-primary text-primary" : "border-transparent text-slate-400"

              }`}

            >

              Ask a question

            </button>

          </div>



          {/* Chat Tab Body */}

          {activeTab === "chat" ? (

            <>

              {/* Chat Messages Stream */}

              <div className="flex-1 overflow-y-auto p-3 space-y-2 text-xs">

                {chatMessages.length === 0 ? (

                  <div className="text-center py-12 text-slate-500">

                    <MessageSquare size={24} className="mx-auto mb-1.5 opacity-30" />

                    <p>Welcome to the live masterclass!</p>

                    <p className="text-[11px] mt-0.5">Introduce yourself in the chat box below.</p>

                  </div>

                ) : (

                  chatMessages.map((m, i) => (

                    <div key={i} className="space-y-0.5 animate-in fade-in duration-150">

                      <span className="font-bold text-emerald-400 mr-1.5">{m.sender_name}:</span>

                      <span className="text-slate-200">{m.message}</span>

                    </div>

                  ))

                )}

                <div ref={chatBottomRef} />

              </div>



              {/* Chat Input */}

              <div className="p-3 border-t border-slate-800 bg-slate-950/60 space-y-2">

                {!hasEnteredName ? (

                  <div className="flex gap-2">

                    <Input

                      value={userName}

                      onChange={(e) => setUserName(e.target.value)}

                      placeholder="Enter your name to chat..."

                      className="h-9 text-xs bg-slate-900 border-slate-800 text-white"

                    />

                    <Button

                      size="sm"

                      onClick={() => {

                        if (userName.trim()) setHasEnteredName(true);

                      }}

                      className="h-9 px-3 bg-primary text-white text-xs font-semibold shrink-0"

                    >

                      Join Chat

                    </Button>

                  </div>

                ) : (

                  <div className="flex gap-2">

                    <Input

                      value={userMsg}

                      onChange={(e) => setUserMsg(e.target.value)}

                      onKeyDown={(e) => {

                        if (e.key === "Enter") handleSendChat();

                      }}

                      placeholder={`Chat as ${userName}...`}

                      className="h-9 text-xs bg-slate-900 border-slate-800 text-white"

                    />

                    <Button

                      size="sm"

                      onClick={handleSendChat}

                      className="h-9 w-9 p-0 rounded-lg bg-primary text-white shrink-0"

                    >

                      <Send size={13} />

                    </Button>

                  </div>

                )}

              </div>

            </>

          ) : (

            /* Ask Question Tab Body */

            <div className="flex-1 flex flex-col justify-between p-4 text-xs space-y-3">

              <div className="space-y-2">

                <p className="font-bold text-slate-200">Have a question for the instructor?</p>

                <p className="text-[11px] text-slate-400">

                  Questions are sent privately to the event host and answered during the live Q&A segment.

                </p>



                {questionSubmitted && (

                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs">

                    Your question has been submitted to the speaker!

                  </div>

                )}

              </div>



              <div className="space-y-2">

                <textarea

                  value={userQuestion}

                  onChange={(e) => setUserQuestion(e.target.value)}

                  placeholder="Type your question here..."

                  rows={4}

                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-hidden focus:border-primary resize-none"

                />

                <Button

                  onClick={handleSendQuestion}

                  disabled={!userQuestion.trim()}

                  className="w-full h-9 bg-primary hover:bg-primary/90 text-white text-xs font-semibold"

                >

                  Submit Question

                </Button>

              </div>

            </div>

          )}

        </div>

      </div>

    </div>

  );

}