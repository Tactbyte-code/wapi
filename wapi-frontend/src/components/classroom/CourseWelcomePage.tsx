/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Menu,
  Play,
  CheckCircle2,
  Lock,
  ChevronDown,
  ChevronRight,
  Award,
  MessageCircle,
  Clock,
  BookOpen,
  Share2,
  LogIn,
  LogOut,
  Bot,
  Circle,
  Sparkles,
  Users,
  ShieldCheck,
  Check,
  Video,
  FileText,
  HelpCircle,
  ArrowRight,
  Star,
  Smartphone,
  Layers,
  GraduationCap,
  CreditCard,
  QrCode,
  X
} from "lucide-react";
import { Button } from "@/src/elements/ui/button";
import { Badge } from "@/src/elements/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/src/elements/ui/dialog";
import { toast } from "sonner";

export interface CourseWelcomePageProps {
  courseData: any;
  sections: any[];
  isEnrolled: boolean;
  studentToken: string | null;
  studentProfile: any;
  onEnterClassroom: () => void;
  onOpenAuth: () => void;
  onOpenCheckout: (mode?: "upi" | "gateway") => void;
  onEnrollFree: () => void;
  isEnrollingFree?: boolean;
  onOpenAffiliate?: () => void;
  onOpenTab?: (tab: "notes" | "ai-doubt" | "community" | "support") => void;
  onSelectLesson?: (lesson: any) => void;
  onLogout?: () => void;
}

