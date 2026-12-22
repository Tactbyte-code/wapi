/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";



import React, { useState, useEffect, useMemo } from "react";

import { useSearchParams } from "next/navigation";

import WebinarChat from "./WebinarChat";

import ClassroomAiBot from "./ClassroomAiBot";

import CourseCommunityTab from "./CourseCommunityTab";

import PwaInstallPrompt from "./PwaInstallPrompt";
import CourseWelcomePage from "./CourseWelcomePage";

import Link from "next/link";

import { 

  Play, 

  CheckCircle2, 

  Circle, 

  Lock, 

  Unlock, 

  ChevronDown, 

  ChevronRight, 

  Award, 

  MessageCircle, 

  Clock, 

  BookOpen, 

  Share2, 

  LogOut, 

  User, 

  FileText, 

  ArrowRight, 

  ArrowLeft,

  GraduationCap,

  Sparkles,

  Bot,

  Users,

  MessageSquare,

  Phone,

  KeyRound,

  HelpCircle,

  RefreshCw,

  AlertCircle,

  Download,

  Copy,

  Check,

  Radio,

  Video,

  Calendar,

  ChevronLeft,

  PictureInPicture2,

  Maximize2,
  Expand,

  X,

  Settings,

  Sliders,

  Menu
,
  Volume2,
  Pause,
  VolumeX,
  RotateCcw,
  RotateCw,
  QrCode,
  Smartphone,
  ShieldCheck,
  CreditCard
} from "lucide-react";

import { Button } from "@/src/elements/ui/button";

import { Badge } from "@/src/elements/ui/badge";

import { Progress } from "@/src/elements/ui/progress";

import { Input } from "@/src/elements/ui/input";

import { Label } from "@/src/elements/ui/label";

import {

  Dialog,

  DialogContent,

  DialogHeader,

  DialogTitle,

  DialogDescription,

  DialogFooter,

} from "@/src/elements/ui/dialog";

import {

  Sheet,

  SheetContent,

  SheetHeader,

  SheetTitle,

} from "@/src/elements/ui/sheet";

import { toast } from "sonner";



interface ClassroomPlayerProps {

  courseSlug: string;

}



export default function ClassroomPlayer({ courseSlug }: ClassroomPlayerProps) {

  const [courseData, setCourseData] = useState<any>(null);

  const basePrice = Number(courseData?.price || 0);
  const discountPrice = Number(courseData?.discount_price || 0);
  const hasDiscount = discountPrice > 0 && basePrice > 0 && discountPrice < basePrice;
  const effectivePrice = (discountPrice > 0) ? discountPrice : basePrice;
  const originalPrice = hasDiscount ? basePrice : null;
  const discountPercent = (hasDiscount && basePrice > 0) ? Math.round(((basePrice - discountPrice) / basePrice) * 100) : 0;

  const [sections, setSections] = useState<any[]>([]);

  const [isLoading, setIsLoading] = useState(true);

  const [currentLesson, setCurrentLesson] = useState<any>(null);

  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>([]);



  // Quiz state

  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});

  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const [quizResult, setQuizResult] = useState<any>(null);

  const [isSubmittingQuiz, setIsSubmittingQuiz] = useState(false);



  // Certificate state

  const [isCertModalOpen, setIsCertModalOpen] = useState(false);

  const [certData, setCertData] = useState<any>(null);

  const [loadingCert, setLoadingCert] = useState(false);



  // Affiliate state

  const [isAffiliateModalOpen, setIsAffiliateModalOpen] = useState(false);

  const [affiliateStats, setAffiliateStats] = useState<any>(null);

  const [loadingAffiliate, setLoadingAffiliate] = useState(false);

  const [affiliateUpi, setAffiliateUpi] = useState("");

  const [copiedLink, setCopiedLink] = useState(false);

  const [activePlayerTab, setActivePlayerTab] = useState<"notes" | "ai-doubt" | "community" | "support">("notes");
  const [isAiDoubtFullScreen, setIsAiDoubtFullScreen] = useState(false);

  const [isMiniPiP, setIsMiniPiP] = useState(false);

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Live Webinars state

  const searchParams = useSearchParams();

  const [webinars, setWebinars] = useState<any[]>([]);

  const [selectedWebinar, setSelectedWebinar] = useState<any | null>(null);

  const [sidebarTab, setSidebarTab] = useState<"curriculum" | "webinars">("curriculum");





  // Student auth state

  const [studentToken, setStudentToken] = useState<string | null>(null);

  const [studentProfile, setStudentProfile] = useState<any>(null);

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const [authStep, setAuthStep] = useState<"phone" | "otp">("phone");

  const [authPhone, setAuthPhone] = useState("");

  const [authName, setAuthName] = useState("");

  const [authOtp, setAuthOtp] = useState("");

  const [isSendingOtp, setIsSendingOtp] = useState(false);

  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);

  // Course Welcome Page & Checkout Gateway state
  const [viewMode, setViewMode] = useState<"welcome" | "player">("welcome");
  const [checkoutPaymentMethod, setCheckoutPaymentMethod] = useState<"upi" | "gateway">("upi");
  const [isEnrollingFree, setIsEnrollingFree] = useState(false);
  const [isInitiatingGateway, setIsInitiatingGateway] = useState(false);

  // Checkout & UPI Enrollment state
  const [isEnrolled, setIsEnrolled] = useState<boolean>(true);
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [checkoutName, setCheckoutName] = useState("");
  const [checkoutPhone, setCheckoutPhone] = useState("");
  const [checkoutEmail, setCheckoutEmail] = useState("");
  const [checkoutUtr, setCheckoutUtr] = useState("");
  const [isSubmittingCheckout, setIsSubmittingCheckout] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const refCode = searchParams ? (searchParams.get("ref") || "") : "";



  // Fetch course details

  const fetchCourse = async () => {

    setIsLoading(true);

    try {

      const token = localStorage.getItem(`student_token_${courseSlug}`) || localStorage.getItem("student_token");

      const res = await fetch(`/api/learn/course/${courseSlug}`, {

        headers: {

          ...(token ? { Authorization: `Bearer ${token}` } : {})

        }

      });

      const data = await res.json();

      if (data.success && data.data) {

        const rawCourse = data.data.course || data.data;

        const courseObj = {

          ...rawCourse,

          _id: rawCourse._id || rawCourse.id,

          id: rawCourse.id || rawCourse._id,

        };

        const sectionsList = data.data.sections || rawCourse.sections || [];

        setCourseData(courseObj);

        setSections(sectionsList);
        if (courseObj.pricing_type !== "free" && !token) {
          setIsEnrolled(false);
          setViewMode("welcome");
        } else if (token) {
          if (searchParams && searchParams.get("view") === "player") {
            setViewMode("player");
          } else {
            setViewMode("welcome");
          }
        } else {
          setViewMode("welcome");
        }



        // Fetch live webinars for this course

        try {

          const webRes = await fetch(`/api/learn/course/${courseSlug}/webinars`);

          const webData = await webRes.json();

          if (webData.success && Array.isArray(webData.data)) {

            setWebinars(webData.data);

            const webinarParam = searchParams.get("webinar");

            if (webinarParam) {

              const found = webData.data.find((w: any) => w._id === webinarParam);

              if (found) {

                setSelectedWebinar(found);

                setSidebarTab("webinars");

              }

            }

          }

        } catch (we) {

          console.error("Failed to load webinars:", we);

        }

        

        // Pick initial lesson

        const flatLessons: any[] = [];

        sectionsList.forEach((s: any) => {

          if (s.lessons) flatLessons.push(...s.lessons);

        });



        if (flatLessons.length > 0 && !currentLesson) {

          const firstPreview = flatLessons.find((l: any) => l.is_free_preview) || flatLessons[0];

          setCurrentLesson(firstPreview);

        }

      } else {

        toast.error(data.message || "Course not found");

      }

    } catch (e: any) {

      console.error(e);

      toast.error("Failed to load course");

    } finally {

      setIsLoading(false);

    }

  };



  // Check student auth on mount

  useEffect(() => {

    const token = localStorage.getItem(`student_token_${courseSlug}`) || localStorage.getItem("student_token");

    const profileStr = localStorage.getItem("student_profile");

    if (token) {

      setStudentToken(token);

      if (profileStr) {

        try {

          setStudentProfile(JSON.parse(profileStr));

        } catch (e) {

          // ignore

        }

      }

      fetchPlayerState(token);

    }

    fetchCourse();

  }, [courseSlug]);



  // Fetch student player state & progress


  // Handle UPI Course Enrollment & Auto-Unlock
  const handleEnrollUpi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutName.trim()) {
      toast.error("Please enter your name");
      return;
    }
    const cleanP = checkoutPhone.replace(/[\s+-]/g, "");
    if (cleanP.length < 10) {
      toast.error("Please enter a valid 10-digit WhatsApp number");
      return;
    }
    if (!checkoutUtr.trim() && courseData?.pricing_type !== "free") {
      toast.error("Please enter the 12-digit UPI Transaction ID / UTR Number");
      return;
    }

    setIsSubmittingCheckout(true);
    try {
      const res = await fetch(`/api/learn/course/${courseSlug}/enroll-upi`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: checkoutName.trim(),
          phone_number: cleanP,
          email: checkoutEmail.trim(),
          utr_number: checkoutUtr.trim(),
          referral_code: refCode
        })
      });

      const data = await res.json();
      if (res.ok && data.success && data.token) {
        localStorage.setItem(`student_token_${courseSlug}`, data.token);
        localStorage.setItem("student_token", data.token);
        if (data.student) {
          localStorage.setItem("student_profile", JSON.stringify(data.student));
          setStudentProfile(data.student);
        }
        setStudentToken(data.token);
        setIsEnrolled(true);
        setViewMode("welcome");
        setIsCheckoutModalOpen(false);
        toast.success("🎉 Enrollment Successful! Your course is now unlocked.");
        fetchPlayerState(data.token);
      } else {
        toast.error(data.message || "Failed to complete enrollment");
      }
    } catch (err: any) {
      toast.error(err.message || "Network error during enrollment");
    } finally {
      setIsSubmittingCheckout(false);
    }
  };


  // Handle Free Course instant enrollment
  const handleEnrollFree = async () => {
    if (!studentToken) {
      setIsAuthModalOpen(true);
      toast.info("Please login with your WhatsApp number to activate free course access.");
      return;
    }
    setIsEnrollingFree(true);
    try {
      const res = await fetch(`/api/learn/course/${courseSlug}/enroll-upi`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: studentProfile?.name || "Student",
          phone_number: studentProfile?.phone_number || "",
          email: studentProfile?.email || "",
          utr_number: "FREE_ENROLL",
          referral_code: refCode
        })
      });
      const data = await res.json();
      if (res.ok && data.success && data.token) {
        localStorage.setItem(`student_token_${courseSlug}`, data.token);
        localStorage.setItem("student_token", data.token);
        if (data.student) {
          localStorage.setItem("student_profile", JSON.stringify(data.student));
          setStudentProfile(data.student);
        }
        setStudentToken(data.token);
        setIsEnrolled(true);
        setViewMode("welcome");
        setIsCheckoutModalOpen(false);
        toast.success("🎉 Enrollment Successful! Click Get Started to enter classroom.");
        fetchPlayerState(data.token);
      } else {
        toast.error(data.message || "Failed to complete free enrollment");
      }
    } catch (err: any) {
      toast.error(err.message || "Network error during enrollment");
    } finally {
      setIsEnrollingFree(false);
    }
  };

  // Handle Online Cards / Netbanking / Razorpay Gateway checkout
  const handlePayWithGateway = async () => {
    if (!checkoutName.trim()) {
      toast.error("Please enter your name");
      return;
    }
    const cleanP = checkoutPhone.replace(/[\s+-]/g, "");
    if (cleanP.length < 10) {
      toast.error("Please enter a valid 10-digit WhatsApp number");
      return;
    }

    setIsInitiatingGateway(true);
    try {
      const res = await fetch(`/api/learn/course/${courseSlug}/create-gateway-order`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: checkoutName.trim(),
          phone_number: cleanP,
          email: checkoutEmail.trim()
        })
      });
      const data = await res.json();
      if (res.ok && data.success && data.order_id && data.key_id) {
        const loadScript = () => {
          return new Promise((resolve) => {
            if ((window as any).Razorpay) return resolve(true);
            const script = document.createElement("script");
            script.src = "https://checkout.razorpay.com/v1/checkout.js";
            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);
            document.body.appendChild(script);
          });
        };

        const loaded = await loadScript();
        if (!loaded) {
          toast.error("Failed to load payment gateway. Please use Instant UPI QR.");
          setCheckoutPaymentMethod("upi");
          return;
        }

        const options = {
          key: data.key_id,
          amount: data.amount,
          currency: data.currency || "INR",
          name: "Auto Ads Solution",
          description: data.description || "Course Enrollment",
          order_id: data.order_id,
          prefill: {
            name: checkoutName.trim(),
            contact: cleanP,
            email: checkoutEmail.trim()
          },
          theme: { color: "#10b981" },
          handler: async (response: any) => {
            try {
              const verifyRes = await fetch(`/api/learn/course/${courseSlug}/verify-gateway-payment`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                  name: checkoutName.trim(),
                  phone_number: cleanP,
                  email: checkoutEmail.trim(),
                  referral_code: refCode
                })
              });
              const verifyData = await verifyRes.json();
              if (verifyRes.ok && verifyData.success && verifyData.token) {
                localStorage.setItem(`student_token_${courseSlug}`, verifyData.token);
                localStorage.setItem("student_token", verifyData.token);
                if (verifyData.student) {
                  localStorage.setItem("student_profile", JSON.stringify(verifyData.student));
                  setStudentProfile(verifyData.student);
                }
                setStudentToken(verifyData.token);
                setIsEnrolled(true);
                setViewMode("welcome");
                setIsCheckoutModalOpen(false);
                toast.success("🎉 Payment verified! Click Get Started to enter classroom.");
                fetchPlayerState(verifyData.token);
              } else {
                toast.error(verifyData.message || "Payment verification failed");
              }
            } catch (vErr: any) {
              toast.error("Error verifying payment");
            }
          }
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.open();
      } else {
        toast.info(data.message || "Online gateway is pending activation by instructor. Please use Instant UPI QR.");
        setCheckoutPaymentMethod("upi");
      }
    } catch (e: any) {
      toast.info("Please use Instant UPI QR to complete enrollment.");
      setCheckoutPaymentMethod("upi");
    } finally {
      setIsInitiatingGateway(false);
    }
  };

  const fetchPlayerState = async (token: string) => {

    try {

      const res = await fetch(`/api/learn/course/${courseSlug}/player`, {

        headers: { Authorization: `Bearer ${token}` }

      });

      const data = await res.json();

      if (res.status === 403 || !data.success) {
        setIsEnrolled(false);
        setViewMode("welcome");
      } else if (data.success) {
        setIsEnrolled(true);
        if (searchParams && searchParams.get("view") === "player") {
          setViewMode("player");
        } else {
          setViewMode("welcome");
        }
        if (data.data.completed_lessons) {

          setCompletedLessonIds(data.data.completed_lessons);

        }

      }

    } catch (e) {

      console.error(e);

    }

  };



  // Flattened lessons list

  const allLessons = useMemo(() => {

    const list: any[] = [];

    sections.forEach(s => {

      (s.lessons || []).forEach((l: any) => list.push({ ...l, sectionTitle: s.title }));

    });

    return list;

  }, [sections]);



  // Calculate progress

  const progressPercent = useMemo(() => {

    if (allLessons.length === 0) return 0;

    return Math.round((completedLessonIds.length / allLessons.length) * 100);

  }, [completedLessonIds, allLessons]);



  // Lesson Navigation helpers

  const currentIdx = useMemo(() => {

    if (!currentLesson) return -1;

    const lId = currentLesson._id || currentLesson.id;

    return allLessons.findIndex((l: any) => (l._id || l.id) === lId);

  }, [allLessons, currentLesson]);



  const hasNextLesson = currentIdx !== -1 && currentIdx < allLessons.length - 1;

  const hasPrevLesson = currentIdx > 0;



  const handleNextLesson = () => {

    if (hasNextLesson) {

      setSelectedWebinar(null);

      setCurrentLesson(allLessons[currentIdx + 1]);

    }

  };



  const handlePrevLesson = () => {

    if (hasPrevLesson) {

      setSelectedWebinar(null);

      setCurrentLesson(allLessons[currentIdx - 1]);

    }

  };



  // Auto-PiP on app switch / minimize / home button (Page Visibility API)

  useEffect(() => {

    const handleVisibilityChange = () => {

      if (document.visibilityState === "hidden") {

        setIsMiniPiP(true);

      }

    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);

  }, []);



  // Picture in Picture handler (OS-level PiP + in-app floating player)

  const handleTogglePiP = async () => {

    try {

      // 1. Direct HTML5 video PiP

      const videoEl = document.querySelector("#classroom-video-stage video") as HTMLVideoElement | null;

      if (videoEl && document.pictureInPictureEnabled) {

        if (document.pictureInPictureElement) {

          await document.exitPictureInPicture();

          setIsMiniPiP(false);

        } else {

          await videoEl.requestPictureInPicture();

          return;

        }

      }



      // 2. In-app floating PiP fallback

      setIsMiniPiP((prev) => !prev);

    } catch (err) {

      console.warn("PiP toggle error:", err);

      setIsMiniPiP((prev) => !prev);

    }

  };



  // Handle Mark Complete

  

  // Reset quiz answers when switching lessons

  useEffect(() => {

    setQuizAnswers({});

    setQuizSubmitted(false);

    setQuizResult(null);

  }, [currentLesson?._id, currentLesson?.id]);



  // Submit Quiz

  const handleSubmitQuiz = async () => {

    if (!currentLesson) return;

    const lId = currentLesson._id || currentLesson.id;

    setIsSubmittingQuiz(true);

    try {

      const res = await fetch(`/api/learn/lessons/${lId}/submit-quiz`, {

        method: "POST",

        headers: {

          "Content-Type": "application/json",

          ...(studentToken ? { Authorization: `Bearer ${studentToken}` } : {})

        },

        body: JSON.stringify({ answers: quizAnswers })

      });

      const data = await res.json();

      setIsSubmittingQuiz(false);

      if (data.success) {

        setQuizSubmitted(true);

        setQuizResult(data);

        if (data.passed) {

          toast.success(`≡ƒÄë Congratulations! You passed with ${data.percentage}%!`);

          if (!completedLessonIds.includes(lId)) {

            setCompletedLessonIds(prev => [...prev, lId]);

          }

        } else {

          toast.error(`You scored ${data.percentage}%. Passing score is ${data.passing_percentage}%. Try again!`);

        }

      } else {

        toast.error(data.message || "Failed to submit quiz");

      }

    } catch (err: any) {

      setIsSubmittingQuiz(false);

      toast.error(err.message || "Error submitting quiz");

    }

  };



  // Redraw certificate when modal opens or certData updates

  useEffect(() => {

    if (isCertModalOpen && certData) {

      const t1 = setTimeout(() => drawCertificateOnCanvas(certData), 100);

      const t2 = setTimeout(() => drawCertificateOnCanvas(certData), 350);

      return () => { clearTimeout(t1); clearTimeout(t2); };

    }

  }, [isCertModalOpen, certData]);



  // Open Certificate Modal & Load details

  const handleOpenCertificate = async () => {

    setIsCertModalOpen(true);

    setLoadingCert(true);

    try {

      const token = studentToken || localStorage.getItem(`student_token_${courseSlug}`) || localStorage.getItem("student_token");

      const res = await fetch(`/api/learn/course/${courseSlug}/certificate`, {

        headers: {

          ...(token ? { Authorization: `Bearer ${token}` } : {})

        }

      });

      const data = await res.json();

      if (data.success && data.certificate) {

        setCertData(data.certificate);

        // Draw certificate to canvas after modal opens

        setTimeout(() => drawCertificateOnCanvas(data.certificate), 200);

      } else {

        toast.error(data.message || "Could not retrieve certificate");

      }

    } catch (err: any) {

      toast.error(err.message || "Error loading certificate");

    } finally {

      setLoadingCert(false);

    }

  };



  // Draw High-Res Canvas Certificate with 4 Templates
  const drawCertificateOnCanvas = (cert: any, targetCanvas?: HTMLCanvasElement) => {
    const canvas = targetCanvas || (document.getElementById("certificateCanvas") as HTMLCanvasElement);
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const tType = cert.template_type || "navy_gold";
    const studentName = cert.student_name || "Valued Learner";
    const courseTitle = cert.course_title || courseData?.title || "Online Mastery Course";
    const academyName = (cert.academy_name || "AutoAds Solution Academy").toUpperCase();
    const signatoryName = cert.issuer_name || "Authorized Instructor";
    const signatoryTitle = cert.issuer_title || "Certified Instructor";
    const certId = cert.certificate_id || `CERT-${Date.now().toString().slice(-8)}`;
    const dateStr = new Date(cert.issued_at || Date.now()).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });

    const drawSignature = (xRight: number, yBase: number, textColor: string, lineCol: string) => {
      if (cert.signature_url) {
        const sigImg = new Image();
        sigImg.crossOrigin = "anonymous";
        sigImg.onload = () => {
          ctx.drawImage(sigImg, xRight - 150, yBase - 60, 150, 50);
        };
        sigImg.src = cert.signature_url;
      } else {
        ctx.textAlign = "right";
        ctx.fillStyle = textColor;
        ctx.font = "italic bold 22px 'Brush Script MT', 'Dancing Script', 'Georgia', cursive, serif";
        ctx.fillText(signatoryName, xRight, yBase - 15);
      }
      ctx.strokeStyle = lineCol;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(xRight - 180, yBase);
      ctx.lineTo(xRight, yBase);
      ctx.stroke();

      ctx.textAlign = "right";
      ctx.fillStyle = textColor;
      ctx.font = "bold 14px sans-serif";
      ctx.fillText(signatoryName, xRight, yBase + 18);
      ctx.fillStyle = textColor === "#FFFFFF" || textColor === "#E2E8F0" ? "#94A3B8" : "#64748B";
      ctx.font = "12px sans-serif";
      ctx.fillText(signatoryTitle, xRight, yBase + 34);
    };

    const drawCorners = (padding: number, size: number, color: string) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(padding, padding + size);
      ctx.lineTo(padding, padding);
      ctx.lineTo(padding + size, padding);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(canvas.width - padding - size, padding);
      ctx.lineTo(canvas.width - padding, padding);
      ctx.lineTo(canvas.width - padding, padding + size);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(padding, canvas.height - padding - size);
      ctx.lineTo(padding, canvas.height - padding);
      ctx.lineTo(padding + size, canvas.height - padding);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(canvas.width - padding - size, canvas.height - padding);
      ctx.lineTo(canvas.width - padding, canvas.height - padding);
      ctx.lineTo(canvas.width - padding, canvas.height - padding - size);
      ctx.stroke();
    };

    const renderNavyGold = () => {
      const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      gradient.addColorStop(0, "#080e1a");
      gradient.addColorStop(0.5, "#0f172a");
      gradient.addColorStop(1, "#080e1a");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = "#D4AF37";
      ctx.lineWidth = 12;
      ctx.strokeRect(28, 28, canvas.width - 56, canvas.height - 56);

      ctx.strokeStyle = "#996515";
      ctx.lineWidth = 2;
      ctx.strokeRect(44, 44, canvas.width - 88, canvas.height - 88);

      drawCorners(52, 35, "#D4AF37");

      ctx.textAlign = "center";
      ctx.fillStyle = "#E2E8F0";
      ctx.font = "bold 18px sans-serif";
      ctx.fillText(academyName, canvas.width / 2, 105);

      ctx.fillStyle = "#D4AF37";
      ctx.font = "bold 42px serif";
      ctx.fillText("CERTIFICATE OF COMPLETION", canvas.width / 2, 168);

      ctx.fillStyle = "#94A3B8";
      ctx.font = "16px sans-serif";
      ctx.fillText("THIS IS PROUDLY PRESENTED TO", canvas.width / 2, 225);

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "bold 48px serif";
      ctx.fillText(studentName, canvas.width / 2, 300);

      ctx.strokeStyle = "#D4AF37";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(canvas.width / 2 - 220, 322);
      ctx.lineTo(canvas.width / 2 + 220, 322);
      ctx.stroke();

      ctx.fillStyle = "#94A3B8";
      ctx.font = "16px sans-serif";
      ctx.fillText("for successfully completing and mastering the curriculum of", canvas.width / 2, 372);

      ctx.fillStyle = "#38BDF8";
      ctx.font = "bold 30px sans-serif";
      ctx.fillText(courseTitle, canvas.width / 2, 420);

      ctx.textAlign = "left";
      ctx.fillStyle = "#94A3B8";
      ctx.font = "14px sans-serif";
      ctx.fillText(`Issued: ${dateStr}`, 85, 545);
      ctx.fillText(`Certificate ID: ${certId}`, 85, 572);

      ctx.textAlign = "center";
      ctx.fillStyle = "#D4AF37";
      ctx.font = "bold 32px sans-serif";
      ctx.fillText("★ ★ ★", canvas.width / 2, 560);
      ctx.font = "11px sans-serif";
      ctx.fillStyle = "#E2E8F0";
      ctx.fillText("VERIFIED CREDENTIAL", canvas.width / 2, 582);

      drawSignature(canvas.width - 85, 545, "#E2E8F0", "#D4AF37");
    };

    const renderIvoryBronze = () => {
      const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      gradient.addColorStop(0, "#FAF7F2");
      gradient.addColorStop(0.5, "#F5EFEB");
      gradient.addColorStop(1, "#FAF7F2");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = "#8C6239";
      ctx.lineWidth = 10;
      ctx.strokeRect(28, 28, canvas.width - 56, canvas.height - 56);

      ctx.strokeStyle = "#78281F";
      ctx.lineWidth = 2;
      ctx.strokeRect(44, 44, canvas.width - 88, canvas.height - 88);

      drawCorners(52, 35, "#8C6239");

      ctx.textAlign = "center";
      ctx.fillStyle = "#8C6239";
      ctx.font = "bold 18px serif";
      ctx.fillText(academyName, canvas.width / 2, 105);

      ctx.fillStyle = "#78281F";
      ctx.font = "bold 42px serif";
      ctx.fillText("CERTIFICATE OF ACHIEVEMENT", canvas.width / 2, 168);

      ctx.fillStyle = "#6B7280";
      ctx.font = "italic 16px serif";
      ctx.fillText("This is officially awarded to", canvas.width / 2, 225);

      ctx.fillStyle = "#1F2937";
      ctx.font = "bold 48px serif";
      ctx.fillText(studentName, canvas.width / 2, 300);

      ctx.strokeStyle = "#8C6239";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(canvas.width / 2 - 220, 322);
      ctx.lineTo(canvas.width / 2 + 220, 322);
      ctx.stroke();

      ctx.fillStyle = "#6B7280";
      ctx.font = "16px serif";
      ctx.fillText("for successfully completing and fulfilling all requirements of", canvas.width / 2, 372);

      ctx.fillStyle = "#78281F";
      ctx.font = "bold 30px serif";
      ctx.fillText(courseTitle, canvas.width / 2, 420);

      ctx.textAlign = "left";
      ctx.fillStyle = "#4B5563";
      ctx.font = "14px serif";
      ctx.fillText(`Issued: ${dateStr}`, 85, 545);
      ctx.fillText(`Certificate ID: ${certId}`, 85, 572);

      ctx.textAlign = "center";
      ctx.fillStyle = "#8C6239";
      ctx.font = "bold 32px serif";
      ctx.fillText("★ ★ ★", canvas.width / 2, 560);
      ctx.font = "bold 11px serif";
      ctx.fillStyle = "#78281F";
      ctx.fillText("HONORARY MERIT", canvas.width / 2, 582);

      drawSignature(canvas.width - 85, 545, "#1F2937", "#8C6239");
    };

    const renderMinimalLight = () => {
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = "#E2E8F0";
      ctx.lineWidth = 4;
      ctx.strokeRect(28, 28, canvas.width - 56, canvas.height - 56);

      ctx.fillStyle = "#0284C7";
      ctx.fillRect(28, 28, 12, canvas.height - 56);

      ctx.textAlign = "center";
      ctx.fillStyle = "#64748B";
      ctx.font = "bold 16px sans-serif";
      ctx.fillText(academyName, canvas.width / 2, 105);

      ctx.fillStyle = "#0F172A";
      ctx.font = "bold 38px sans-serif";
      ctx.fillText("CERTIFICATE OF COMPLETION", canvas.width / 2, 168);

      ctx.fillStyle = "#64748B";
      ctx.font = "15px sans-serif";
      ctx.fillText("PROUDLY PRESENTED TO", canvas.width / 2, 225);

      ctx.fillStyle = "#0F172A";
      ctx.font = "bold 48px sans-serif";
      ctx.fillText(studentName, canvas.width / 2, 300);

      ctx.strokeStyle = "#0284C7";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(canvas.width / 2 - 200, 322);
      ctx.lineTo(canvas.width / 2 + 200, 322);
      ctx.stroke();

      ctx.fillStyle = "#64748B";
      ctx.font = "15px sans-serif";
      ctx.fillText("for successful completion of all required modules in", canvas.width / 2, 372);

      ctx.fillStyle = "#0284C7";
      ctx.font = "bold 28px sans-serif";
      ctx.fillText(courseTitle, canvas.width / 2, 420);

      ctx.textAlign = "left";
      ctx.fillStyle = "#64748B";
      ctx.font = "14px sans-serif";
      ctx.fillText(`Issued: ${dateStr}`, 85, 545);
      ctx.fillText(`Certificate ID: ${certId}`, 85, 572);

      ctx.textAlign = "center";
      ctx.fillStyle = "#0284C7";
      ctx.font = "bold 22px sans-serif";
      ctx.fillText("VERIFIED CREDENTIAL", canvas.width / 2, 560);
      ctx.font = "11px sans-serif";
      ctx.fillStyle = "#94A3B8";
      ctx.fillText("OFFICIAL ACADEMIC RECORD", canvas.width / 2, 580);

      drawSignature(canvas.width - 85, 545, "#0F172A", "#0284C7");
    };

    if (tType === "custom" && cert.custom_bg_url) {
      const bgImg = new Image();
      bgImg.crossOrigin = "anonymous";
      bgImg.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);

        // 1. Draw Student Name ONLY
        const nameY = cert.name_y ?? 320;
        const nameSize = cert.name_size ?? 46;
        const nameColor = cert.name_color || "#111827";
        ctx.textAlign = "center";
        ctx.fillStyle = nameColor;
        ctx.font = `bold ${nameSize}px serif`;
        ctx.fillText(studentName, canvas.width / 2, nameY);

        // 2. Draw Date ONLY
        const dateY = cert.date_y ?? 540;
        const dateSize = cert.date_size ?? 16;
        const dateColor = cert.date_color || "#374151";
        const dateAlign = (cert.date_align || "center") as CanvasTextAlign;
        const finalDateStr = cert.custom_date?.trim() || `Issued: ${dateStr}`;
        ctx.textAlign = dateAlign;
        ctx.fillStyle = dateColor;
        ctx.font = `${dateSize}px sans-serif`;
        const dateX = dateAlign === "left" ? 120 : dateAlign === "right" ? canvas.width - 120 : canvas.width / 2;
        ctx.fillText(finalDateStr, dateX, dateY);
      };
      bgImg.onerror = () => {
        renderNavyGold();
      };
      bgImg.src = cert.custom_bg_url;
      return;
    }

    if (tType === "ivory_bronze") {
      renderIvoryBronze();
    } else if (tType === "minimal_light") {
      renderMinimalLight();
    } else {
      renderNavyGold();
    }
  };

  // Download Canvas as PNG

  const handleDownloadCertificate = () => {

    const canvas = document.getElementById("certificateCanvas") as HTMLCanvasElement;

    if (canvas && certData) {

      drawCertificateOnCanvas(certData);

    }

    if (!canvas) {

      toast.error("Certificate preview is still preparing, please try again in a moment.");

      return;

    }

    try {

      const image = canvas.toDataURL("image/png");

      const a = document.createElement("a");

      a.href = image;

      a.download = `Certificate_${courseData?.title?.replace(/\s+/g, "_") || "Course"}_${certData?.certificate_id || "Certified"}.png`;

      document.body.appendChild(a);

      a.click();

      document.body.removeChild(a);

      toast.success("Certificate downloaded successfully! ≡ƒÄô");

    } catch (err: any) {

      console.error(err);

      toast.error("Download failed: " + err.message);

    }

  };



  // Open Affiliate Modal & Fetch Stats

  const handleOpenAffiliate = async () => {

    if (!studentToken) {

      toast.info("Please login with WhatsApp first to access Refer & Earn!");

      setAuthStep("phone");

      setIsAuthModalOpen(true);

      return;

    }

    setIsAffiliateModalOpen(true);

    setLoadingAffiliate(true);

    try {

      const res = await fetch(`/api/learn/course/${courseSlug}/affiliate/my-stats`, {

        headers: {

          ...(studentToken ? { Authorization: `Bearer ${studentToken}` } : {})

        }

      });

      const data = await res.json();

      if (data.success) {

        setAffiliateStats(data.is_affiliate ? data.data : null);

      }

    } catch (err) {

      console.error(err);

    } finally {

      setLoadingAffiliate(false);

    }

  };



  // Join as Affiliate

  const handleJoinAffiliate = async () => {

    try {

      const res = await fetch(`/api/learn/course/${courseSlug}/affiliate/join`, {

        method: "POST",

        headers: {

          "Content-Type": "application/json",

          ...(studentToken ? { Authorization: `Bearer ${studentToken}` } : {})

        },

        body: JSON.stringify({ payout_upi: affiliateUpi })

      });

      const data = await res.json();

      if (data.success && data.data) {

        setAffiliateStats(data.data);

        toast.success("You are now registered as an affiliate! ≡ƒÜÇ");

      } else {

        toast.error(data.message || "Failed to register as affiliate");

      }

    } catch (err: any) {

      toast.error(err.message || "Error registering as affiliate");

    }

  };



  const handleCopyLink = (link: string) => {

    navigator.clipboard.writeText(link);

    setCopiedLink(true);

    toast.success("Referral link copied to clipboard! ≡ƒôï");

    setTimeout(() => setCopiedLink(false), 2000);

  };



  const handleMarkComplete = async () => {

    if (!currentLesson) return;

    const lId = currentLesson._id || currentLesson.id;



    if (!studentToken) {

      setIsAuthModalOpen(true);

      return;

    }



    try {

      const res = await fetch(`/api/learn/lessons/${lId}/complete`, {

        method: "POST",

        headers: {

          "Content-Type": "application/json",

          Authorization: `Bearer ${studentToken}`

        },

        body: JSON.stringify({ courseId: courseData._id })

      });

      const data = await res.json();

      if (data.success) {

        if (!completedLessonIds.includes(lId)) {

          setCompletedLessonIds(prev => [...prev, lId]);

        }

        toast.success("Lesson marked as complete! ≡ƒÄë");



        // Move to next lesson

        const currIdx = allLessons.findIndex(l => (l._id || l.id) === lId);

        if (currIdx !== -1 && currIdx < allLessons.length - 1) {

          setCurrentLesson(allLessons[currIdx + 1]);

        }

      }

    } catch (e) {

      toast.error("Failed to mark lesson complete");

    }

  };



  // Send WhatsApp OTP

  const handleSendOtp = async (e: React.FormEvent) => {

    e.preventDefault();

    if (!authPhone.trim()) {

      toast.error("Please enter your phone number");

      return;

    }



    setIsSendingOtp(true);

    try {

      const res = await fetch("/api/learn/auth/send-otp", {

        method: "POST",

        headers: { "Content-Type": "application/json" },

        body: JSON.stringify({

          phone_number: authPhone,

          name: authName,

          course_id: courseData._id

        })

      });

      const data = await res.json();

      if (data.success) {

        toast.success("Verification OTP sent to your WhatsApp!");

        setAuthStep("otp");

      } else {

        toast.error(data.message || "Failed to send OTP");

      }

    } catch (e: any) {

      toast.error("Network error sending OTP");

    } finally {

      setIsSendingOtp(false);

    }

  };



  // Verify OTP

  const handleVerifyOtp = async (e: React.FormEvent) => {

    e.preventDefault();

    if (!authOtp.trim()) {

      toast.error("Please enter the 6-digit OTP");

      return;

    }



    setIsVerifyingOtp(true);

    try {

      const res = await fetch("/api/learn/auth/verify-otp", {

        method: "POST",

        headers: { "Content-Type": "application/json" },

        body: JSON.stringify({

          phone_number: authPhone,

          otp: authOtp,

          course_id: courseData._id

        })

      });

      const data = await res.json();

      if (data.success && data.token) {

        localStorage.setItem(`student_token_${courseSlug}`, data.token);

        localStorage.setItem("student_token", data.token);

        localStorage.setItem("student_profile", JSON.stringify(data.student));

        setStudentToken(data.token);

        setStudentProfile(data.student);

        setIsAuthModalOpen(false);

        if (data.is_enrolled) {
          setIsEnrolled(true);
          setViewMode("welcome");
          toast.success("Welcome! You are now enrolled & signed in.");
        } else {
          setIsEnrolled(false);
          setViewMode("welcome");
          setIsCheckoutModalOpen(true);
          toast.info("Phone verified! Please complete enrollment to unlock full course access.");
        }

        fetchPlayerState(data.token);

      } else {

        toast.error(data.message || "Invalid OTP code");

      }

    } catch (e: any) {

      toast.error("Verification failed");

    } finally {

      setIsVerifyingOtp(false);

    }

  };



  const handleStudentLogout = () => {

    localStorage.removeItem(`student_token_${courseSlug}`);

    localStorage.removeItem("student_token");

    localStorage.removeItem("student_profile");

    setStudentToken(null);

    setStudentProfile(null);

    setCompletedLessonIds([]);

    toast.info("Logged out successfully");

  };