export default function CourseWelcomePage({
  courseData,
  sections = [],
  isEnrolled,
  studentToken,
  studentProfile,
  onEnterClassroom,
  onOpenAuth,
  onOpenCheckout,
  onEnrollFree,
  isEnrollingFree = false,
  onOpenAffiliate,
  onOpenTab,
  onSelectLesson,
  onLogout,
}: CourseWelcomePageProps) {
  // Accordion open/close state for modules (sections)
  const [openSections, setOpenSections] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    sections.forEach((s, idx) => {
      initial[s.id || s._id || idx] = idx < 2;
    });
    return initial;
  });

  // State for preview video modal
  const [previewLesson, setPreviewLesson] = useState<any | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);

  // Toggle single section
  const toggleSection = (id: string) => {
    setOpenSections((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // Expand / Collapse all
  const toggleAllSections = () => {
    const allOpen = sections.every((s, idx) => openSections[s.id || s._id || idx]);
    const updated: Record<string, boolean> = {};
    sections.forEach((s, idx) => {
      updated[s.id || s._id || idx] = !allOpen;
    });
    setOpenSections(updated);
  };

  // Calculations for curriculum statistics
  const totalLessons = useMemo(() => {
    return sections.reduce((sum, s) => sum + (s.lessons?.length || 0), 0);
  }, [sections]);

  const totalMinutes = useMemo(() => {
    return sections.reduce((sum, s) => {
      const secMinutes = (s.lessons || []).reduce((lSum: number, l: any) => lSum + (l.duration || 10), 0);
      return sum + secMinutes;
    }, 0);
  }, [sections]);

  const formattedDuration = useMemo(() => {
    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    if (hours > 0 && mins > 0) return `${hours} hrs ${mins} mins`;
    if (hours > 0) return `${hours} hrs`;
    return `${mins} mins`;
  }, [totalMinutes]);

  // Find first free preview lesson for hero video preview
  const firstPreviewLesson = useMemo(() => {
    for (const s of sections) {
      const found = (s.lessons || []).find((l: any) => l.is_free_preview && l.video_url);
      if (found) return found;
    }
    return null;
  }, [sections]);

  const basePrice = Number(courseData?.price || 0);
  const discountPrice = Number(courseData?.discount_price || 0);
  const isFreeCourse = courseData?.pricing_type === "free" || (basePrice === 0 && discountPrice === 0);
  const hasDiscount = discountPrice > 0 && basePrice > 0 && discountPrice < basePrice;
  const effectivePrice = (discountPrice > 0) ? discountPrice : basePrice;
  const originalPrice = hasDiscount ? basePrice : null;
  const discountPercent = (hasDiscount && basePrice > 0) ? Math.round(((basePrice - discountPrice) / basePrice) * 100) : 0;

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Course link copied to clipboard!");
    }
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-emerald-500 selection:text-white">
      {/* Top Navigation Bar - Bright Theme */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 sm:gap-3.5">
            {/* Hamburger 3-Line Menu Button */}
            <button
              type="button"
              onClick={() => setIsMenuOpen(true)}
              className="p-2 sm:p-2.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-slate-700 hover:text-emerald-700 shadow-xs transition-all cursor-pointer flex items-center justify-center group"
              title="Open Course Menu"
              aria-label="Open Course Menu"
            >
              <Menu className="w-5 h-5 group-hover:scale-110 transition-transform" />
            </button>

            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 font-bold shrink-0">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="text-xs uppercase tracking-widest text-emerald-700 font-bold block">
                  Auto Ads Solution
                </span>
                <span className="text-sm font-bold text-slate-900 truncate max-w-[170px] sm:max-w-xs block">
                  {courseData?.title || "Masterclass"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={handleCopyLink}
              title="Share Course"
              className="p-2 sm:px-3 sm:py-1.5 rounded-lg border border-slate-200 hover:border-slate-300 bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Share2 className="w-4 h-4 text-slate-600" />
              <span className="hidden sm:inline">Share</span>
            </button>

            {isEnrolled ? (
              <div className="flex items-center gap-2">
                <span className="hidden md:inline-flex items-center gap-1 text-xs text-emerald-700 font-semibold bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Enrolled Active</span>
                </span>
                <Button
                  onClick={onEnterClassroom}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm h-10 px-4 sm:px-5 rounded-xl shadow-md shadow-emerald-600/20 gap-2"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Enter Classroom</span>
                </Button>
                {onLogout && (
                  <Button
                    variant="ghost"
                    onClick={onLogout}
                    className="text-xs text-slate-600 hover:text-rose-600 hover:bg-rose-50 h-9 px-2.5 rounded-lg font-medium"
                    title="Log Out Student"
                  >
                    <LogOut className="w-4 h-4" />
                  </Button>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2 sm:gap-2.5">
                <Button
                  variant="outline"
                  onClick={onOpenAuth}
                  className="border-emerald-600/40 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800 h-9 sm:h-10 px-3.5 sm:px-4 rounded-xl font-bold text-xs shadow-xs gap-1.5"
                >
                  <LogIn className="w-4 h-4 text-emerald-600" />
                  <span>Student Login</span>
                </Button>
                {isFreeCourse ? (
                  <Button
                    onClick={onEnrollFree}
                    disabled={isEnrollingFree}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm h-9 sm:h-10 px-4 rounded-xl shadow-md gap-1.5"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>{isEnrollingFree ? "Enrolling..." : "Enroll Free"}</span>
                  </Button>
                ) : (
                  <Button
                    onClick={() => onOpenCheckout("upi")}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm h-9 sm:h-10 px-3.5 sm:px-4 rounded-xl shadow-md shadow-emerald-600/20 gap-1.5"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Enroll • ₹{effectivePrice}</span>
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section - Bright Gradient */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-slate-50 to-slate-100/70 py-10 sm:py-16 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Column: Course Details */}
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs px-3 py-1 font-bold uppercase tracking-wider">
                  {courseData?.category || "Professional Masterclass"}
                </Badge>
                <Badge className="bg-slate-100 text-slate-700 border border-slate-200 text-xs px-2.5 py-0.5 font-semibold">
                  {courseData?.level ? courseData.level.replace("_", " ").toUpperCase() : "ALL LEVELS"}
                </Badge>
                <span className="flex items-center gap-1 text-xs text-amber-600 font-semibold bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                  <span>4.9 (Top Rated)</span>
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
                {courseData?.title}
              </h1>

              {courseData?.subtitle && (
                <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-normal">
                  {courseData.subtitle}
                </p>
              )}

              {/* Key Features Chips */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-white border border-slate-200 shadow-xs">
                  <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div className="text-xs">
                    <span className="text-slate-500 block text-[10px]">Total Duration</span>
                    <strong className="text-slate-900 font-bold">{formattedDuration}</strong>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-white border border-slate-200 shadow-xs">
                  <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <div className="text-xs">
                    <span className="text-slate-500 block text-[10px]">Curriculum</span>
                    <strong className="text-slate-900 font-bold">{sections.length} Modules • {totalLessons} Lessons</strong>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-white border border-slate-200 shadow-xs">
                  <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                    <Award className="w-4 h-4" />
                  </div>
                  <div className="text-xs">
                    <span className="text-slate-500 block text-[10px]">Certification</span>
                    <strong className="text-slate-900 font-bold">Official Certificate</strong>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-white border border-slate-200 shadow-xs">
                  <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                    <MessageCircle className="w-4 h-4" />
                  </div>
                  <div className="text-xs">
                    <span className="text-slate-500 block text-[10px]">Support</span>
                    <strong className="text-slate-900 font-bold">WhatsApp Community</strong>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-white border border-slate-200 shadow-xs">
                  <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <Smartphone className="w-4 h-4" />
                  </div>
                  <div className="text-xs">
                    <span className="text-slate-500 block text-[10px]">Access</span>
                    <strong className="text-slate-900 font-bold">Mobile & Laptop</strong>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-white border border-slate-200 shadow-xs">
                  <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div className="text-xs">
                    <span className="text-slate-500 block text-[10px]">Validity</span>
                    <strong className="text-slate-900 font-bold">Lifetime Access</strong>
                  </div>
                </div>
              </div>

              {/* Instructor snippet */}
              {courseData?.instructor?.name && (
                <div className="flex items-center gap-3 pt-2">
                  <div className="w-10 h-10 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center text-sm shadow">
                    {courseData.instructor.name.charAt(0)}
                  </div>
                  <div className="text-xs">
                    <span className="text-slate-500 block">Course Instructor</span>
                    <strong className="text-slate-900 font-bold">{courseData.instructor.name}</strong>
                  </div>
                </div>
              )}

              {/* Hero CTA Box */}
              <div className="pt-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
                {isEnrolled ? (
                  <Button
                    onClick={onEnterClassroom}
                    className="h-14 px-8 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-base rounded-2xl shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2 transition-transform hover:scale-[1.02]"
                  >
                    <span>Get Started</span>
                    <ArrowRight className="w-5 h-5" />
                  </Button>
                ) : isFreeCourse ? (
                  <Button
                    onClick={onEnrollFree}
                    disabled={isEnrollingFree}
                    className="h-14 px-8 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-base rounded-2xl shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2 transition-transform hover:scale-[1.02]"
                  >
                    <Sparkles className="w-5 h-5" />
                    <span>{isEnrollingFree ? "Activating Course..." : "Enroll for Free — Start Learning Now"}</span>
                  </Button>
                ) : (
                  <Button
                    onClick={() => onOpenCheckout("upi")}
                    className="h-14 px-8 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-base rounded-2xl shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2 transition-transform hover:scale-[1.02]"
                  >
                    <Sparkles className="w-5 h-5" />
                    <span>Enroll Now • ₹{effectivePrice}</span>
                  </Button>
                )}

                {firstPreviewLesson && (
                  <Button
                    variant="outline"
                    onClick={() => setPreviewLesson(firstPreviewLesson)}
                    className="h-14 px-6 border-slate-300 hover:border-slate-400 bg-white text-slate-800 font-semibold rounded-2xl gap-2 text-sm shadow-xs"
                  >
                    <Play className="w-4 h-4 text-emerald-600 fill-emerald-600" />
                    <span>Watch Free Preview</span>
                  </Button>
                )}

                {!isEnrolled && (
                  <Button
                    variant="outline"
                    onClick={onOpenAuth}
                    className="h-14 px-6 border-emerald-500/30 bg-emerald-50/50 hover:bg-emerald-100/60 text-emerald-800 font-bold rounded-2xl gap-2 text-sm shadow-xs"
                  >
                    <LogIn className="w-4 h-4 text-emerald-600" />
                    <span>Already Enrolled? Student Login</span>
                  </Button>
                )}
              </div>

              {!isEnrolled && (
                <p className="text-xs text-slate-500 flex items-center gap-2 pt-1 font-medium">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Instant WhatsApp Access Delivery • Zero Hidden Fees • Lifetime Updates</span>
                </p>
              )}
            </div>

            {/* Right Column: Course Card / Video Preview */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
                {/* Media Thumbnail / Trailer */}
                <div className="relative aspect-video w-full bg-slate-100 overflow-hidden group">
                  {courseData?.thumbnail ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={courseData.thumbnail}
                      alt={courseData?.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-emerald-100 via-slate-50 to-teal-100 p-6 text-center">
                      <GraduationCap className="w-14 h-14 text-emerald-600 mb-2" />
                      <span className="text-sm font-bold text-slate-800">{courseData?.title}</span>
                    </div>
                  )}

                  {firstPreviewLesson && (
                    <button
                      type="button"
                      onClick={() => setPreviewLesson(firstPreviewLesson)}
                      className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/40 hover:bg-slate-900/30 transition-all cursor-pointer group"
                    >
                      <div className="w-16 h-16 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform">
                        <Play className="w-7 h-7 fill-white ml-1" />
                      </div>
                      <span className="mt-3 text-xs font-bold text-slate-900 bg-white/95 px-3 py-1 rounded-full border border-slate-200 shadow-md">
                        Watch Free Sample Lesson
                      </span>
                    </button>
                  )}
                </div>

                {/* Card Pricing & Features Body */}
                <div className="p-6 sm:p-7 space-y-5">
                  {isEnrolled ? (
                    <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200/80 text-center space-y-1">
                      <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>Access Unlocked • Ready to Learn</span>
                      </div>
                      <p className="text-[11px] text-emerald-800/80 font-medium">
                        You are successfully enrolled in this course with lifetime access.
                      </p>
                    </div>
                  ) : (
                    <div className="flex items-baseline justify-between">
                      <div>
                        <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold block">
                          Course Investment
                        </span>
                        <div className="flex items-baseline gap-2 mt-0.5">
                          <span className="text-3xl sm:text-4xl font-extrabold text-slate-900">
                            {isFreeCourse ? "FREE" : `₹${effectivePrice}`}
                          </span>
                          {!isFreeCourse && hasDiscount && originalPrice && (
                            <span className="text-sm sm:text-base text-slate-400 line-through font-semibold">
                              ₹{originalPrice}
                            </span>
                          )}
                        </div>
                      </div>
                      {!isFreeCourse && hasDiscount && (
                        <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs px-2.5 py-1 font-bold">
                          {discountPercent}% OFF
                        </Badge>
                      )}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="space-y-2.5">
                    {isEnrolled ? (
                      <Button
                        onClick={onEnterClassroom}
                        className="w-full h-12 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md gap-2 text-sm"
                      >
                        <GraduationCap className="w-4 h-4" />
                        <span>Get Started</span>
                      </Button>
                    ) : isFreeCourse ? (
                      <Button
                        onClick={onEnrollFree}
                        disabled={isEnrollingFree}
                        className="w-full h-12 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md gap-2 text-sm"
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>{isEnrollingFree ? "Enrolling..." : "Enroll for Free"}</span>
                      </Button>
                    ) : (
                      <div className="space-y-2">
                        <Button
                          onClick={() => onOpenCheckout("upi")}
                          className="w-full h-12 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md shadow-emerald-600/20 gap-2 text-sm"
                        >
                          <QrCode className="w-4 h-4" />
                          <span>Instant UPI / Tap-to-Pay • ₹{effectivePrice}</span>
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => onOpenCheckout("gateway")}
                          className="w-full h-10 border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl gap-2 shadow-xs"
                        >
                          <CreditCard className="w-3.5 h-3.5 text-teal-600" />
                          <span>Pay via Card / Netbanking / Razorpay</span>
                        </Button>

                        <div className="pt-2 text-center">
                          <button
                            type="button"
                            onClick={onOpenAuth}
                            className="text-xs font-bold text-emerald-700 hover:text-emerald-800 hover:underline flex items-center justify-center gap-1.5 w-full py-1 cursor-pointer"
                          >
                            <LogIn className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Enrolled by Admin / Paid? Click Here to Login</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* What is included checklist */}
                  <div className="pt-2 border-t border-slate-200 space-y-2.5">
                    <p className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                      This masterclass includes:
                    </p>
                    <ul className="space-y-2 text-xs text-slate-600">
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span><strong className="text-slate-800">{formattedDuration}</strong> of step-by-step video lessons</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span><strong className="text-slate-800">{sections.length} Comprehensive Modules</strong> ({totalLessons} lessons)</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>Official <strong className="text-slate-800">Verified Certificate</strong> of completion</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span><strong className="text-slate-800">24/7 AI Tutor</strong> & WhatsApp Community support</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>Full lifetime access with future course updates</span>
                      </li>
                    </ul>
                  </div>

                  {/* UPI ID preview pill */}
                  {courseData?.upi_id && (
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <QrCode className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span className="text-slate-500 text-[11px]">Direct UPI ID:</span>
                      </div>
                      <span className="font-mono text-emerald-700 font-bold text-[11px] truncate max-w-[150px]">
                        {courseData.upi_id}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content: Description & Dynamic Modules Curriculum (For Enrolled Students, keep page clean & focused) */}
      {!isEnrolled ? (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 flex-1 space-y-12">
        {/* Course Description / Overview - Bright Card */}
        <section id="welcome-overview-section" className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-10 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 text-emerald-600">
            <Sparkles className="w-5 h-5" />
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Course Overview & Description</h2>
          </div>
          <div className="text-slate-700 text-sm sm:text-base leading-relaxed whitespace-pre-wrap">
            {courseData?.description || `Welcome to ${courseData?.title || 'this masterclass'}! In this course, you will learn practical step-by-step strategies, masterclasses, and hands-on skills with lifetime access and WhatsApp community support.`}
          </div>
        </section>

        {/* Dynamic Course Curriculum & Modules (Sections & Lessons) */}
        <section id="welcome-curriculum-section" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
            <div>
              <div className="flex items-center gap-2 text-emerald-600 mb-1">
                <Layers className="w-5 h-5" />
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Course Curriculum & Modules</h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-500">
                {sections.length} Modules • {totalLessons} Lessons • {formattedDuration} Total Video Content
              </p>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={toggleAllSections}
              className="border-slate-200 hover:border-slate-300 bg-white text-slate-700 hover:text-slate-900 text-xs h-9 px-3.5 rounded-xl self-start sm:self-auto shadow-xs"
            >
              {sections.every((s, idx) => openSections[s.id || s._id || idx]) ? "Collapse All Modules" : "Expand All Modules"}
            </Button>
          </div>

          {sections.length === 0 ? (
            <div className="text-center py-16 px-4 bg-white rounded-2xl border border-dashed border-slate-300">
              <BookOpen className="w-12 h-12 text-slate-400 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-800">Curriculum is being prepared</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                The instructor is finalizing the lesson videos and modules for this masterclass. Check back shortly!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {sections.map((section: any, sIdx: number) => {
                const sId = section.id || section._id || sIdx;
                const isOpen = !!openSections[sId];
                const sLessons = section.lessons || [];
                const sMinutes = sLessons.reduce((sum: number, l: any) => sum + (l.duration || 10), 0);

                return (
                  <div
                    key={sId}
                    className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs transition-all duration-200"
                  >
                    {/* Module Accordion Header */}
                    <button
                      type="button"
                      onClick={() => toggleSection(sId)}
                      className="w-full flex items-center justify-between p-4 sm:p-5 text-left bg-white hover:bg-slate-50/80 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0 pr-4">
                        <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center font-bold text-xs shrink-0">
                          {sIdx + 1}
                        </div>
                        <div className="min-w-0">
                          <span className="text-[10px] sm:text-xs font-bold text-emerald-700 uppercase tracking-wider block">
                            Module {sIdx + 1}
                          </span>
                          <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                            {section.title}
                          </h3>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-xs text-slate-500 hidden sm:inline">
                          {sLessons.length} {sLessons.length === 1 ? "lesson" : "lessons"} • {sMinutes} mins
                        </span>
                        <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600">
                          {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                        </div>
                      </div>
                    </button>

                    {/* Module Lessons List */}
                    {isOpen && (
                      <div className="divide-y divide-slate-100 bg-slate-50/60 border-t border-slate-100">
                        {sLessons.length === 0 ? (
                          <div className="p-4 text-center text-xs text-slate-500">
                            Lessons in this module will appear here once published.
                          </div>
                        ) : (
                          sLessons.map((lesson: any, lIdx: number) => {
                            const isPreview = lesson.is_free_preview;
                            const isQuiz = lesson.content_type === "quiz";
                            const isArticle = lesson.content_type === "article";

                            return (
                              <div
                                key={lesson.id || lesson._id || lIdx}
                                className="p-3.5 sm:p-4.5 flex items-center justify-between gap-3 hover:bg-slate-100/60 transition-colors"
                              >
                                <div className="flex items-center gap-3 min-w-0 flex-1">
                                  <div className="w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-600 shrink-0 shadow-xs">
                                    {isQuiz ? (
                                      <HelpCircle className="w-3.5 h-3.5 text-amber-500" />
                                    ) : isArticle ? (
                                      <FileText className="w-3.5 h-3.5 text-blue-500" />
                                    ) : (
                                      <Video className="w-3.5 h-3.5 text-emerald-600" />
                                    )}
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2">
                                      <span className="text-xs sm:text-sm font-semibold text-slate-800 truncate">
                                        {lesson.title}
                                      </span>
                                      {isPreview && (
                                        <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] px-1.5 py-0 shrink-0 font-bold">
                                          Free Preview
                                        </Badge>
                                      )}
                                    </div>
                                    <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                                      <span>{isQuiz ? "Quiz Assessment" : isArticle ? "Article Note" : "Video Lesson"}</span>
                                      <span>•</span>
                                      <span>{lesson.duration || 10} mins</span>
                                    </div>
                                  </div>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                  {isPreview ? (
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      onClick={() => setPreviewLesson(lesson)}
                                      className="h-8 px-2.5 text-xs text-emerald-700 hover:text-emerald-800 hover:bg-emerald-50 rounded-lg gap-1.5 font-bold border border-emerald-200 bg-white"
                                    >
                                      <Play className="w-3 h-3 fill-emerald-600 text-emerald-600" />
                                      <span>Preview</span>
                                    </Button>
                                  ) : isEnrolled ? (
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      onClick={onEnterClassroom}
                                      className="h-8 px-2 text-xs text-slate-600 hover:text-slate-900"
                                    >
                                      <Play className="w-3 h-3 text-slate-600" />
                                    </Button>
                                  ) : (
                                    <div className="flex items-center gap-1 text-[11px] text-slate-500 px-2 py-1 rounded bg-slate-100 border border-slate-200 font-medium">
                                      <Lock className="w-3 h-3 text-slate-400" />
                                      <span className="hidden sm:inline">Locked</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Certificate & Community Showcase - Bright */}
        <section id="welcome-certificate-section" className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/90 shadow-xs relative overflow-hidden">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4 border border-amber-200">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">Verified Course Certificate</h3>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Upon completing all lessons and passing the interactive quizzes, you will receive an official verifiable digital certificate to showcase on LinkedIn and your resume.
            </p>
            <div className="flex items-center gap-2 text-xs text-amber-700 font-bold">
              <CheckCircle2 className="w-4 h-4 text-amber-600" />
              <span>Instant Download & Sharable Verification Link</span>
            </div>
          </div>

          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/90 shadow-xs relative overflow-hidden">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4 border border-emerald-200">
              <MessageCircle className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">WhatsApp Classroom & AI Bot</h3>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Get instant answers to any doubt 24/7 with our AI Classroom Assistant, plus join an exclusive WhatsApp peer community of fellow learners and masterclass creators.
            </p>
            <div className="flex items-center gap-2 text-xs text-emerald-700 font-bold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Direct WhatsApp Mentorship & Discussion Forums</span>
            </div>
          </div>
        </section>

        {/* FAQ Section - Bright */}
        <section id="welcome-faq-section" className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-10 shadow-xs space-y-6">
          <div className="flex items-center gap-2 text-emerald-600">
            <HelpCircle className="w-5 h-5" />
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Frequently Asked Questions</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            <div className="space-y-1.5 p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
              <h4 className="font-bold text-slate-900">How do I access the course after payment?</h4>
              <p className="text-slate-600 text-xs leading-relaxed">
                Immediately after completing enrollment, you get instant access inside the classroom portal and access details sent right to your WhatsApp number.
              </p>
            </div>

            <div className="space-y-1.5 p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
              <h4 className="font-bold text-slate-900">Can I watch lessons on my mobile phone?</h4>
              <p className="text-slate-600 text-xs leading-relaxed">
                Yes! The entire classroom is 100% mobile responsive and can also be installed as a Progressive Web App (PWA) with 1 tap.
              </p>
            </div>

            <div className="space-y-1.5 p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
              <h4 className="font-bold text-slate-900">How long do I have access to this course?</h4>
              <p className="text-slate-600 text-xs leading-relaxed">
                You receive full lifetime access, including all future bonus lessons and updates added to the course curriculum.
              </p>
            </div>

            <div className="space-y-1.5 p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
              <h4 className="font-bold text-slate-900">What payment methods are supported?</h4>
              <p className="text-slate-600 text-xs leading-relaxed">
                You can pay using any UPI App (Google Pay, PhonePe, Paytm, BHIM) via dynamic QR code or use Debit/Credit cards and Netbanking.
              </p>
            </div>
          </div>
        </section>
      </main>
      ) : (
        <div className="py-6 sm:py-10 text-center">
          <div className="max-w-md mx-auto px-4">
            <Button
              onClick={onEnterClassroom}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm h-12 rounded-2xl shadow-lg shadow-emerald-600/25 gap-2"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Continue Learning • Enter Classroom</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Floating Bottom Bar on Mobile - Bright */}
      <div className="sticky bottom-0 z-40 lg:hidden bg-white/95 backdrop-blur-md border-t border-slate-200 p-3.5 shadow-lg">
        <div className="max-w-md mx-auto flex items-center justify-between gap-3">
          {!isEnrolled ? (
            <div>
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-semibold">Price</span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-lg font-extrabold text-slate-900">
                  {isFreeCourse ? "FREE" : `₹${effectivePrice}`}
                </span>
                {!isFreeCourse && hasDiscount && originalPrice && (
                  <span className="text-xs text-slate-400 line-through font-semibold">
                    ₹{originalPrice}
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div>
              <span className="text-[10px] text-emerald-700 uppercase tracking-wider block font-bold">Enrolled</span>
              <span className="text-sm font-extrabold text-slate-900">Access Active</span>
            </div>
          )}

          {isEnrolled ? (
            <Button
              onClick={onEnterClassroom}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold h-11 px-5 rounded-xl shadow-md text-xs gap-1.5 flex-1"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          ) : isFreeCourse ? (
            <Button
              onClick={onEnrollFree}
              disabled={isEnrollingFree}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold h-11 px-5 rounded-xl shadow-md text-xs gap-1.5 flex-1"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isEnrollingFree ? "Enrolling..." : "Enroll Free"}</span>
            </Button>
          ) : (
            <div className="flex items-center gap-2 flex-1">
              <Button
                variant="outline"
                onClick={onOpenAuth}
                className="border-emerald-600/40 text-emerald-700 hover:bg-emerald-50 h-11 px-3.5 rounded-xl text-xs font-bold gap-1"
              >
                <LogIn className="w-3.5 h-3.5 text-emerald-600" />
                <span>Login</span>
              </Button>
              <Button
                onClick={() => onOpenCheckout("upi")}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold h-11 px-4 rounded-xl shadow-md text-xs gap-1.5 flex-1"
              >
                <Sparkles className="w-4 h-4" />
                <span>Enroll • ₹{effectivePrice}</span>
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Lesson Free Preview Video Modal */}
      <Dialog open={!!previewLesson} onOpenChange={(open) => !open && setPreviewLesson(null)}>
        <DialogContent className="sm:max-w-[720px] bg-white text-slate-900 border-slate-200 p-0 overflow-hidden rounded-2xl shadow-2xl">
          <DialogHeader className="p-4 sm:p-5 border-b border-slate-200 flex flex-row items-center justify-between">
            <div>
              <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">
                Free Lesson Sample
              </span>
              <DialogTitle className="text-base font-bold text-slate-900">
                {previewLesson?.title}
              </DialogTitle>
            </div>
            <button
              type="button"
              onClick={() => setPreviewLesson(null)}
              className="text-slate-400 hover:text-slate-700 p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </DialogHeader>

          <div className="aspect-video w-full bg-slate-950 relative">
            {previewLesson?.video_url ? (
              <video
                src={previewLesson.video_url}
                controls
                autoPlay
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-slate-400">
                <Video className="w-12 h-12 mb-2 text-slate-600" />
                <p className="text-sm">Video stream not available for this preview.</p>
              </div>
            )}
          </div>

          <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
            <span className="text-xs text-slate-600">
              Enjoying this preview? Unlock the complete course today.
            </span>
            {isFreeCourse ? (
              <Button
                size="sm"
                onClick={() => {
                  setPreviewLesson(null);
                  onEnrollFree();
                }}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
              >
                Enroll Free
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={() => {
                  setPreviewLesson(null);
                  onOpenCheckout("upi");
                }}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
              >
                Enroll • ₹{effectivePrice}
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    
      {/* Slide-in Hamburger Menu Drawer */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
            onClick={() => setIsMenuOpen(false)}
          />

          {/* Drawer Content */}
          <div className="relative w-full max-w-xs sm:max-w-sm bg-white h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-left duration-250">
            {/* Drawer Header */}
            <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-600/20">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-widest text-emerald-700 leading-tight">Auto Ads Solution</h3>
                  <p className="text-xs font-bold text-slate-800 truncate max-w-[190px]">{courseData?.title || "Course Menu"}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsMenuOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Body - Scrollable */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Student Authentication Card */}
              <div className="pb-3 border-b border-slate-100">
                {isEnrolled ? (
                  <div className="bg-emerald-50 border border-emerald-200/80 rounded-2xl p-3 flex items-center justify-between">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center text-xs shadow-xs shrink-0">
                        {studentProfile?.name ? studentProfile.name.charAt(0).toUpperCase() : "S"}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">{studentProfile?.name || "Student"}</p>
                        <span className="text-[10px] font-semibold text-emerald-700 block">Enrolled Active</span>
                      </div>
                    </div>
                    {onLogout && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setIsMenuOpen(false);
                          onLogout();
                        }}
                        className="text-slate-500 hover:text-rose-600 hover:bg-rose-50 h-8 px-2 text-xs"
                      >
                        <LogOut className="w-3.5 h-3.5 mr-1" />
                        <span>Logout</span>
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3 space-y-2">
                    <p className="text-xs font-medium text-slate-600">Enrolled by Instructor or already bought?</p>
                    <Button
                      onClick={() => {
                        setIsMenuOpen(false);
                        onOpenAuth();
                      }}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs h-9 rounded-xl shadow-xs gap-1.5"
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      <span>Student Login with WhatsApp</span>
                    </Button>
                  </div>
                )}
              </div>

              {/* Classroom Tools & Tabs Header */}
              <div className="space-y-3 pb-3 border-b border-slate-100">
                <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                  Classroom Tools & Tabs
                </p>

                {/* Refer & Earn */}
                <button
                  type="button"
                  onClick={() => {
                    setIsMenuOpen(false);
                    if (onOpenAffiliate) {
                      onOpenAffiliate();
                    } else if (onOpenTab) {
                      onOpenTab("support");
                    }
                  }}
                  className="w-full flex items-center gap-3 p-3 rounded-xl border border-emerald-500/30 bg-emerald-500/5 hover:bg-emerald-500/10 text-emerald-700 transition-all cursor-pointer"
                >
                  <Share2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <div className="text-left">
                    <p className="text-sm font-bold">Refer & Earn</p>
                    <p className="text-[11px] text-emerald-600/80">Share & earn commissions</p>
                  </div>
                </button>

                {/* 2x2 Grid of Tools */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsMenuOpen(false);
                      if (onOpenTab) {
                        onOpenTab("ai-doubt");
                      } else {
                        onEnterClassroom();
                      }
                    }}
                    className="p-3 rounded-xl border border-slate-200 text-left transition-all flex flex-col gap-1.5 cursor-pointer bg-slate-50/50 hover:bg-slate-100/70"
                  >
                    <div className="flex items-center justify-between">
                      <Bot className="w-4 h-4 text-indigo-500" />
                      <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                    </div>
                    <span className="text-xs font-bold text-slate-900">AI Doubt Assistant</span>
                    <span className="text-[10px] text-slate-500">Instant AI answers</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsMenuOpen(false);
                      if (onOpenTab) {
                        onOpenTab("community");
                      } else {
                        onEnterClassroom();
                      }
                    }}
                    className="p-3 rounded-xl border border-slate-200 text-left transition-all flex flex-col gap-1.5 cursor-pointer bg-slate-50/50 hover:bg-slate-100/70"
                  >
                    <div className="flex items-center justify-between">
                      <Users className="w-4 h-4 text-emerald-600" />
                    </div>
                    <span className="text-xs font-bold text-slate-900">Community & Doubts</span>
                    <span className="text-[10px] text-slate-500">Student discussions</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsMenuOpen(false);
                      if (onOpenTab) {
                        onOpenTab("notes");
                      } else {
                        onEnterClassroom();
                      }
                    }}
                    className="p-3 rounded-xl border border-slate-200 text-left transition-all flex flex-col gap-1.5 cursor-pointer bg-slate-50/50 hover:bg-slate-100/70"
                  >
                    <div className="flex items-center justify-between">
                      <FileText className="w-4 h-4 text-emerald-600" />
                    </div>
                    <span className="text-xs font-bold text-slate-900">Lesson Notes</span>
                    <span className="text-[10px] text-slate-500">Resources & notes</span>
                  </button>

                  <a
                    href="https://wa.me/919322112245?text=Hi%2C%20I%20have%20a%20question%20about%20the%20Meta%20Ads%20Mastery%20Course"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setIsMenuOpen(false)}
                    className="p-3 rounded-xl border border-slate-200 text-left transition-all flex flex-col gap-1.5 cursor-pointer bg-slate-50/50 hover:bg-slate-100/70"
                  >
                    <div className="flex items-center justify-between">
                      <MessageCircle className="w-4 h-4 text-emerald-600" />
                    </div>
                    <span className="text-xs font-bold text-slate-900">WhatsApp Help</span>
                    <span className="text-[10px] text-slate-500">Direct tutor support</span>
                  </a>
                </div>
              </div>

              {/* Lessons & Curriculum Syllabus List */}
              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between px-1">
                  <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                    Lessons & Curriculum ({sections.reduce((acc, s) => acc + (s.lessons?.length || 0), 0)})
                  </p>
                  <Button
                    onClick={() => {
                      setIsMenuOpen(false);
                      onEnterClassroom();
                    }}
                    size="sm"
                    className="h-7 px-2.5 text-[11px] bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow-xs gap-1"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    <span>Watch Now</span>
                  </Button>
                </div>

                <div className="space-y-2.5 max-h-[350px] overflow-y-auto pr-1">
                  {sections.map((section: any, sIdx: number) => {
                    const lessons = section.lessons || [];
                    return (
                      <div key={`cwp-sec-${section._id || sIdx}`} className="bg-slate-50 border border-slate-200/80 rounded-xl p-2.5">
                        <div className="text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                          <span className="truncate">Mod {sIdx + 1}: {section.title}</span>
                          <span className="text-[10px] text-slate-500 shrink-0 font-semibold">{lessons.length}</span>
                        </div>
                        <div className="space-y-1">
                          {lessons.map((lesson: any, lIdx: number) => (
                            <div
                              key={`cwp-les-${lesson._id || lIdx}`}
                              onClick={() => {
                                setIsMenuOpen(false);
                                if (onSelectLesson) {
                                  onSelectLesson(lesson);
                                } else {
                                  onEnterClassroom();
                                }
                              }}
                              className="flex items-center justify-between p-1.5 rounded-lg hover:bg-white text-xs text-slate-600 hover:text-emerald-700 cursor-pointer transition-colors"
                            >
                              <div className="flex items-center gap-2 truncate">
                                <Circle className="w-3 h-3 text-slate-400 shrink-0" />
                                <span className="truncate">{lIdx + 1}. {lesson.title}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
            {/* Drawer Footer */}
            <div className="p-4 border-t border-slate-100 bg-slate-50/60 text-[11px] text-slate-600 text-center flex items-center justify-between">
              <span>Auto Ads Solution</span>
              <button
                type="button"
                onClick={() => setIsMenuOpen(false)}
                className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
              >
                Close Menu
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