// Custom Professional Video Player with Quality and Speed selection

const EnhancedVideoPlayer = ({

  src,

  poster,

  title,

  preferredQuality,

  onTogglePiP

}: {

  src: string;

  poster?: string;

  title: string;

  preferredQuality?: string;

  onTogglePiP: () => void;

}) => {

  const videoRef = React.useRef<HTMLVideoElement>(null);

  const containerRef = React.useRef<HTMLDivElement>(null);

  const [isPlaying, setIsPlaying] = React.useState(false);

  const [currentTime, setCurrentTime] = React.useState(0);

  const [duration, setDuration] = React.useState(0);

  const [volume, setVolume] = React.useState(1);

  const [isMuted, setIsMuted] = React.useState(false);

  const [selectedQuality, setSelectedQuality] = React.useState<string>(preferredQuality || "Auto");

  const [selectedSpeed, setSelectedSpeed] = React.useState<number>(1);

  const [isSettingsOpen, setIsSettingsOpen] = React.useState(false);

  const [showControls, setShowControls] = React.useState(true);
  const [fitMode, setFitMode] = React.useState<"contain" | "cover">("contain");

  const hideTimeoutRef = React.useRef<any>(null);



  const formatTime = (seconds: number) => {

    if (isNaN(seconds)) return "00:00";

    const mins = Math.floor(seconds / 60);

    const secs = Math.floor(seconds % 60);

    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;

  };



  const handlePlayPause = () => {

    if (!videoRef.current) return;

    if (videoRef.current.paused) {

      videoRef.current.play();

      setIsPlaying(true);

    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const [skipFeedback, setSkipFeedback] = React.useState<"backward" | "forward" | null>(null);
  const skipFeedbackTimer = React.useRef<any>(null);

  const handleSkipBackward = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (!videoRef.current) return;
    const cur = videoRef.current.currentTime || 0;
    const newTime = Math.max(0, cur - 10);
    videoRef.current.currentTime = newTime;
    setCurrentTime(newTime);
    setSkipFeedback("backward");
    if (skipFeedbackTimer.current) clearTimeout(skipFeedbackTimer.current);
    skipFeedbackTimer.current = setTimeout(() => setSkipFeedback(null), 700);
  };

  const handleSkipForward = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (!videoRef.current) return;
    const cur = videoRef.current.currentTime || 0;
    const maxDur = duration || (videoRef.current.duration || 0) || 999999;
    const newTime = Math.min(maxDur, cur + 10);
    videoRef.current.currentTime = newTime;
    setCurrentTime(newTime);
    setSkipFeedback("forward");
    if (skipFeedbackTimer.current) clearTimeout(skipFeedbackTimer.current);
    skipFeedbackTimer.current = setTimeout(() => setSkipFeedback(null), 700);
  };

  React.useEffect(() => {
    if (videoRef.current) {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  }, [src]);

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      const tag = activeEl?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || (activeEl as HTMLElement)?.isContentEditable) {
        return;
      }
      if (e.key === " " || e.key === "k" || e.key === "K") {
        e.preventDefault();
        handlePlayPause();
      } else if (e.key === "ArrowLeft" || e.key === "j" || e.key === "J") {
        e.preventDefault();
        handleSkipBackward();
      } else if (e.key === "ArrowRight" || e.key === "l" || e.key === "L") {
        e.preventDefault();
        handleSkipForward();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [duration]);



  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {

    const time = Number(e.target.value);

    if (videoRef.current) {

      videoRef.current.currentTime = time;

      setCurrentTime(time);

    }

  };



  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {

    const val = Number(e.target.value);

    setVolume(val);

    if (videoRef.current) {

      videoRef.current.volume = val;

      if (val === 0) {

        setIsMuted(true);

        videoRef.current.muted = true;

      } else {

        setIsMuted(false);

        videoRef.current.muted = false;

      }

    }

  };



  const toggleMute = () => {

    if (!videoRef.current) return;

    if (isMuted) {

      videoRef.current.muted = false;

      setIsMuted(false);

      videoRef.current.volume = volume || 0.5;

    } else {

      videoRef.current.muted = true;

      setIsMuted(true);

    }

  };



  const handleSpeedChange = (spd: number) => {

    setSelectedSpeed(spd);

    if (videoRef.current) {

      videoRef.current.playbackRate = spd;

    }

    setIsSettingsOpen(false);

  };



  const handleQualityChange = (q: string) => {

    setSelectedQuality(q);

    setIsSettingsOpen(false);

  };



  const toggleFullscreen = () => {

    if (!containerRef.current) return;

    if (!document.fullscreenElement) {

      containerRef.current.requestFullscreen().catch(() => {});

    } else {

      document.exitFullscreen().catch(() => {});

    }

  };



  const handleMouseMove = () => {

    setShowControls(true);

    if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);

    if (isPlaying) {

      hideTimeoutRef.current = setTimeout(() => {

        if (!isSettingsOpen) setShowControls(false);

      }, 1000);

    }

  };



  return (

    <div

      ref={containerRef}

      onMouseMove={handleMouseMove}

      onMouseLeave={() => isPlaying && !isSettingsOpen && setShowControls(false)}

      className="w-full aspect-video rounded-none sm:rounded-2xl overflow-hidden shadow-2xl border-y sm:border border-slate-200 bg-black relative group select-none"

    >

      <video

        ref={videoRef}

        src={src}

        poster={poster || undefined}

        playsInline

        onTimeUpdate={() => videoRef.current && setCurrentTime(videoRef.current.currentTime)}

        onLoadedMetadata={() => videoRef.current && setDuration(videoRef.current.duration)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        className={`w-full h-full transition-all duration-200 ${fitMode === "cover" ? "object-cover" : "object-contain"}`}
      />


      {/* Center Controls Overlay (Compact & Mobile-Friendly) */}
      {showControls && (
        <div
          className="absolute inset-0 flex items-center justify-center gap-6 sm:gap-12 pointer-events-none z-10"
        >
          {/* Rewind 10s Center Button (Compact) */}
          <button
            type="button"
            onClick={handleSkipBackward}
            className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/60 hover:bg-black/80 text-white flex flex-col items-center justify-center backdrop-blur-md border border-white/20 shadow-md hover:scale-105 active:scale-95 transition-all pointer-events-auto group/rewind cursor-pointer"
            title="Rewind 10 seconds (← / J)"
          >
            <RotateCcw className="w-4 h-4 text-white group-hover/rewind:-rotate-12 transition-transform" />
            <span className="text-[8px] sm:text-[9px] font-bold text-emerald-400 mt-0.5">-10s</span>
          </button>

          {/* Play / Pause Center Button (Compact) */}
          <button
            type="button"
            onClick={handlePlayPause}
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-all pointer-events-auto cursor-pointer"
            title={isPlaying ? "Pause (Space)" : "Play (Space)"}
          >
            {isPlaying ? (
              <Pause className="w-6 h-6 fill-white" />
            ) : (
              <Play className="w-6 h-6 fill-white ml-0.5" />
            )}
          </button>

          {/* Forward 10s Center Button (Compact) */}
          <button
            type="button"
            onClick={handleSkipForward}
            className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/60 hover:bg-black/80 text-white flex flex-col items-center justify-center backdrop-blur-md border border-white/20 shadow-md hover:scale-105 active:scale-95 transition-all pointer-events-auto group/forward cursor-pointer"
            title="Forward 10 seconds (→ / L)"
          >
            <RotateCw className="w-4 h-4 text-white group-hover/forward:rotate-12 transition-transform" />
            <span className="text-[8px] sm:text-[9px] font-bold text-emerald-400 mt-0.5">+10s</span>
          </button>
        </div>
      )}

      {/* Top Header Overlay */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`absolute top-0 inset-x-0 p-4 bg-gradient-to-b from-black/80 via-black/40 to-transparent flex items-center justify-between transition-opacity duration-300 z-30 pointer-events-auto ${
          showControls ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        <div className="flex items-center gap-2 truncate max-w-[70%]">
          <span className="text-xs font-bold text-white truncate drop-shadow-sm">{title}</span>
          <span className="text-[10px] uppercase font-bold bg-emerald-500 text-white px-2 py-0.5 rounded shadow">
            {selectedQuality}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onTogglePiP}
            className="bg-black/60 hover:bg-black/90 text-white px-2.5 py-1.5 rounded-xl backdrop-blur-md border border-white/20 shadow-lg text-xs flex items-center gap-1.5 transition-all"
            title="Picture-in-Picture"
          >
            <PictureInPicture2 className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-[11px] font-semibold hidden sm:inline">PiP</span>
          </button>
        </div>
      </div>



      {/* Settings Dropdown Popover */}

      {isSettingsOpen && (

        <div className="absolute bottom-16 right-4 z-40 bg-white/95 border border-slate-300 rounded-2xl p-4 shadow-2xl backdrop-blur-xl w-64 text-slate-900 text-xs space-y-3.5 animate-in fade-in zoom-in-95">

          <div className="flex items-center justify-between border-b border-slate-200 pb-2">

            <span className="font-bold flex items-center gap-1.5">

              <Settings className="w-3.5 h-3.5 text-emerald-400" /> Player Settings

            </span>

            <button

              onClick={() => setIsSettingsOpen(false)}

              className="text-slate-500 hover:text-slate-900"

            >

              <X className="w-4 h-4" />

            </button>

          </div>



          {/* Quality Selector */}

          <div className="space-y-1.5">

            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">

              Video Quality / Clarity

            </span>

            <div className="grid grid-cols-2 gap-1.5">

              {["Auto", "1080p", "720p", "480p", "360p"].map((q) => (

                <button

                  key={q}

                  type="button"

                  onClick={() => handleQualityChange(q)}

                  className={`py-1.5 px-2.5 rounded-lg text-center font-semibold transition-all ${

                    selectedQuality === q

                      ? "bg-emerald-500 text-white shadow-sm"

                      : "bg-slate-50 hover:bg-slate-100 text-slate-600"

                  }`}

                >

                  {q === "Auto" ? "Auto (Adaptive)" : q}

                </button>

              ))}

            </div>

          </div>



          {/* Playback Speed */}

          <div className="space-y-1.5 border-t border-slate-200 pt-2.5">

            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">

              Playback Speed

            </span>

            <div className="grid grid-cols-3 gap-1">

              {[0.5, 0.75, 1, 1.25, 1.5, 2].map((spd) => (

                <button

                  key={spd}

                  type="button"

                  onClick={() => handleSpeedChange(spd)}

                  className={`py-1 px-1.5 rounded-md text-center font-medium transition-all ${

                    selectedSpeed === spd

                      ? "bg-emerald-500 text-white font-bold"

                      : "bg-slate-50 hover:bg-slate-100 text-slate-600"

                  }`}

                >

                  {spd === 1 ? "1x (Normal)" : `${spd}x`}

                </button>

              ))}

            </div>

          </div>

        </div>

      )}



      {/* Bottom Controls Bar */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-black/95 via-black/60 to-transparent space-y-2 transition-opacity duration-300 z-30 ${
          showControls ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      >
        {/* Progress Scrubber */}
        <div className="relative w-full group/seek flex items-center">
          <input
            type="range"
            min={0}
            max={duration || 100}
            step={0.1}
            value={currentTime}
            onChange={handleSeek}
            className="w-full h-1.5 bg-white/20 rounded-lg appearance-none cursor-pointer accent-emerald-500 hover:h-2.5 transition-all"
          />
        </div>

        {/* Action Controls */}
        <div className="flex items-center justify-between gap-3 text-white">
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            {/* Rewind 10s */}
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleSkipBackward(e);
              }}
              className="text-white/85 hover:text-emerald-400 hover:bg-white/10 active:scale-90 transition-all p-1.5 rounded-lg flex items-center gap-1 cursor-pointer pointer-events-auto"
              title="Rewind 10 seconds (← / J)"
            >
              <RotateCcw className="w-4 h-4" />
              <span className="text-[10px] font-extrabold tracking-tight">10s</span>
            </button>



            {/* Play / Pause */}
            <button
              type="button"
              onClick={handlePlayPause}
              className="text-white hover:text-emerald-400 active:scale-90 transition-all cursor-pointer p-1.5 rounded-lg hover:bg-white/10 pointer-events-auto"
              title={isPlaying ? "Pause (Space / K)" : "Play (Space / K)"}
            >
              {isPlaying ? (
                <Pause className="w-5 h-5 fill-white" />
              ) : (
                <Play className="w-5 h-5 fill-white ml-0.5" />
              )}
            </button>

            {/* Forward 10s */}
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleSkipForward(e);
              }}
              className="text-white/85 hover:text-emerald-400 hover:bg-white/10 active:scale-90 transition-all p-1.5 rounded-lg flex items-center gap-1 cursor-pointer pointer-events-auto"
              title="Forward 10 seconds (→ / L)"
            >
              <span className="text-[10px] font-extrabold tracking-tight">10s</span>
              <RotateCw className="w-4 h-4" />
            </button>

            {/* Volume */}
            <div className="flex items-center gap-2 group/vol ml-1">
              <button
                type="button"
                onClick={toggleMute}
                className="text-white/80 hover:text-emerald-400 transition-colors p-1 rounded hover:bg-white/10"
                title={isMuted ? "Unmute" : "Mute"}
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-4 h-4 text-rose-400" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="w-16 h-1 bg-white/30 rounded-lg appearance-none cursor-pointer accent-emerald-500 hidden sm:inline-block"
              />
            </div>

            {/* Time */}
            <span className="text-[11px] font-mono text-slate-300 ml-1 font-medium select-none">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Settings Gear */}
            <button
              type="button"
              onClick={() => setIsSettingsOpen(!isSettingsOpen)}
              className={`text-white/80 hover:text-white hover:bg-white/10 transition-colors relative p-1.5 rounded-lg ${
                isSettingsOpen ? "bg-white/20 text-emerald-400" : ""
              }`}
              title="Video Quality & Speed Settings"
            >
              <Settings className="w-4 h-4" />
            </button>

            {/* Screen Fit / Fill Toggle */}
            <button
              type="button"
              onClick={() => setFitMode(prev => prev === "cover" ? "contain" : "cover")}
              className={`text-white/80 hover:text-white hover:bg-white/10 transition-colors p-1.5 rounded-lg flex items-center gap-1 ${
                fitMode === "cover" ? "bg-emerald-500/30 text-emerald-300 ring-1 ring-emerald-500/40" : ""
              }`}
              title={fitMode === "cover" ? "Switch to Fit Screen (Contain)" : "Switch to Fill Screen (Cover)"}
            >
              <Expand className="w-4 h-4" />
              <span className="text-[10px] hidden sm:inline">{fitMode === "cover" ? "Fill" : "Fit"}</span>
            </button>

            {/* Fullscreen */}
            <button
              type="button"
              onClick={toggleFullscreen}
              className="text-white/80 hover:text-white hover:bg-white/10 transition-colors p-1.5 rounded-lg"
              title="Fullscreen"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>

      {/* Full Screen AI Doubt Assistant Modal */}
      {isAiDoubtFullScreen && (
        <div className="fixed inset-0 z-[9999] bg-slate-950/90 backdrop-blur-md flex flex-col p-2 sm:p-4 md:p-6 animate-in fade-in duration-200">
          <div className="w-full max-w-5xl mx-auto h-full flex flex-col bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden">
            <ClassroomAiBot
              courseSlug={courseSlug || courseData?.slug || ""}
              courseTitle={courseData?.title || ""}
              currentLesson={currentLesson}
              studentToken={studentToken}
              isFullScreen={true}
              onToggleFullScreen={() => setIsAiDoubtFullScreen(false)}
              onClose={() => setIsAiDoubtFullScreen(false)}
              className="h-full flex-1"
            />
          </div>
        </div>
      )}

    </div>

  );

};



  // Video embed helper

  const renderVideoStage = () => {

    // If a live webinar or recorded masterclass is selected

    if (selectedWebinar) {

      const embedUrl = `https://www.youtube-nocookie.com/embed/${selectedWebinar.youtube_video_id}?autoplay=0&rel=0`;

      const isLive = selectedWebinar.status === "live";

      const isScheduled = selectedWebinar.status === "scheduled";

      const isCompleted = selectedWebinar.status === "completed";

      const scheduledDateStr = new Date(selectedWebinar.scheduled_at).toLocaleString("en-IN", {

        timeZone: "Asia/Kolkata",

        dateStyle: "medium",

        timeStyle: "short"

      });



      return (

        <div className="space-y-4">

      <PwaInstallPrompt />

          <div className="w-full aspect-video rounded-2xl overflow-hidden shadow-2xl border border-rose-500/30 bg-black">

            <iframe 

              src={embedUrl}

              title={selectedWebinar.title}

              className="w-full h-full border-none"

              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"

              allowFullScreen

            />

          </div>



          <div className="bg-white/90 border border-slate-200 rounded-2xl p-5 space-y-3">

            <div className="flex flex-wrap items-center justify-between gap-3">

              <div className="flex items-center gap-2 flex-wrap">

                {isLive ? (

                  <Badge className="bg-rose-500 text-slate-900 font-bold text-xs gap-1.5 px-3 py-1 animate-pulse">

                    <Radio className="w-3.5 h-3.5" />

                    <span>LIVE IN PROGRESS</span>

                  </Badge>

                ) : isCompleted ? (

                  <Badge variant="outline" className="border-emerald-500/40 bg-emerald-500/10 text-emerald-400 font-semibold text-xs gap-1">

                    <CheckCircle2 className="w-3 h-3" />

                    <span>Masterclass Replay Ready</span>

                  </Badge>

                ) : (

                  <Badge variant="outline" className="border-sky-500/40 bg-sky-500/10 text-sky-400 font-semibold text-xs gap-1">

                    <Clock className="w-3 h-3" />

                    <span>Scheduled for {scheduledDateStr}</span>

                  </Badge>

                )}

                <span className="text-xs text-slate-500 font-medium flex items-center gap-1">

                  <Clock className="w-3.5 h-3.5" />

                  <span>{selectedWebinar.duration_minutes || 60} mins</span>

                </span>

              </div>



              <Button

                variant="outline"

                size="sm"

                onClick={() => setSelectedWebinar(null)}

                className="text-xs text-slate-600 border-slate-200 hover:bg-slate-100 rounded-xl gap-1.5 h-8"

              >

                <ArrowLeft className="w-3.5 h-3.5" />

                <span>Return to Video Lessons</span>

              </Button>

            </div>



            <h2 className="text-xl font-bold text-slate-900">{selectedWebinar.title}</h2>

            {selectedWebinar.description && (

              <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line bg-white/[0.02] p-3 rounded-xl border border-slate-100">

                {selectedWebinar.description}

              </p>

            )}

          </div>

        </div>

      );

    }



    if (!currentLesson) {

      return (

        <div className="w-full aspect-video bg-black flex items-center justify-center text-slate-500">

          Select a lesson to begin learning

        </div>

      );

    }



    const isLocked = !currentLesson.is_free_preview && (!studentToken || (!isEnrolled && courseData?.pricing_type !== "free"));

    if (isLocked) {

      return (

        <div className="w-full aspect-video bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 rounded-2xl flex flex-col items-center justify-center p-6 text-center border border-slate-200 shadow-2xl relative overflow-hidden text-white">

          <div className="w-16 h-16 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center mb-4 border border-amber-500/20">

            <Lock className="w-8 h-8" />

          </div>

          <h3 className="text-xl font-bold mb-2">

            This Lesson is Locked

          </h3>

          <p className="text-sm text-slate-300 max-w-md mb-6">

            {courseData?.pricing_type !== "free" && !isEnrolled
              ? "Enroll in this course to unlock all video lessons, quizzes, community, and official certificate!"
              : "Sign in with your WhatsApp number to unlock full access to all video lessons and track your progress."}

          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            {courseData?.pricing_type !== "free" && !isEnrolled ? (
              <Button 
                onClick={() => setIsCheckoutModalOpen(true)}
                className="h-12 px-6 gap-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/20"
              >
                <Sparkles className="w-5 h-5" />
                <span>Enroll Now • ₹{effectivePrice}</span>
              </Button>
            ) : null}

            {!studentToken && (
              <Button 
                variant="outline"
                onClick={() => setIsAuthModalOpen(true)}
                className="h-12 px-5 gap-2 border-white/20 text-white hover:bg-white/10 font-semibold rounded-xl"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400" />
                <span>{courseData?.pricing_type !== "free" && !isEnrolled ? "Already enrolled? Login" : "Unlock via WhatsApp Login"}</span>
              </Button>
            )}
          </div>

        </div>

      );

    }



    const url = currentLesson.video_url || "";



    // YouTube Parser

    if (currentLesson.video_source === "youtube" || url.includes("youtube.com") || url.includes("youtu.be")) {

      let videoId = "";

      if (url.includes("youtu.be/")) {

        videoId = url.split("youtu.be/")[1]?.split("?")[0];

      } else if (url.includes("watch?v=")) {

        videoId = url.split("watch?v=")[1]?.split("&")[0];

      } else if (url.includes("embed/")) {

        videoId = url.split("embed/")[1]?.split("?")[0];

      }



      if (videoId) {

        return (

          <div

            id="classroom-video-stage"

            className={

              isMiniPiP

                ? "fixed bottom-20 sm:bottom-6 right-4 sm:right-6 z-50 w-72 sm:w-84 aspect-video rounded-2xl overflow-hidden shadow-2xl border-2 border-emerald-500 bg-black animate-in slide-in-from-bottom-4 transition-all duration-300"

                : "w-full aspect-video rounded-2xl overflow-hidden shadow-2xl border border-slate-200 bg-black relative group select-none transition-all duration-300"

            }

          >

            {/* Floating Top Controls Header in PiP mode */}

            {isMiniPiP ? (

              <div className="absolute top-0 inset-x-0 z-40 p-2 bg-gradient-to-b from-black/90 to-transparent flex items-center justify-between text-slate-900">

                <span className="text-[11px] font-bold text-emerald-400 truncate max-w-[180px] pl-1">

                  {currentLesson.title}

                </span>

                <div className="flex items-center gap-1.5">

                  <button

                    type="button"

                    onClick={() => setIsMiniPiP(false)}

                    className="p-1 rounded bg-black/60 hover:bg-black/90 text-slate-900 cursor-pointer"

                    title="Expand / Restore"

                  >

                    <Maximize2 className="w-3.5 h-3.5" />

                  </button>

                  <button

                    type="button"

                    onClick={() => setIsMiniPiP(false)}

                    className="p-1 rounded bg-black/60 hover:bg-black/90 text-slate-900 cursor-pointer"

                    title="Close PiP"

                  >

                    <X className="w-3.5 h-3.5" />

                  </button>

                </div>

              </div>

            ) : (

              <button

                type="button"

                onClick={handleTogglePiP}

                className="absolute top-3 right-3 z-30 bg-white/80 hover:bg-black text-slate-900 px-2.5 py-1.5 rounded-xl backdrop-blur-md border border-slate-300 shadow-lg opacity-80 hover:opacity-100 transition-opacity flex items-center gap-1.5 cursor-pointer"

                title="Picture-in-Picture (Float video over screen)"

              >

                <PictureInPicture2 className="w-4 h-4 text-emerald-400" />

                <span className="text-[11px] font-semibold hidden sm:inline">PiP</span>

              </button>

            )}



            {/* Overscan crop container to hide YouTube title, channel name, and external share badges */}

            <div className="absolute inset-0 overflow-hidden pointer-events-auto">

              <iframe 

                src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=0&rel=0&modestbranding=1&playsinline=1&iv_load_policy=3`}

                title={currentLesson.title}

                className="w-full border-none absolute"

                style={{

                  height: "calc(100% + 80px)",

                  top: "-40px",

                  left: "0",

                  transform: "scale(1.06)",

                  transformOrigin: "center center"

                }}

                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"

                allowFullScreen

              />

            </div>

          </div>

        );

      }

    }



    // Vimeo Parser

    if (currentLesson.video_source === "vimeo" || url.includes("vimeo.com")) {

      const vimeoId = url.split("/").pop();

      return (

        <div id="classroom-video-stage" className="w-full aspect-video rounded-2xl overflow-hidden shadow-2xl border border-slate-200 bg-black relative group">

          <button

            type="button"

            onClick={handleTogglePiP}

            className="absolute top-3 right-3 z-20 bg-white/80 hover:bg-black text-slate-900 px-2.5 py-1.5 rounded-xl backdrop-blur-md border border-slate-300 shadow-lg opacity-80 hover:opacity-100 transition-opacity flex items-center gap-1.5 cursor-pointer"

            title="Picture-in-Picture (Float video over other apps)"

          >

            <PictureInPicture2 className="w-4 h-4 text-emerald-400" />

            <span className="text-[11px] font-semibold hidden sm:inline">PiP</span>

          </button>

          <iframe 

            src={`https://player.vimeo.com/video/${vimeoId}?autoplay=0`}

            title={currentLesson.title}

            className="w-full h-full border-none"

            allow="autoplay; fullscreen; picture-in-picture"

            allowFullScreen

          />

        </div>

      );

    }



    // Direct MP4 Video with Quality & Thumbnail Support

    if (url.endsWith(".mp4") || currentLesson.video_source === "direct") {

      return (

        <div id="classroom-video-stage" className="w-full">

          <EnhancedVideoPlayer

            src={url}

            poster={(currentLesson as any).thumbnail_url || undefined}

            title={currentLesson.title}

            preferredQuality={(currentLesson as any).video_quality || "Auto"}

            onTogglePiP={handleTogglePiP}

          />

        </div>

      );

    }



    // Fallback embed

    if (!url) {

      if (currentLesson.content_type === "quiz" || currentLesson.quiz_data?.questions?.length) {

        return null;

      }

      return (

        <div className="w-full aspect-video bg-white/60 rounded-2xl flex flex-col items-center justify-center text-slate-500 border border-slate-100 p-6 text-center">

          <BookOpen className="w-12 h-12 text-emerald-400 mb-3" />

          <h3 className="text-lg font-bold text-slate-900 mb-1">{currentLesson.title}</h3>

          <p className="text-xs text-slate-500">Read the lesson notes below or proceed to the quiz assessment.</p>

        </div>

      );

    }



    return (

      <div className="w-full aspect-video rounded-2xl overflow-hidden shadow-2xl border border-slate-200 bg-black">

        <iframe 

          src={url}

          title={currentLesson.title}

          className="w-full h-full border-none"

          allowFullScreen

        />

      </div>

    );

  };



  if (isLoading || !courseData) {

    return (

      <div className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center">

        <div className="text-center space-y-3">

          <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto" />

          <p className="text-slate-500 text-sm">Loading classroom environment...</p>

        </div>

      </div>

    );

  }



  const isCurrentCompleted = currentLesson && completedLessonIds.includes(currentLesson._id || currentLesson.id);



  return (

    <div className="min-h-screen w-full overflow-x-hidden bg-slate-50 text-slate-800 flex flex-col font-sans selection:bg-emerald-500 selection:text-white">

      {viewMode === "welcome" || (!isEnrolled && courseData?.pricing_type !== "free") ? (
        <CourseWelcomePage
          courseData={courseData}
          sections={sections}
          isEnrolled={isEnrolled}
          studentToken={studentToken}
          studentProfile={studentProfile}
          onEnterClassroom={() => setViewMode("player")}
          onOpenAuth={() => setIsAuthModalOpen(true)}
          onOpenCheckout={(mode) => {
            setCheckoutPaymentMethod(mode || "upi");
            setIsCheckoutModalOpen(true);
          }}
          onEnrollFree={handleEnrollFree}
          isEnrollingFree={isEnrollingFree}
          onOpenAffiliate={handleOpenAffiliate}
          onOpenTab={(tab: "notes" | "ai-doubt" | "community" | "support") => {
            setActivePlayerTab(tab);
            setViewMode("player");
            setTimeout(() => {
              const el = document.getElementById("player-tabs-section");
              if (el) el.scrollIntoView({ behavior: "smooth" });
            }, 100);
          }}
          onSelectLesson={(lesson: any) => {
            setSelectedWebinar(null);
            setCurrentLesson(lesson);
            setViewMode("player");
          }}
          onLogout={handleStudentLogout}
        />
      ) : (
        <>
      {/* Top Header */}

      <header className="h-16 px-4 sm:px-8 border-b border-slate-200 bg-white/90 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between">

        <div className="flex items-center gap-4">

          <button 

            type="button"

            onClick={() => setIsMobileMenuOpen(true)}

            className="flex items-center gap-2.5 group cursor-pointer text-left hover:opacity-95 transition-opacity"

            title="Open Classroom Menu"

          >



            <span className="w-9 h-9 rounded-xl bg-slate-100/50 text-slate-600 flex items-center justify-center group-hover:bg-emerald-500/20 group-hover:text-emerald-400 transition-all shadow-sm">

              <Menu className="w-5 h-5" />

            </span>

            <div className="flex flex-col">

              <div className="flex items-center gap-1.5">

                <span className="text-sm font-bold tracking-tight text-slate-900 group-hover:text-emerald-400 transition-colors max-w-[140px] sm:max-w-xs truncate">

                  {courseData.title}

                </span>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    setViewMode("welcome");
                  }}
                  className="h-7 px-2 text-[11px] text-slate-600 hover:text-slate-900 gap-1 border-slate-200 rounded-lg ml-1 hidden sm:inline-flex"
                  title="View Course Welcome & Syllabus Overview"
                >
                  <BookOpen className="w-3 h-3 text-emerald-600" />
                  <span>Overview</span>
                </Button>

              </div>

            </div>

          </button>

        </div>



        {/* Center Progress */}

        <div className="hidden md:flex items-center gap-3 w-72">

          <div className="flex-1">

            <div className="flex justify-between text-[11px] text-slate-500 mb-1">

              <span>Your Progress</span>

              <span className="font-semibold text-emerald-400">{progressPercent}%</span>

            </div>

            <Progress value={progressPercent} className="h-1.5 bg-slate-100" />

          </div>

        </div>



        {/* Student Profile / Login Button */}

        <div className="flex items-center gap-3">

          {studentToken && studentProfile ? (

            <div className="flex items-center gap-2">

              <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center text-xs">

                {studentProfile.name?.charAt(0) || "S"}

              </div>

              <span className="hidden sm:inline text-xs font-medium text-slate-600">

                {studentProfile.name || studentProfile.phone_number}

              </span>

              {courseData?.pricing_type !== "free" && !isEnrolled && (
                <Button 
                  size="sm"
                  onClick={() => setIsCheckoutModalOpen(true)}
                  className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white text-xs font-bold px-3 h-8 rounded-lg shadow-md shadow-emerald-500/20 gap-1"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Enroll • ₹{effectivePrice}</span>
                </Button>
              )}

              <Button 

                variant="ghost" 

                size="sm" 

                onClick={handleStudentLogout}

                className="h-8 w-8 p-0 text-slate-500 hover:text-red-400"

                title="Sign out"

              >

                <LogOut className="w-3.5 h-3.5" />

              </Button>

            </div>

          ) : (

            <div className="flex items-center gap-2">

              {courseData?.pricing_type !== "free" && !isEnrolled && (
                <Button 
                  size="sm"
                  onClick={() => setIsCheckoutModalOpen(true)}
                  className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white text-xs font-bold px-3.5 h-9 rounded-lg shadow-md shadow-emerald-500/20 gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Enroll • ₹{effectivePrice}</span>
                </Button>
              )}

              <Button 

                size="sm"

                onClick={() => {

                  setAuthStep("phone");

                  setIsAuthModalOpen(true);

                }}

                className="bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold px-4 h-9 rounded-lg shadow-md shadow-emerald-500/20 gap-1.5"

              >

                <MessageCircle className="w-4 h-4" />

                <span>WhatsApp Login</span>

              </Button>

            </div>

          )}

        </div>

      </header>



      {/* Main Classroom Grid */}

      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden">

        {/* Left: Video Stage & Lesson Info */}

        <div className="flex-1 p-4 sm:p-8 overflow-y-auto max-w-5xl mx-auto w-full space-y-6">

          {/* 100% Completion Celebration & Certificate Banner */}

          {progressPercent >= 100 && (

            <div className="bg-gradient-to-r from-amber-500/20 via-emerald-500/20 to-teal-500/20 border border-amber-500/30 p-4 sm:p-5 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">

              <div className="flex items-center gap-3.5">

                <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 border border-amber-500/30">

                  <Award className="w-7 h-7" />

                </div>

                <div>

                  <h3 className="font-bold text-slate-900 text-base">≡ƒÄë 100% Course Completed!</h3>

                  <p className="text-xs text-amber-200/80 mt-0.5">Your official Certificate of Completion is ready for instant download.</p>

                </div>

              </div>

              <Button 

                onClick={handleOpenCertificate} 

                className="bg-gradient-to-r from-amber-400 to-amber-500 hover:brightness-110 text-slate-950 font-bold px-5 h-10 rounded-xl shadow-lg shadow-amber-500/20 shrink-0 gap-2"

              >

                <Award className="w-4 h-4" />

                <span>View & Download Certificate</span>

              </Button>

            </div>

          )}



          {/* Active Live Webinar Alert Banner */}

          {!selectedWebinar && webinars.some((w: any) => w.status === "live") && (

            <div className="bg-gradient-to-r from-rose-600 via-red-600 to-amber-600 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-slate-900 shadow-xl shadow-rose-600/10 border border-rose-500/40">

              <div className="flex items-center gap-3.5">

                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">

                  <Radio className="w-5 h-5 text-slate-900 animate-pulse" />

                </div>

                <div>

                  <div className="flex items-center gap-2">

                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-white text-rose-700 uppercase tracking-wider">

                      ≡ƒö┤ Live Now

                    </span>

                    <span className="text-xs text-rose-100 font-semibold">Live Masterclass in progress</span>

                  </div>

                  <h4 className="text-sm sm:text-base font-bold text-slate-900 mt-0.5">

                    {webinars.find((w: any) => w.status === "live")?.title}

                  </h4>

                </div>

              </div>

              <Button

                onClick={() => {

                  const liveItem = webinars.find((w: any) => w.status === "live");

                  if (liveItem) {

                    setSelectedWebinar(liveItem);

                    setSidebarTab("webinars");

                  }

                }}

                className="bg-white hover:bg-white/90 text-rose-700 font-bold text-xs h-9 px-4 rounded-xl shadow-lg shrink-0 gap-1.5"

              >

                <Radio className="w-3.5 h-3.5" />

                <span>Join Live Room & Chat</span>

              </Button>

            </div>

          )}



          {/* Responsive Video Stage Host */}

          <div id="classroom-stage-host" className="-mx-4 sm:mx-0 w-[calc(100%+2rem)] sm:w-full">

            {renderVideoStage()}

          </div>



          {/* Interactive Quiz Assessment Section */}

          {currentLesson && (currentLesson.content_type === "quiz" || (currentLesson.quiz_data?.questions && currentLesson.quiz_data.questions.length > 0)) && (

            <div className="bg-white/90 border border-emerald-500/30 rounded-2xl p-6 sm:p-8 space-y-6 shadow-2xl backdrop-blur-sm">

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">

                <div className="flex items-center gap-3.5">

                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/30">

                    <HelpCircle className="w-6 h-6" />

                  </div>

                  <div>

                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">

                      <span>Lesson Quiz Assessment</span>

                      {quizSubmitted && quizResult?.passed && (

                        <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs">Passed</Badge>

                      )}

                    </h3>

                    <p className="text-xs text-slate-500 mt-0.5">

                      Answer the questions below to test your understanding. Passing score: {currentLesson.quiz_data?.passing_percentage || 70}%

                    </p>

                  </div>

                </div>

                <div className="flex items-center gap-2">

                  <Badge variant="outline" className="text-slate-600 border-slate-200 text-xs px-3 py-1">

                    {currentLesson.quiz_data?.questions?.length || 0} Questions

                  </Badge>

                </div>

              </div>



              {/* Result Banner if submitted */}

              {quizSubmitted && quizResult && (

                <div className={`p-4 rounded-xl border flex items-center justify-between gap-4 ${

                  quizResult.passed 

                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"

                    : "bg-rose-500/10 border-rose-500/30 text-rose-300"

                }`}>

                  <div className="flex items-center gap-3">

                    {quizResult.passed ? (

                      <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />

                    ) : (

                      <AlertCircle className="w-6 h-6 text-rose-400 shrink-0" />

                    )}

                    <div>

                      <p className="text-sm font-bold">

                        {quizResult.passed 

                          ? `≡ƒÄë Congratulations! You scored ${quizResult.percentage}% (${quizResult.score}/${quizResult.total_questions} correct). Quiz passed!`

                          : `You scored ${quizResult.percentage}%. Passing score is ${quizResult.passing_percentage}%. Try again to complete this lesson!`}

                      </p>

                    </div>

                  </div>

                  {!quizResult.passed && (

                    <Button

                      size="sm"

                      onClick={() => {

                        setQuizSubmitted(false);

                        setQuizResult(null);

                      }}

                      className="bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 text-xs font-semibold gap-1.5 shrink-0"

                    >

                      <RefreshCw className="w-3.5 h-3.5" />

                      <span>Retake Quiz</span>

                    </Button>

                  )}

                </div>

              )}



              {/* Questions List */}

              <div className="space-y-6">

                {(currentLesson.quiz_data?.questions || []).map((q: any, qIdx: number) => {

                  const selectedOpt = quizAnswers[qIdx] !== undefined ? quizAnswers[qIdx] : quizAnswers[qIdx.toString()];

                  const qRes = quizResult?.question_results?.find((r: any) => r.question_index === qIdx);



                  return (

                    <div key={q._id || qIdx} className="bg-white/[0.03] border border-slate-100 rounded-xl p-5 space-y-3.5">

                      <div className="flex items-start justify-between gap-3">

                        <h4 className="text-sm sm:text-base font-semibold text-slate-900">

                          <span className="text-emerald-400 font-bold mr-2">Q{qIdx + 1}.</span>

                          {q.question}

                        </h4>

                        {quizSubmitted && qRes && (

                          qRes.is_correct ? (

                            <Badge className="bg-emerald-500/20 text-emerald-400 border-none text-[11px] shrink-0">Correct</Badge>

                          ) : (

                            <Badge className="bg-rose-500/20 text-rose-400 border-none text-[11px] shrink-0">Incorrect</Badge>

                          )

                        )}

                      </div>



                      {/* Options */}

                      <div className="grid grid-cols-1 gap-2 pt-1">

                        {(q.options || []).map((opt: string, optIdx: number) => {

                          const isSelected = selectedOpt === optIdx;

                          let optionStyle = "border-slate-200 hover:border-slate-300 bg-white/[0.02] text-slate-600";

                          

                          if (quizSubmitted && qRes) {

                            if (optIdx === qRes.correct_index) {

                              optionStyle = "border-emerald-500/60 bg-emerald-500/15 text-emerald-200 font-semibold";

                            } else if (isSelected && !qRes.is_correct) {

                              optionStyle = "border-rose-500/60 bg-rose-500/15 text-rose-200";

                            }

                          } else if (isSelected) {

                            optionStyle = "border-emerald-500 bg-emerald-500/10 text-white font-semibold ring-1 ring-emerald-500/50";

                          }



                          return (

                            <button

                              key={optIdx}

                              type="button"

                              disabled={quizSubmitted && quizResult?.passed}

                              onClick={() => {

                                if (quizSubmitted && quizResult?.passed) return;

                                setQuizAnswers(prev => ({ ...prev, [qIdx]: optIdx }));

                              }}

                              className={`w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm flex items-center justify-between transition-all ${optionStyle}`}

                            >

                              <div className="flex items-center gap-3">

                                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-colors ${

                                  isSelected 

                                    ? "bg-emerald-500 text-white" 

                                    : "bg-slate-100 text-slate-500"

                                }`}>

                                  {String.fromCharCode(65 + optIdx)}

                                </span>

                                <span>{opt}</span>

                              </div>

                              {isSelected && (

                                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 ml-2" />

                              )}

                            </button>

                          );

                        })}

                      </div>



                      {/* Explanation if submitted */}

                      {quizSubmitted && qRes && qRes.explanation && (

                        <p className="text-xs text-slate-500 italic pt-1 border-t border-slate-100">

                          ≡ƒÆí <span className="font-semibold text-slate-600">Explanation:</span> {qRes.explanation}

                        </p>

                      )}

                    </div>

                  );

                })}

              </div>



              {/* Submit button */}

              {(!quizSubmitted || !quizResult?.passed) && (

                <div className="pt-2 flex justify-end">

                  <Button

                    onClick={handleSubmitQuiz}

                    disabled={isSubmittingQuiz || Object.keys(quizAnswers).length < (currentLesson.quiz_data?.questions?.length || 1)}

                    className="h-11 px-8 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/20 text-xs sm:text-sm gap-2"

                  >

                    {isSubmittingQuiz ? (

                      <>

                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />

                        <span>Evaluating Answers...</span>

                      </>

                    ) : (

                      <>

                        <CheckCircle2 className="w-4 h-4" />

                        <span>Submit Quiz Answers</span>

                      </>

                    )}

                  </Button>

                </div>

              )}

            </div>

          )}



          {/* Lesson Title & Action Bar */}

          {currentLesson && (

            <div className="bg-white/60 p-6 rounded-2xl border border-slate-100 space-y-4">

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

                <div className="min-w-0">

                  <div className="flex items-center gap-2 mb-1">

                    <span className="text-xs uppercase tracking-wider text-emerald-400 font-semibold">

                      {currentLesson.sectionTitle || "Module"}

                    </span>

                    {currentLesson.is_free_preview && (

                      <Badge className="bg-emerald-500/20 text-emerald-400 text-[10px] border-none">

                        Free Preview

                      </Badge>

                    )}

                  </div>

                  <h2 className="text-lg sm:text-2xl font-bold text-slate-900 truncate">

                    {currentLesson.title}

                  </h2>

                </div>



                {/* Mobile Navigation & PiP Actions (Matching ClientClub mobile video) */}

                <div className="flex items-center gap-2 shrink-0 flex-wrap sm:flex-nowrap">

                  <Button

                    variant="outline"

                    size="sm"

                    onClick={handleTogglePiP}

                    className="h-10 px-3 rounded-xl border-slate-200 hover:bg-slate-100 text-slate-600 hover:text-slate-900 flex items-center gap-1.5 cursor-pointer"

                    title="Picture-in-Picture (Float video over other apps)"

                  >

                    <PictureInPicture2 className="w-4 h-4 text-emerald-400" />

                    <span className="text-xs font-semibold">PiP</span>

                  </Button>



                  <Button

                    variant="outline"

                    size="sm"

                    disabled={!hasPrevLesson}

                    onClick={handlePrevLesson}

                    className="h-10 w-10 p-0 rounded-xl border-slate-200 hover:bg-slate-100 text-slate-600 disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer"

                    title="Previous Lesson"

                  >

                    <ChevronLeft className="w-4 h-4" />

                  </Button>



                  <Button

                    variant="outline"

                    size="sm"

                    disabled={!hasNextLesson}

                    onClick={handleNextLesson}

                    className="h-10 w-10 p-0 rounded-xl border-slate-200 hover:bg-slate-100 text-slate-600 disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer"

                    title="Next Lesson"

                  >

                    <ChevronRight className="w-4 h-4" />

                  </Button>



                  <Button 

                    onClick={handleMarkComplete}

                    className={`h-10 px-4 rounded-xl text-xs font-bold gap-2 transition-all cursor-pointer ${

                      isCurrentCompleted 

                        ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 hover:bg-emerald-500/30" 

                        : "bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/20"

                    }`}

                  >

                    <CheckCircle2 className="w-4 h-4" />

                    <span>{isCurrentCompleted ? "Completed" : "Complete & Next"}</span>

                  </Button>

                </div>

              </div>



              {/* Tabs Content: Notes, AI Doubt Solver, Community & WhatsApp Doubt Support */}

              <div id="player-tabs-section" className="w-full pt-1">



                {activePlayerTab === "notes" && (

                  <div className="pt-4 text-sm text-slate-600 leading-relaxed whitespace-pre-line">

                    {currentLesson.article_content || (

                      <p className="text-xs text-slate-500 italic">No additional notes provided for this lesson.</p>

                    )}

                  </div>

                )}



                {activePlayerTab === "ai-doubt" && (

                  <div className="pt-4">

                    <div className="mb-3 flex items-center justify-between bg-gradient-to-r from-indigo-950/60 to-purple-950/40 border border-indigo-500/30 rounded-xl px-4 py-2.5">

                      <div className="flex items-center gap-2">

                        <Sparkles className="w-4 h-4 text-indigo-400" />

                        <span className="text-xs font-semibold text-slate-200">Interactive AI Doubt Solver</span>

                      </div>

                      <button

                        type="button"

                        onClick={() => setIsAiDoubtFullScreen(true)}

                        className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold shadow-md transition-all hover:scale-105 cursor-pointer"

                      >

                        <Maximize2 className="w-3.5 h-3.5" />

                        <span>Open Full Screen</span>

                      </button>

                    </div>

                    <ClassroomAiBot

                      courseSlug={courseSlug || courseData?.slug || ""}

                      courseTitle={courseData?.title || ""}

                      currentLesson={currentLesson}

                      studentToken={studentToken}

                      isFullScreen={false}

                      onToggleFullScreen={() => setIsAiDoubtFullScreen(true)}

                    />

                  </div>

                )}



                {activePlayerTab === "community" && (

                  <div className="pt-4">

                    <CourseCommunityTab

                      courseSlug={courseSlug || courseData?.slug || ""}

                      courseTitle={courseData?.title || ""}

                      currentLesson={currentLesson}

                      studentToken={studentToken}

                      studentProfile={studentProfile}

                    />

                  </div>

                )}



                {activePlayerTab === "support" && (

                  <div className="pt-4">

                    <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex flex-col sm:flex-row items-center justify-between gap-4">

                      <div>

                        <p className="text-sm font-bold text-slate-900">Have questions about this lesson?</p>

                        <p className="text-xs text-slate-500 mt-0.5">Connect directly with the instructor on WhatsApp for real-time clarification.</p>

                      </div>

                      <a 

                        href={`https://wa.me/?text=Hi! I have a question regarding lesson "${encodeURIComponent(currentLesson.title)}" in course "${encodeURIComponent(courseData.title)}"`}

                        target="_blank"

                        rel="noopener noreferrer"

                      >

                        <Button className="bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold gap-2">

                          <MessageCircle className="w-4 h-4" />

                          <span>Chat on WhatsApp</span>

                        </Button>

                      </a>

                    </div>

                  </div>

                )}

              </div>

            </div>

          )}

        </div>



                {/* Right Sidebar: Either WebinarChat or Curriculum Syllabus */}

        {selectedWebinar ? (

          <aside className="w-full lg:w-96 bg-white/60 border-t lg:border-t-0 lg:border-l border-slate-200 flex flex-col h-[600px] lg:h-auto overflow-hidden">

            <div className="p-3 px-4 border-b border-slate-200 flex items-center justify-between bg-white shrink-0">

              <button

                onClick={() => setSelectedWebinar(null)}

                className="text-xs text-slate-500 hover:text-slate-900 flex items-center gap-1 font-semibold transition-colors"

              >

                <ArrowLeft className="w-3.5 h-3.5" />

                <span>Back to Lessons</span>

              </button>

              <Badge className="bg-rose-500/20 text-rose-400 border border-rose-500/30 text-[10px]">

                Webinar Live Room

              </Badge>

            </div>

            <div className="flex-1 min-h-0">

              <WebinarChat

                webinarId={selectedWebinar._id}

                initialMessages={selectedWebinar.chat_messages || []}

                studentProfile={studentProfile}

                isChatEnabled={selectedWebinar.is_chat_enabled !== false}

                onOpenAuth={() => {

                  setAuthStep("phone");

                  setIsAuthModalOpen(true);

                }}

              />

            </div>

          </aside>

        ) : (

          <aside className="w-full lg:w-96 bg-white/40 border-t lg:border-t-0 lg:border-l border-slate-200 flex flex-col h-[600px] lg:h-auto overflow-hidden">

            {/* Sidebar Switcher */}

            <div className="p-2 border-b border-slate-200 bg-white/80 grid grid-cols-2 gap-1 shrink-0">

              <button

                onClick={() => setSidebarTab("curriculum")}

                className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${

                  sidebarTab === "curriculum" 

                    ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/20" 

                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"

                }`}

              >

                <BookOpen className="w-3.5 h-3.5" />

                <span>Curriculum ({allLessons.length})</span>

              </button>



              <button

                onClick={() => setSidebarTab("webinars")}

                className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 relative ${

                  sidebarTab === "webinars" 

                    ? "bg-rose-600 text-slate-900 shadow-md shadow-rose-600/20" 

                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"

                }`}

              >

                <Radio className={`w-3.5 h-3.5 ${webinars.some((w: any) => w.status === "live") ? "text-rose-400 animate-pulse" : ""}`} />

                <span>Live Webinars</span>

                {webinars.some((w: any) => w.status === "live") ? (

                  <span className="w-2 h-2 rounded-full bg-rose-400 animate-ping absolute top-1 right-2" />

                ) : webinars.length > 0 ? (

                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-100 text-slate-600">

                    {webinars.length}

                  </span>

                ) : null}

              </button>

            </div>



            {/* TAB CONTENT: CURRICULUM */}

            {sidebarTab === "curriculum" ? (

              <div className="flex-1 overflow-y-auto divide-y divide-white/5">

                {sections.map((section: any, sIdx: number) => {

                  const lessons = section.lessons || [];



                  return (

                    <div key={section._id || sIdx} className="p-2">

                      <div className="px-3 py-2 text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between">

                        <span>Module {sIdx + 1}: {section.title}</span>

                        <span className="text-[10px] text-slate-500">{lessons.length}</span>

                      </div>



                      <div className="space-y-1 mt-1">

                        {lessons.map((lesson: any, lIdx: number) => {

                          const lId = lesson._id || lesson.id;

                          const isActive = currentLesson && (currentLesson._id || currentLesson.id) === lId;

                          const isCompleted = completedLessonIds.includes(lId);

                          const isLocked = !lesson.is_free_preview && !studentToken;



                          return (

                            <div 

                              key={lId}

                              onClick={() => {

                                setSelectedWebinar(null);

                                setCurrentLesson(lesson);

                              }}

                              className={`flex items-center justify-between p-3 rounded-xl cursor-pointer text-xs transition-all ${

                                isActive 

                                  ? "bg-emerald-500 text-white font-bold shadow-md shadow-emerald-500/20" 

                                  : "hover:bg-slate-50 text-slate-600"

                              }`}

                            >

                              <div className="flex items-center gap-3 min-w-0">

                                <div className="shrink-0">

                                  {isCompleted ? (

                                    <CheckCircle2 className={`w-4 h-4 ${isActive ? "text-slate-900" : "text-emerald-400"}`} />

                                  ) : (

                                    <Circle className={`w-4 h-4 ${isActive ? "text-slate-900/60" : "text-slate-600"}`} />

                                  )}

                                </div>

                                {(lesson as any).thumbnail_url && (

                                  <img 

                                    src={(lesson as any).thumbnail_url} 

                                    alt="" 

                                    className="w-10 h-6 rounded-md object-cover border border-slate-200 shrink-0" 

                                  />

                                )}

                                <span className="truncate">

                                  {lIdx + 1}. {lesson.title}

                                </span>

                              </div>



                              <div className="flex items-center gap-1.5 shrink-0 ml-2">

                                {isLocked ? (

                                  <Lock className="w-3.5 h-3.5 text-slate-500" />

                                ) : lesson.is_free_preview ? (

                                  <span className={`text-[10px] px-1.5 py-0.5 rounded ${

                                    isActive ? "bg-white/20 text-white" : "bg-emerald-500/10 text-emerald-400"

                                  }`}>

                                    Free

                                  </span>

                                ) : null}

                                <span className={`text-[10px] ${isActive ? "text-slate-900/80" : "text-slate-500"}`}>

                                  {lesson.duration || 10}m

                                </span>

                              </div>

                            </div>

                          );

                        })}

                      </div>

                    </div>

                  );

                })}

              </div>

            ) : (

              /* TAB CONTENT: WEBINARS LIST */

              <div className="flex-1 overflow-y-auto p-3 space-y-2.5 custom-scrollbar">

                {webinars.length === 0 ? (

                  <div className="py-12 text-center text-slate-500 space-y-2">

                    <Video className="w-8 h-8 mx-auto opacity-40 text-rose-500" />

                    <p className="text-xs font-semibold text-slate-600">No Webinars Available</p>

                    <p className="text-[11px] text-slate-500">Live sessions and masterclass replays will appear here.</p>

                  </div>

                ) : (

                  webinars.map((webinar: any) => {

                    const isLive = webinar.status === "live";

                    const isCompleted = webinar.status === "completed";

                    const dateStr = new Date(webinar.scheduled_at).toLocaleString("en-IN", {

                      timeZone: "Asia/Kolkata",

                      dateStyle: "medium",

                      timeStyle: "short"

                    });



                    return (

                      <div

                        key={webinar._id}

                        onClick={() => setSelectedWebinar(webinar)}

                        className={`p-3.5 rounded-xl border cursor-pointer transition-all space-y-2 ${

                          isLive 

                            ? "bg-rose-500/15 border-rose-500/50 hover:bg-rose-500/20 shadow-md shadow-rose-500/10" 

                            : isCompleted

                              ? "bg-white/[0.03] border-slate-200 hover:border-emerald-500/40"

                              : "bg-white/[0.03] border-slate-200 hover:border-sky-500/40"

                        }`}

                      >

                        <div className="flex items-center justify-between gap-2">

                          {isLive ? (

                            <Badge className="bg-rose-500 text-slate-900 font-bold text-[10px] gap-1 px-2 py-0.5 animate-pulse">

                              <Radio className="w-3 h-3" />

                              <span>LIVE NOW</span>

                            </Badge>

                          ) : isCompleted ? (

                            <Badge variant="outline" className="border-emerald-500/30 text-emerald-400 text-[10px] font-semibold">

                              Replay

                            </Badge>

                          ) : (

                            <Badge variant="outline" className="border-sky-500/30 text-sky-400 text-[10px] font-semibold">

                              Upcoming

                            </Badge>

                          )}



                          <span className="text-[10px] text-slate-500">

                            {webinar.duration_minutes || 60}m

                          </span>

                        </div>



                        <h4 className="text-xs font-bold text-slate-900 line-clamp-2">

                          {webinar.title}

                        </h4>



                        <p className="text-[10px] text-slate-500 flex items-center gap-1">

                          <Calendar className="w-3 h-3 text-slate-500" />

                          <span>{dateStr}</span>

                        </p>

                      </div>

                    );

                  })

                )}

              </div>

            )}

          </aside>

        )}

      </main>
        </>
      )}



      {/* Student UPI Enrollment & Checkout Modal */}
      <Dialog open={isCheckoutModalOpen} onOpenChange={setIsCheckoutModalOpen}>
        <DialogContent className="sm:max-w-[480px] bg-white text-slate-900 border-slate-200 max-h-[90vh] overflow-y-auto p-5 sm:p-6">
          <DialogHeader>
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center mx-auto mb-2 border border-emerald-500/20">
              <Sparkles className="w-6 h-6" />
            </div>
            <DialogTitle className="text-center text-lg sm:text-xl font-bold">
              Enroll in {courseData?.title}
            </DialogTitle>
            <DialogDescription className="text-center text-xs text-slate-500">
              Scan & Pay via UPI for instant lifetime access & certificate!
            </DialogDescription>
          </DialogHeader>

          {/* Referral Banner if ref code present */}
          {refCode && (
            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between text-xs text-emerald-800">
              <div className="flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Referred Partner: <strong className="font-mono">{refCode}</strong></span>
              </div>
              <Badge className="bg-emerald-600 text-white text-[10px] px-2 py-0.5">Applied</Badge>
            </div>
          )}

          <form onSubmit={handleEnrollUpi} className="space-y-4 pt-1">
            {/* Step 1: Contact Details */}
            <div className="space-y-2.5 bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
              <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                1. Your Enrollment Details
              </p>
              <div className="space-y-2">
                <Input
                  placeholder="Your Full Name *"
                  value={checkoutName}
                  onChange={(e) => setCheckoutName(e.target.value)}
                  className="text-xs bg-white h-9 text-slate-900"
                  required
                />
                <Input
                  placeholder="WhatsApp Number (10 digits) *"
                  type="tel"
                  value={checkoutPhone}
                  onChange={(e) => setCheckoutPhone(e.target.value)}
                  className="text-xs bg-white h-9 text-slate-900"
                  required
                />
                <Input
                  placeholder="Email Address (Optional)"
                  type="email"
                  value={checkoutEmail}
                  onChange={(e) => setCheckoutEmail(e.target.value)}
                  className="text-xs bg-white h-9 text-slate-900"
                />
              </div>
            </div>

            {/* Step 2: Payment Options or Free Info */}
            {courseData?.pricing_type === "free" ? (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-center space-y-1.5">
                <Sparkles className="w-6 h-6 text-emerald-600 mx-auto" />
                <h4 className="text-sm font-bold text-emerald-950">100% Free Lifetime Course</h4>
                <p className="text-xs text-emerald-700">Enter your details above and click below to unlock full classroom access!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {/* Method Switcher Tabs */}
                <div className="flex rounded-xl bg-slate-100 p-1 border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setCheckoutPaymentMethod("upi")}
                    className={`flex-1 py-1.5 px-3 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors ${
                      checkoutPaymentMethod === "upi" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    <QrCode className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Instant UPI QR</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCheckoutPaymentMethod("gateway")}
                    className={`flex-1 py-1.5 px-3 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors ${
                      checkoutPaymentMethod === "gateway" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    <CreditCard className="w-3.5 h-3.5 text-teal-600" />
                    <span>Cards / Netbanking / Razorpay</span>
                  </button>
                </div>

                {checkoutPaymentMethod === "gateway" ? (
                  <div className="space-y-3 bg-gradient-to-br from-slate-900 to-slate-950 text-white p-4 rounded-xl border border-slate-800 shadow-md">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <CreditCard className="w-4 h-4 text-teal-400" />
                        <span className="text-xs font-bold">Online Gateway Checkout</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[11px] text-slate-400">Total Fee: </span>
                        <span className="text-sm font-extrabold text-teal-400">₹{effectivePrice}</span>
                        {hasDiscount && originalPrice && (
                          <span className="text-[11px] text-slate-400 line-through font-medium ml-1.5">
                            ₹{originalPrice}
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Pay securely using Debit/Credit Cards (Visa/MasterCard/RuPay), Netbanking or Wallets via Razorpay / Cashfree gateway.
                    </p>
                    <Button
                      type="button"
                      onClick={handlePayWithGateway}
                      disabled={isInitiatingGateway}
                      className="w-full h-11 bg-teal-500 hover:bg-teal-600 text-white font-bold text-xs rounded-xl shadow-md gap-2"
                    >
                      <CreditCard className="w-4 h-4" />
                      <span>{isInitiatingGateway ? "Opening Gateway..." : `Pay ₹${effectivePrice} via Online Gateway`}</span>
                    </Button>
                    <p className="text-[10px] text-slate-400 text-center">
                      Prefer instant zero-fee UPI? Switch to the "Instant UPI QR" tab above.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3 bg-gradient-to-br from-slate-900 to-slate-950 text-white p-4 rounded-xl border border-slate-800 shadow-md">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <QrCode className="w-4 h-4 text-emerald-400" />
                        <span className="text-xs font-bold">2. Scan & Pay UPI</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[11px] text-slate-400">Total Fee: </span>
                        <span className="text-sm font-extrabold text-emerald-400">₹{effectivePrice}</span>
                        {hasDiscount && originalPrice && (
                          <span className="text-[11px] text-slate-400 line-through font-medium ml-1.5">
                            ₹{originalPrice}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Dynamic QR Code */}
                    <div className="flex flex-col items-center justify-center p-3 bg-white rounded-xl shadow-inner">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={
                          courseData?.upi_qr_url ||
                          `https://api.qrserver.com/v1/create-qr-code/?size=180x180&margin=4&data=${encodeURIComponent(
                            `upi://pay?pa=${courseData?.upi_id || "autoads@upi"}&pn=${encodeURIComponent(
                              courseData?.title || "Course"
                            )}&am=${effectivePrice}&cu=INR`
                          )}`
                        }
                        alt="UPI QR Code"
                        className="w-36 h-36 object-contain rounded-lg"
                      />
                      <p className="text-[10px] text-slate-600 mt-1 font-medium">Scan with GPay, PhonePe, Paytm, or BHIM</p>
                    </div>

                    {/* UPI ID Copy Box */}
                    <div className="flex items-center justify-between bg-white/10 px-3 py-2 rounded-lg text-xs font-mono">
                      <span className="truncate max-w-[240px] text-emerald-300">
                        {courseData?.upi_id || "autoads@upi"}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(courseData?.upi_id || "autoads@upi");
                          setCopiedUpi(true);
                          setTimeout(() => setCopiedUpi(false), 2000);
                        }}
                        className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 shrink-0 ml-2"
                      >
                        {copiedUpi ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedUpi ? "Copied" : "Copy UPI"}</span>
                      </button>
                    </div>

                    {/* Mobile 1-Click UPI Pay Link */}
                    <a
                      href={`upi://pay?pa=${encodeURIComponent(courseData?.upi_id || "autoads@upi")}&pn=${encodeURIComponent(
                        courseData?.title || "Course"
                      )}&am=${effectivePrice}&cu=INR`}
                      className="w-full flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white p-2.5 rounded-lg text-xs font-bold transition-colors"
                    >
                      <Smartphone className="w-4 h-4" />
                      <span>Tap to Pay on GPay / PhonePe / Paytm</span>
                    </a>

                    {/* UTR / Transaction ID input */}
                    <div className="space-y-1.5 pt-1">
                      <Label className="text-xs font-semibold text-slate-200">
                        Enter 12-Digit UPI Transaction ID / UTR Number *
                      </Label>
                      <Input
                        placeholder="e.g. 428901234567"
                        value={checkoutUtr}
                        onChange={(e) => setCheckoutUtr(e.target.value)}
                        className="text-xs bg-white text-slate-900 h-9 font-mono"
                        required={courseData?.pricing_type !== "free"}
                      />
                      <p className="text-[10px] text-slate-400">
                        Find the 12-digit UTR in your payment app receipt after completing payment.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Step 3: Submit Button */}
            <Button
              type="submit"
              disabled={isSubmittingCheckout}
              className="w-full h-11 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm rounded-xl shadow-lg shadow-emerald-500/20 gap-2"
            >
              {isSubmittingCheckout ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Verifying & Unlocking...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Verify Payment & Unlock Course 🚀</span>
                </>
              )}
            </Button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 pt-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>Instant course unlock & WhatsApp receipt confirmation</span>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Student WhatsApp Login Modal */}

      <Dialog open={isAuthModalOpen} onOpenChange={setIsAuthModalOpen}>

        <DialogContent className="sm:max-w-[420px] bg-white text-slate-900 border-slate-200">

          <DialogHeader>

            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto mb-2 border border-emerald-500/20">

              <MessageCircle className="w-6 h-6" />

            </div>

            <DialogTitle className="text-lg font-bold text-center text-slate-900">

              {authStep === "phone" ? "Student WhatsApp Login" : "Enter Verification Code"}

            </DialogTitle>

            <DialogDescription className="text-center text-xs text-slate-500">

              {authStep === "phone" 

                ? "Enter your WhatsApp phone number to access lessons and save your learning progress."

                : `We sent a 6-digit OTP code to WhatsApp number +${authPhone}`}

            </DialogDescription>

          </DialogHeader>



          {authStep === "phone" ? (

            <form onSubmit={handleSendOtp} className="space-y-4 py-2">

              <div className="space-y-1.5">

                <Label className="text-xs font-semibold text-slate-600">Your Full Name</Label>

                <Input 

                  placeholder="e.g. Rahul Sharma"

                  value={authName}

                  onChange={(e) => setAuthName(e.target.value)}

                  className="bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-500"

                  required

                />

              </div>



              <div className="space-y-1.5">

                <Label className="text-xs font-semibold text-slate-600">WhatsApp Phone Number</Label>

                <Input 

                  placeholder="e.g. 919876543210 (with country code)"

                  value={authPhone}

                  onChange={(e) => setAuthPhone(e.target.value)}

                  className="bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-500"

                  required

                />

                <p className="text-[10px] text-slate-500">Include country code without + or spaces</p>

              </div>



              <DialogFooter className="pt-2">

                <Button 

                  type="submit" 

                  disabled={isSendingOtp}

                  className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold h-11 rounded-xl shadow-lg shadow-emerald-500/20"

                >

                  {isSendingOtp ? "Sending OTP..." : "Get OTP via WhatsApp"}

                </Button>

              </DialogFooter>

            </form>

          ) : (

            <form onSubmit={handleVerifyOtp} className="space-y-4 py-2">

              <div className="space-y-1.5">

                <Label className="text-xs font-semibold text-slate-600">6-Digit Code</Label>

                <Input 

                  placeholder="Enter 6-digit OTP"

                  value={authOtp}

                  onChange={(e) => setAuthOtp(e.target.value)}

                  className="bg-slate-50 border-slate-200 text-slate-900 text-center text-lg tracking-widest font-bold"

                  maxLength={6}

                  required

                />

              </div>



              <div className="flex justify-between items-center text-xs text-slate-500">

                <button 

                  type="button" 

                  onClick={() => setAuthStep("phone")}

                  className="hover:text-emerald-400 underline"

                >

                  Change Phone

                </button>

                <button 

                  type="button" 

                  onClick={handleSendOtp}

                  className="hover:text-emerald-400 underline"

                >

                  Resend OTP

                </button>

              </div>



              <DialogFooter className="pt-2">

                <Button 

                  type="submit" 

                  disabled={isVerifyingOtp}

                  className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold h-11 rounded-xl shadow-lg shadow-emerald-500/20"

                >

                  {isVerifyingOtp ? "Verifying..." : "Verify & Start Learning"}

                </Button>

              </DialogFooter>

            </form>

          )}

        </DialogContent>

      </Dialog>



      {/* Official Certificate Modal */}

      <Dialog open={isCertModalOpen} onOpenChange={setIsCertModalOpen}>

        <DialogContent className="max-w-4xl bg-slate-50 text-slate-900 border-slate-200 p-4 sm:p-6 overflow-hidden">

          <DialogHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-slate-200 gap-2">

            <div>

              <DialogTitle className="text-xl font-bold text-slate-900 flex items-center gap-2">

                <Award className="w-6 h-6 text-amber-400" />

                <span>Certificate of Completion</span>

              </DialogTitle>

              <DialogDescription className="text-xs text-slate-500 mt-0.5">

                Official credential verified by Auto Ads Solution Academy

              </DialogDescription>

            </div>

            {certData?.certificate_id && (

              <Badge variant="outline" className="border-amber-500/40 text-amber-300 bg-amber-500/10 text-xs font-mono self-start sm:self-auto">

                ID: {certData.certificate_id}

              </Badge>

            )}

          </DialogHeader>



          <div className="py-4 space-y-4">

            {loadingCert ? (

              <div className="w-full h-80 flex flex-col items-center justify-center space-y-3 bg-white/60 rounded-2xl border border-slate-100">

                <div className="w-10 h-10 border-4 border-amber-400 border-t-transparent rounded-full animate-spin" />

                <p className="text-xs text-slate-500">Issuing and generating your high-res certificate...</p>

              </div>

            ) : (

              <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-slate-200 bg-white flex justify-center items-center p-2">

                <canvas 

                  id="certificateCanvas" 

                  width={1000} 

                  height={650} 

                  className="w-full h-auto max-h-[65vh] object-contain rounded-xl shadow-2xl"

                />

              </div>

            )}

          </div>



          <DialogFooter className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-200">

            <div className="text-xs text-slate-500 flex items-center gap-2">

              <Sparkles className="w-4 h-4 text-amber-400" />

              <span>Official verifiable credential.</span>

            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">

              <Button

                variant="outline"

                onClick={() => setIsCertModalOpen(false)}

                className="border-slate-200 text-slate-600 hover:bg-slate-50 text-xs h-10 px-4 rounded-xl flex-1 sm:flex-initial"

              >

                Close

              </Button>

              <Button

                onClick={handleDownloadCertificate}

                disabled={loadingCert}

                className="bg-gradient-to-r from-amber-400 to-amber-500 hover:brightness-110 text-slate-950 font-bold text-xs h-10 px-6 rounded-xl shadow-lg shadow-amber-500/20 flex-1 sm:flex-initial gap-2"

              >

                <Download className="w-4 h-4" />

                <span>Download Certificate (PNG)</span>

              </Button>

            </div>

          </DialogFooter>

        </DialogContent>

      </Dialog>



      {/* Student Referral & Affiliate Program Modal */}

      <Dialog open={isAffiliateModalOpen} onOpenChange={setIsAffiliateModalOpen}>

        <DialogContent className="sm:max-w-[540px] bg-white border-slate-200 text-slate-900 p-6 rounded-2xl shadow-2xl">

          <DialogHeader>

            <div className="flex items-center gap-3">

              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/30">

                <Share2 className="w-5 h-5" />

              </div>

              <div>

                <DialogTitle className="text-lg font-bold text-slate-900 flex items-center gap-2">

                  <span>Refer &amp; Earn Program</span>

                  <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/30 text-[10px] px-2 py-0.5">

                    {affiliateStats?.commission_type === "flat"

                      ? `Γé╣${affiliateStats?.commission_rate || 200} per lead`

                      : `${affiliateStats?.commission_rate || 20}% Commission`}

                  </Badge>

                </DialogTitle>

                <DialogDescription className="text-xs text-slate-500 mt-0.5">

                  Share this course with friends and earn rewards on every enrollment!

                </DialogDescription>

              </div>

            </div>

          </DialogHeader>



          {loadingAffiliate ? (

            <div className="py-12 flex flex-col items-center justify-center space-y-3">

              <div className="w-8 h-8 border-3 border-emerald-400 border-t-transparent rounded-full animate-spin" />

              <p className="text-xs text-slate-500">Loading your referral details...</p>

            </div>

          ) : !affiliateStats ? (

            /* Registration Screen */

            <div className="space-y-5 py-4">

              <div className="bg-slate-100/60 border border-slate-100 rounded-xl p-4 space-y-3">

                <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider">How It Works:</h4>

                <div className="grid grid-cols-1 gap-2.5 text-xs text-slate-600">

                  <div className="flex items-start gap-2.5">

                    <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">1</div>

                    <span>Get your unique personal referral link below.</span>

                  </div>

                  <div className="flex items-start gap-2.5">

                    <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">2</div>

                    <span>Share with friends, WhatsApp groups, or social media.</span>

                  </div>

                  <div className="flex items-start gap-2.5">

                    <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">3</div>

                    <span>Earn instant commissions sent directly to your UPI ID!</span>

                  </div>

                </div>

              </div>



              <div className="space-y-2">

                <Label className="text-xs font-semibold text-slate-600">Enter Your UPI ID (for payout transfers)</Label>

                <Input

                  type="text"

                  placeholder="e.g. yourname@oksbi or 9876543210@paytm"

                  value={affiliateUpi}

                  onChange={(e) => setAffiliateUpi(e.target.value)}

                  className="bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-600 h-10 text-xs rounded-xl"

                />

                <p className="text-[11px] text-slate-500">All referral bonuses will be credited to this UPI ID.</p>

              </div>



              <Button

                onClick={handleJoinAffiliate}

                className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-slate-950 font-bold text-xs h-11 rounded-xl shadow-lg shadow-emerald-500/20 gap-2"

              >

                <Sparkles className="w-4 h-4" />

                <span>Join &amp; Activate Referral Link</span>

              </Button>

            </div>

          ) : (

            /* Active Affiliate Dashboard */

            <div className="space-y-5 py-3">

              {/* Shareable Link Box */}

              <div className="space-y-2">

                <Label className="text-xs font-semibold text-slate-600">Your Personal Referral Link</Label>

                <div className="flex items-center gap-2">

                  <div className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-emerald-400 font-mono truncate select-all">

                    {affiliateStats.affiliate_link || `https://autoadssolution.in/learn/${courseSlug}?ref=${affiliateStats.affiliate_code}`}

                  </div>

                  <Button

                    size="sm"

                    onClick={() => handleCopyLink(affiliateStats.affiliate_link || `https://autoadssolution.in/learn/${courseSlug}?ref=${affiliateStats.affiliate_code}`)}

                    className="bg-emerald-500 hover:bg-emerald-600 text-white text-xs h-10 px-3.5 rounded-xl shrink-0 gap-1.5"

                  >

                    {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}

                    <span>{copiedLink ? "Copied" : "Copy"}</span>

                  </Button>

                </div>

              </div>



              {/* Quick WhatsApp Share Button */}

              <Button

                type="button"

                onClick={() => {

                  const link = affiliateStats.affiliate_link || `https://autoadssolution.in/learn/${courseSlug}?ref=${affiliateStats.affiliate_code}`;

                  const msg = `Hey! Check out this awesome course "${courseData?.title || 'Auto Ads Solution'}". Join here: ${link}`;

                  window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');

                }}

                className="w-full bg-[#25D366] hover:bg-[#20ba5a] text-white font-bold text-xs h-10 rounded-xl shadow-md gap-2"

              >

                <MessageCircle className="w-4 h-4" />

                <span>Share on WhatsApp</span>

              </Button>



              {/* Stats Cards */}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">

                <div className="bg-slate-50/80 border border-slate-100 rounded-xl p-3 text-center">

                  <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Clicks</p>

                  <p className="text-xl font-bold text-slate-900 mt-1">{affiliateStats.clicks_count || 0}</p>

                </div>

                <div className="bg-slate-50/80 border border-slate-100 rounded-xl p-3 text-center">

                  <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Referrals</p>

                  <p className="text-xl font-bold text-emerald-400 mt-1">{affiliateStats.conversions_count || 0}</p>

                </div>

                <div className="bg-slate-50/80 border border-slate-100 rounded-xl p-3 text-center">

                  <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Earned</p>

                  <p className="text-xl font-bold text-amber-400 mt-1">Γé╣{affiliateStats.total_earned || 0}</p>

                </div>

                <div className="bg-slate-50/80 border border-slate-100 rounded-xl p-3 text-center">

                  <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Pending</p>

                  <p className="text-xl font-bold text-teal-400 mt-1">Γé╣{affiliateStats.pending_amount || 0}</p>

                </div>

              </div>



              {/* UPI ID Payout status */}

              <div className="bg-slate-100/40 border border-slate-100 rounded-xl p-3 flex items-center justify-between text-xs">

                <div className="flex items-center gap-2">

                  <span className="text-slate-500">Payout UPI ID:</span>

                  <span className="font-mono text-slate-200 font-semibold">{affiliateStats.payout_upi || "Not registered"}</span>

                </div>

                <Badge variant="outline" className="text-[10px] border-emerald-500/30 text-emerald-400">

                  Auto-Tracked

                </Badge>

              </div>

            </div>

          )}



          <DialogFooter className="pt-2 border-t border-slate-100">

            <Button

              variant="outline"

              onClick={() => setIsAffiliateModalOpen(false)}

              className="border-slate-200 text-slate-600 hover:bg-slate-50 text-xs h-9 px-4 rounded-xl w-full sm:w-auto"

            >

              Close

            </Button>

          </DialogFooter>

        </DialogContent>

      </Dialog>



          {/* Floating AI Doubt Assistant Summoner Button */}

      <div className="fixed bottom-6 right-6 z-40">

        <button

          type="button"

          onClick={() => {

            setIsAiDoubtFullScreen(true);

          }}

          className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white font-bold text-xs shadow-2xl shadow-indigo-500/40 hover:scale-105 active:scale-95 transition-all border border-indigo-400/30 cursor-pointer"

        >

          <Bot className="w-4 h-4 animate-bounce" />

          <span>Ask AI Doubt</span>

          <span className="w-2 h-2 rounded-full bg-emerald-400" />

        </button>

      </div>





      {/* Left Navigation Drawer / Slide-over Menu */}

      <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>

        <SheetContent side="left" className="w-[85vw] sm:max-w-md bg-white border-r border-slate-200 text-slate-900 p-0 flex flex-col z-[1001]">

          <SheetTitle className="sr-only">Course Menu</SheetTitle>
          {/* Header */}

          <div className="p-4 border-b border-slate-200 bg-slate-50/60 flex items-center justify-between">

            <div className="flex items-center gap-3">

              <span className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold ring-1 ring-emerald-500/30">

                <Menu className="w-5 h-5" />

              </span>

              <div className="min-w-0">

                <h3 className="font-bold text-sm text-slate-900 truncate max-w-[220px]">

                  {courseData.title}

                </h3>

                

              </div>

            </div>

          </div>



          

          {/* Quick Action Navigation Grid */}

          <div className="p-4 border-b border-slate-200 space-y-3 bg-white">

            <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">

              Classroom Tools & Tabs

            </p>

            {/* Mobile Enroll Button for Paid Courses */}
            {courseData?.pricing_type !== "free" && !isEnrolled && (
              <button
                type="button"
                onClick={() => {
                  setIsCheckoutModalOpen(true);
                  setIsMobileMenuOpen(false);
                }}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md font-bold text-xs"
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  <span>Enroll & Unlock Full Course</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="bg-white/20 px-2 py-0.5 rounded text-[11px]">₹{effectivePrice}</span>
                  {hasDiscount && originalPrice && (
                    <span className="text-[10px] text-white/70 line-through">₹{originalPrice}</span>
                  )}
                </div>
              </button>
            )}

            {/* Refer & Earn - moved from top bar */}

            <button

              type="button"

              onClick={() => {

                handleOpenAffiliate();

                setIsMobileMenuOpen(false);

              }}

              className="w-full flex items-center gap-3 p-3 rounded-xl border border-emerald-500/30 bg-emerald-500/5 hover:bg-emerald-500/10 text-emerald-600 transition-all"

            >

              <Share2 className="w-5 h-5 text-emerald-500 shrink-0" />

              <div className="text-left">

                <p className="text-sm font-bold">Refer & Earn</p>

                <p className="text-[11px] text-emerald-500/80">Share & earn commissions</p>

              </div>

            </button>

            <div className="grid grid-cols-2 gap-2">

              <button

                type="button"

                onClick={() => {

                  setIsAiDoubtFullScreen(true);

                  setIsMobileMenuOpen(false);

                }}

                className={`p-3 rounded-xl border text-left transition-all flex flex-col gap-1.5 cursor-pointer ${

                  activePlayerTab === "ai-doubt"

                    ? "bg-indigo-500/20 border-indigo-500/50 text-indigo-300"

                    : "bg-white/[0.03] border-slate-200 text-slate-600 hover:bg-white/[0.07]"

                }`}

              >

                <div className="flex items-center justify-between">

                  <Bot className="w-4 h-4 text-indigo-400" />

                  <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />

                </div>

                <span className="text-xs font-bold text-slate-900">AI Doubt Assistant</span>

                <span className="text-[10px] text-slate-500">Instant AI answers</span>

              </button>



              <button

                type="button"

                onClick={() => {

                  setActivePlayerTab("community");

                  setIsMobileMenuOpen(false);

                  const el = document.getElementById("player-tabs-section");

                  if (el) el.scrollIntoView({ behavior: "smooth" });

                }}

                className={`p-3 rounded-xl border text-left transition-all flex flex-col gap-1.5 cursor-pointer ${

                  activePlayerTab === "community"

                    ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-300"

                    : "bg-white/[0.03] border-slate-200 text-slate-600 hover:bg-white/[0.07]"

                }`}

              >

                <div className="flex items-center justify-between">

                  <Users className="w-4 h-4 text-emerald-400" />

                </div>

                <span className="text-xs font-bold text-slate-900">Community & Doubts</span>

                <span className="text-[10px] text-slate-500">Student discussions</span>

              </button>



              <button

                type="button"

                onClick={() => {

                  setActivePlayerTab("notes");

                  setIsMobileMenuOpen(false);

                  const el = document.getElementById("player-tabs-section");

                  if (el) el.scrollIntoView({ behavior: "smooth" });

                }}

                className={`p-3 rounded-xl border text-left transition-all flex flex-col gap-1.5 cursor-pointer ${

                  activePlayerTab === "notes"

                    ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-300"

                    : "bg-white/[0.03] border-slate-200 text-slate-600 hover:bg-white/[0.07]"

                }`}

              >

                <div className="flex items-center justify-between">

                  <FileText className="w-4 h-4 text-emerald-400" />

                </div>

                <span className="text-xs font-bold text-slate-900">Lesson Notes</span>

                <span className="text-[10px] text-slate-500">Resources & notes</span>

              </button>



              <button

                type="button"

                onClick={() => {

                  setActivePlayerTab("support");

                  setIsMobileMenuOpen(false);

                  const el = document.getElementById("player-tabs-section");

                  if (el) el.scrollIntoView({ behavior: "smooth" });

                }}

                className={`p-3 rounded-xl border text-left transition-all flex flex-col gap-1.5 cursor-pointer ${

                  activePlayerTab === "support"

                    ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-300"

                    : "bg-white/[0.03] border-slate-200 text-slate-600 hover:bg-white/[0.07]"

                }`}

              >

                <div className="flex items-center justify-between">

                  <MessageCircle className="w-4 h-4 text-emerald-400" />

                </div>

                <span className="text-xs font-bold text-slate-900">WhatsApp Help</span>

                <span className="text-[10px] text-slate-500">Direct tutor support</span>

              </button>

            </div>

          </div>



          {/* Curriculum Syllabus list inside drawer */}

          <div className="flex-1 overflow-y-auto p-4 space-y-4">

            <div className="flex items-center justify-between">

              <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">

                Lessons & Curriculum ({allLessons.length})

              </p>

              <span className="text-xs font-semibold text-emerald-400">

                {progressPercent}% Complete

              </span>

            </div>



            <div className="space-y-3">

              {sections.map((section: any, sIdx: number) => {

                const lessons = section.lessons || [];

                return (

                  <div key={`drawer-sec-${section._id || sIdx}`} className="bg-white/[0.02] border border-slate-100 rounded-xl p-2.5">

                    <div className="text-xs font-bold text-slate-600 mb-2 flex items-center justify-between">

                      <span className="truncate">Mod {sIdx + 1}: {section.title}</span>

                      <span className="text-[10px] text-slate-500 shrink-0">{lessons.length}</span>

                    </div>



                    <div className="space-y-1">

                      {lessons.map((lesson: any, lIdx: number) => {

                        const lId = lesson._id || lesson.id;

                        const isActive = currentLesson && (currentLesson._id || currentLesson.id) === lId;

                        const isCompleted = completedLessonIds.includes(lId);



                        return (

                          <div

                            key={`drawer-les-${lId}`}

                            onClick={() => {

                              setSelectedWebinar(null);

                              setCurrentLesson(lesson);

                              setIsMobileMenuOpen(false);

                            }}

                            className={`flex items-center justify-between p-2 rounded-lg cursor-pointer text-xs transition-all ${

                              isActive

                                ? "bg-emerald-500 text-white font-bold"

                                : "hover:bg-slate-50 text-slate-600"

                            }`}

                          >

                            <div className="flex items-center gap-2 truncate">

                              {isCompleted ? (

                                <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${isActive ? "text-slate-900" : "text-emerald-400"}`} />

                              ) : (

                                <Circle className={`w-3.5 h-3.5 shrink-0 ${isActive ? "text-slate-900/60" : "text-slate-600"}`} />

                              )}

                              <span className="truncate">{lIdx + 1}. {lesson.title}</span>

                            </div>

                          </div>

                        );

                      })}

                    </div>

                  </div>

                );

              })}

            </div>

          </div>



          {/* Drawer Footer Actions */}

          <div className="p-4 border-t border-slate-200 bg-slate-50/80 flex items-center justify-between gap-3">

            <button

              type="button"

              onClick={() => {

                setViewMode("welcome");

                setIsMobileMenuOpen(false);

              }}

              className="text-xs text-slate-500 hover:text-emerald-600 flex items-center gap-1.5 font-medium transition-colors cursor-pointer"

              title="Back to Course Overview"

            >

              <ArrowLeft className="w-3.5 h-3.5" />

              <span>Back to Home</span>

            </button>

            <Button

              size="sm"

              variant="outline"

              onClick={() => setIsMobileMenuOpen(false)}

              className="text-xs border-slate-200 text-slate-600 hover:bg-slate-100 h-8 rounded-lg"

            >

              Close Menu

            </Button>

          </div>

        </SheetContent>

      </Sheet>



    </div>

  );

}


