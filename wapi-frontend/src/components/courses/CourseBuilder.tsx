"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import CourseWebinarsTab from "./CourseWebinarsTab";
import CourseCommunityTab from "../classroom/CourseCommunityTab";





import React, { useState, useEffect } from "react";

import Link from "next/link";

import { useParams } from "next/navigation";

import { 

  ArrowLeft, 

  Plus, 

  Video, 

  FileText, 

  Trash2, 

  Edit2, 

  ExternalLink, 

  Save, 

  CheckCircle2, 

  Clock, 

  Sparkles, 

  Play, 

  Eye, 

  MessageSquare, 

  Settings, 

  Layers,

  ChevronDown,

  ChevronRight,

  ShieldCheck,

  CreditCard,
  Upload,
  FileQuestion,
  CheckCircle,
  HelpCircle,
  Users,
  DollarSign,
  Share2,
  Radio,
  Percent,
  Copy,
  Check,
  Image as ImageIcon,
  Sliders,
  Award
} from "lucide-react";

import { 

  useGetCourseByIdQuery, 

  useUpdateCourseMutation, 

  useAddSectionMutation, 

  useUpdateSectionMutation, 

  useDeleteSectionMutation,

  useAddLessonMutation,

  useUpdateLessonMutation,

  useDeleteLessonMutation 

} from "@/src/redux/api/courseApi";

import { Button } from "@/src/elements/ui/button";

import { Badge } from "@/src/elements/ui/badge";

import { Input } from "@/src/elements/ui/input";

import { Label } from "@/src/elements/ui/label";

import { Textarea } from "@/src/elements/ui/textarea";

import { Switch } from "@/src/elements/ui/switch";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/src/elements/ui/tabs";

import {

  Dialog,

  DialogContent,

  DialogHeader,

  DialogTitle,

  DialogDescription,

  DialogFooter,

} from "@/src/elements/ui/dialog";

import { toast } from "sonner";

import ConfirmModal from "@/src/shared/ConfirmModal";

import { ICourseSection, ICourseLesson } from "@/src/types/course";



interface CourseBuilderProps {

  courseId: string;

}



export default function CourseBuilder({ courseId }: CourseBuilderProps) {

  const routeParams = useParams();

  const effectiveCourseId = (courseId || (routeParams?.id as string)) || "";

  const { data: courseRes, isLoading, isFetching, error, refetch } = useGetCourseByIdQuery(effectiveCourseId, {

    skip: !effectiveCourseId

  });

  const [updateCourse, { isLoading: isUpdatingCourse }] = useUpdateCourseMutation();

  

  const [addSection, { isLoading: isAddingSection }] = useAddSectionMutation();

  const [updateSection] = useUpdateSectionMutation();

  const [deleteSection, { isLoading: isDeletingSection }] = useDeleteSectionMutation();



  const [addLesson, { isLoading: isAddingLesson }] = useAddLessonMutation();

  const [updateLesson, { isLoading: isUpdatingLesson }] = useUpdateLessonMutation();

  const [deleteLesson, { isLoading: isDeletingLesson }] = useDeleteLessonMutation();



  const rawData: any = courseRes?.data;

  const course = rawData?.course || (rawData && (rawData._id || rawData.title) ? rawData : null);

  const sections = rawData?.sections || [];



  // Tab State

  const [activeTab, setActiveTab] = useState<"curriculum" | "settings" | "affiliate" | "webinars" | "community">("curriculum");
  const [affiliatesData, setAffiliatesData] = useState<any[]>([]);
  const [affiliatesLoading, setAffiliatesLoading] = useState(false);
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploadingLessonThumbnail, setIsUploadingLessonThumbnail] = useState(false);
  const [isUploadingThumbnail, setIsUploadingThumbnail] = useState(false);
  const [thumbnailUploadProgress, setThumbnailUploadProgress] = useState(0);



  // Collapsible section IDs

  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});



  // Section Modal State

  const [isSectionModalOpen, setIsSectionModalOpen] = useState(false);

  const [sectionModalMode, setSectionModalMode] = useState<"create" | "edit">("create");

  const [currentSectionId, setCurrentSectionId] = useState<string | null>(null);

  const [sectionTitle, setSectionTitle] = useState("");



  // Lesson Modal State

  const [isLessonModalOpen, setIsLessonModalOpen] = useState(false);

  const [lessonModalMode, setLessonModalMode] = useState<"create" | "edit">("create");

  const [targetSectionId, setTargetSectionId] = useState<string>("");

  const [currentLessonId, setCurrentLessonId] = useState<string | null>(null);

  const [lessonForm, setLessonForm] = useState<any>({
    title: "",
    content_type: "video",
    video_source: "direct",
    video_url: "",
    thumbnail_url: "",
    video_quality: "auto",
    duration: 10,
    article_content: "",
    is_free_preview: false,
    quiz_data: {
      passing_percentage: 70,
      questions: [
        {
          question: "",
          options: ["", "", "", ""],
          correct_answer_index: 0,
          explanation: ""
        }
      ]
    }
  });



  // Settings tab form state

  const [settingsForm, setSettingsForm] = useState<{

    title: string;

    subtitle: string;

    description: string;

    thumbnail_url: string;

    category: string;

    level: string;

    status: string;

    is_free: boolean;

    price: number;

    discount_price: number;
    upi_id: string;
    upi_qr_url: string;
    payment_mode: string;

    allow_whatsapp_enrollment: boolean;

    whatsapp_welcome_msg: string;

    whatsapp_completion_msg: string;

    affiliate_settings: {
      enabled: boolean;
      commission_type: "percentage" | "flat";
      commission_rate: number;
    };
    certificate_enabled: boolean;
    certificate_template_type: "navy_gold" | "ivory_bronze" | "minimal_light" | "custom";
    certificate_sample_student_name: string;
    certificate_custom_bg: string;
    certificate_signatory_name: string;
    certificate_signatory_title: string;
    certificate_academy_name: string;
    certificate_signature_url: string;
    certificate_custom_date: string;
    certificate_name_y: number;
    certificate_name_size: number;
    certificate_name_color: string;
    certificate_date_y: number;
    certificate_date_size: number;
    certificate_date_color: string;
    certificate_date_align: string;

  }>({

    title: "",

    subtitle: "",

    description: "",

    thumbnail_url: "",

    category: "",

    level: "all_levels",

    status: "draft",

    is_free: true,

    price: 0,

    discount_price: 0,
    upi_id: "",
    upi_qr_url: "",
    payment_mode: "upi",

    allow_whatsapp_enrollment: true,

    whatsapp_welcome_msg: "",

    whatsapp_completion_msg: "",

    affiliate_settings: {
      enabled: false,
      commission_type: "percentage",
      commission_rate: 20
    },
    certificate_enabled: true,
    certificate_template_type: "navy_gold",
    certificate_sample_student_name: "John Doe",
    certificate_custom_bg: "",
    certificate_signatory_name: "Authorized Instructor",
    certificate_signatory_title: "Certified Instructor",
    certificate_academy_name: "AutoAds Solution Academy",
    certificate_signature_url: "",
    certificate_custom_date: "",
    certificate_name_y: 320,
    certificate_name_size: 46,
    certificate_name_color: "#111827",
    certificate_date_y: 540,
    certificate_date_size: 16,
    certificate_date_color: "#374151",
    certificate_date_align: "center",
  });



  // Delete modal state

  const [deleteTarget, setDeleteTarget] = useState<{ type: "section" | "lesson"; id: string } | null>(null);



  useEffect(() => {

    if (course) {

      setSettingsForm({

        title: course.title || "",

        subtitle: course.subtitle || "",

        description: course.description || "",

        thumbnail_url: course.thumbnail_url || course.thumbnail || "",

        category: course.category || "Marketing",

        level: course.level || "all_levels",

        status: course.status || "draft",

        is_free: course.is_free !== false && course.pricing_type !== "one_time",

        price: course.price || 0,

        discount_price: course.discount_price || 0,
        upi_id: course.upi_id || "",
        upi_qr_url: course.upi_qr_url || "",
        payment_mode: course.payment_mode || "upi",

        allow_whatsapp_enrollment: course.allow_whatsapp_enrollment !== false,

        whatsapp_welcome_msg: course.whatsapp_welcome_msg || course.whatsapp_welcome_message || "Welcome to the course! Access your lessons here: {{classroom_link}}",

        whatsapp_completion_msg: course.whatsapp_completion_msg || "Congratulations! You have completed {{course_title}}.",

        affiliate_settings: course.affiliate_settings || {
          enabled: false,
          commission_type: "percentage",
          commission_rate: 20
        },
        certificate_enabled: course.certificate_enabled !== false,
        certificate_template_type: (course.certificate_template_type || "navy_gold") as any,
        certificate_sample_student_name: course.certificate_sample_student_name || "John Doe",
        certificate_custom_bg: course.certificate_custom_bg || "",
        certificate_signatory_name: course.certificate_signatory_name || "Authorized Instructor",
        certificate_signatory_title: course.certificate_signatory_title || "Certified Instructor",
        certificate_academy_name: course.certificate_academy_name || "AutoAds Solution Academy",
        certificate_signature_url: course.certificate_signature_url || "",
        certificate_custom_date: course.certificate_custom_date || "",
        certificate_name_y: course.certificate_name_y ?? 320,
        certificate_name_size: course.certificate_name_size ?? 46,
        certificate_name_color: course.certificate_name_color || "#111827",
        certificate_date_y: course.certificate_date_y ?? 540,
        certificate_date_size: course.certificate_date_size ?? 16,
        certificate_date_color: course.certificate_date_color || "#374151",
        certificate_date_align: course.certificate_date_align || "center",


      });

    }

  }, [course]);



  const toggleSectionCollapse = (sId: string) => {

    setCollapsedSections(prev => ({ ...prev, [sId]: !prev[sId] }));

  };



  // Section handlers

  
  // Thumbnail Upload Handler
  const handleThumbnailUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file (PNG, JPG, JPEG, WEBP)");
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      toast.error("Thumbnail image cannot exceed 20MB");
      return;
    }

    setIsUploadingThumbnail(true);
    setThumbnailUploadProgress(10);

    const formData = new FormData();
    formData.append("thumbnail", file);

    const xhr = new XMLHttpRequest();
    const uploadTarget = typeof window !== "undefined" && window.location.hostname.includes("profiterasoft.com")
      ? "https://api.profiterasoft.com/api/courses/upload-thumbnail"
      : "/api/courses/upload-thumbnail";
    xhr.open("POST", uploadTarget, true);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const percent = Math.round((event.loaded / event.total) * 95);
        setThumbnailUploadProgress(percent);
      }
    };

    xhr.onload = () => {
      setIsUploadingThumbnail(false);
      try {
        const data = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && (data.success || data.url)) {
          setThumbnailUploadProgress(100);
          setSettingsForm((prev: any) => ({
            ...prev,
            thumbnail_url: data.url
          }));
          toast.success("Thumbnail uploaded successfully! 🖼️");
        } else {
          toast.error(data.message || data.error || "Failed to upload thumbnail");
        }
      } catch {
        toast.error("Server response format error");
      }
    };

    xhr.onerror = () => {
      setIsUploadingThumbnail(false);
      toast.error("Network error during thumbnail upload");
    };

    xhr.send(formData);
  };
  // Lesson Thumbnail Upload Handler
  const handleLessonThumbnailUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 20 * 1024 * 1024) {
      toast.error("Thumbnail image cannot exceed 20MB");
      return;
    }

    setIsUploadingLessonThumbnail(true);
    const formData = new FormData();
    formData.append("thumbnail", file);

    const apiBase = typeof window !== "undefined" && (window.location.hostname.includes("autoadssolution.in")
      ? "https://api.autoadssolution.in"
      : window.location.hostname.includes("profiterasoft.com")
      ? "https://api.profiterasoft.com"
      : (process.env.NEXT_PUBLIC_API_URL || ""));

    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${apiBase}/api/courses/upload-thumbnail`, true);

    xhr.onload = () => {
      setIsUploadingLessonThumbnail(false);
      try {
        const data = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && (data.success || data.url)) {
          setLessonForm((prev: any) => ({
            ...prev,
            thumbnail_url: data.url
          }));
          toast.success("Lesson thumbnail uploaded successfully! 🖼️");
        } else {
          toast.error(data.message || data.error || "Failed to upload thumbnail");
        }
      } catch {
        toast.error("Server response format error");
      }
    };

    xhr.onerror = () => {
      setIsUploadingLessonThumbnail(false);
      toast.error("Network error during thumbnail upload");
    };

    xhr.send(formData);
  };

  // Capture current video frame from preview video element as thumbnail
  const handleCaptureVideoThumbnail = () => {
    const videoEl = document.getElementById("lesson-preview-video") as HTMLVideoElement | null;
    if (!videoEl) {
      toast.error("Video preview element not available");
      return;
    }
    try {
      const canvas = document.createElement("canvas");
      canvas.width = videoEl.videoWidth || 1280;
      canvas.height = videoEl.videoHeight || 720;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => {
        if (!blob) return;
        const file = new File([blob], `frame_${Date.now()}.png`, { type: "image/png" });
        const dummyEvent = { target: { files: [file] } } as any;
        handleLessonThumbnailUpload(dummyEvent);
      }, "image/png");
    } catch (e: any) {
      toast.error("Could not capture frame: " + e.message);
    }
  };


  // Video Upload Handler
  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 1024 * 1024 * 1024) {
      toast.error("Video file size cannot exceed 1GB");
      return;
    }

    setIsUploadingVideo(true);
    setUploadProgress(5);

    const formData = new FormData();
    formData.append("video", file);

    const xhr = new XMLHttpRequest();
    const apiBase = typeof window !== "undefined" && (window.location.hostname.includes("autoadssolution.in")
      ? "https://api.autoadssolution.in"
      : window.location.hostname.includes("profiterasoft.com")
      ? "https://api.profiterasoft.com"
      : (process.env.NEXT_PUBLIC_API_URL || ""));
    const uploadTarget = `${apiBase}/api/courses/upload-video`;
    xhr.open("POST", uploadTarget, true);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const percent = Math.round((event.loaded / event.total) * 95);
        setUploadProgress(percent);
      }
    };

    xhr.onload = () => {
      setIsUploadingVideo(false);
      try {
        const data = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && (data.success || data.url)) {
          setUploadProgress(100);
          setLessonForm((prev: any) => ({
            ...prev,
            video_source: "direct",
            video_url: data.url
          }));
          toast.success("Video file uploaded successfully! 🎬");
        } else {
          toast.error(data.message || data.error || "Failed to upload video");
        }
      } catch {
        toast.error("Server response format error");
      }
    };

    xhr.onerror = () => {
      setIsUploadingVideo(false);
      toast.error("Network error during video upload");
    };

    xhr.send(formData);
  };

  // Fetch affiliates when tab is clicked
  const fetchAffiliates = async () => {
    if (!effectiveCourseId) return;
    setAffiliatesLoading(true);
    try {
      const res = await fetch(`/api/courses/${effectiveCourseId}/affiliates`);
      const data = await res.json();
      if (data.success && data.data) {
        setAffiliatesData(data.data.affiliates || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAffiliatesLoading(false);
    }
  };

  const handlePayoutAffiliate = async (affiliateId: string, amount: number) => {
    try {
      const res = await fetch(`/api/courses/${effectiveCourseId}/affiliates/${affiliateId}/payout`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount })
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Payout recorded successfully! 💰");
        fetchAffiliates();
      } else {
        toast.error(data.message || "Failed to process payout");
      }
    } catch (err: any) {
      toast.error(err.message || "Error processing payout");
    }
  };

  // Quiz Question Handlers
  const handleAddQuizQuestion = () => {
    setLessonForm((prev: any) => ({
      ...prev,
      quiz_data: {
        passing_percentage: prev.quiz_data?.passing_percentage || 70,
        questions: [
          ...(prev.quiz_data?.questions || []),
          {
            question: "",
            options: ["", "", "", ""],
            correct_answer_index: 0,
            explanation: ""
          }
        ]
      }
    }));
  };

  const handleRemoveQuizQuestion = (qIdx: number) => {
    setLessonForm((prev: any) => ({
      ...prev,
      quiz_data: {
        passing_percentage: prev.quiz_data?.passing_percentage || 70,
        questions: (prev.quiz_data?.questions || []).filter((_: any, idx: number) => idx !== qIdx)
      }
    }));
  };

  const handleUpdateQuizQuestion = (qIdx: number, field: string, value: any) => {
    setLessonForm((prev: any) => {
      const questions = [...(prev.quiz_data?.questions || [])];
      if (questions[qIdx]) {
        questions[qIdx] = { ...questions[qIdx], [field]: value };
      }
      return {
        ...prev,
        quiz_data: {
          passing_percentage: prev.quiz_data?.passing_percentage || 70,
          questions
        }
      };
    });
  };

  const handleUpdateQuizOption = (qIdx: number, optIdx: number, value: string) => {
    setLessonForm((prev: any) => {
      const questions = [...(prev.quiz_data?.questions || [])];
      if (questions[qIdx]) {
        const options = [...questions[qIdx].options];
        options[optIdx] = value;
        questions[qIdx] = { ...questions[qIdx], options };
      }
      return {
        ...prev,
        quiz_data: {
          passing_percentage: prev.quiz_data?.passing_percentage || 70,
          questions
        }
      };
    });
  };

  const handleOpenAddSection = () => {

    setSectionModalMode("create");

    setSectionTitle("");

    setCurrentSectionId(null);

    setIsSectionModalOpen(true);

  };



  const handleOpenEditSection = (s: ICourseSection) => {

    setSectionModalMode("edit");

    setSectionTitle(s.title);

    setCurrentSectionId(s._id || s.id || "");

    setIsSectionModalOpen(true);

  };



  const handleSaveSection = async (e: React.FormEvent) => {

    e.preventDefault();

    if (!sectionTitle.trim()) {

      toast.error("Please enter a section title");

      return;

    }



    try {

      if (sectionModalMode === "create") {

        await addSection({ courseId: effectiveCourseId, title: sectionTitle }).unwrap();

        toast.success("Module section created!");

      } else if (currentSectionId) {

        await updateSection({ sectionId: currentSectionId, body: { title: sectionTitle } }).unwrap();

        toast.success("Section updated!");

      }

      setIsSectionModalOpen(false);

      refetch();

    } catch (err: any) {

      toast.error(err?.data?.message || "Failed to save section");

    }

  };



  // Lesson handlers

  const handleOpenAddLesson = (sectionId: string) => {

    setLessonModalMode("create");

    setTargetSectionId(sectionId);

    setCurrentLessonId(null);

    setLessonForm({

      title: "",

      content_type: "video",

      video_source: "direct",

      video_url: "",

      thumbnail_url: "",

      video_quality: "auto",

      duration: 10,

      article_content: "",

      is_free_preview: false,

    });

    setIsLessonModalOpen(true);

  };



  const handleOpenEditLesson = (lesson: ICourseLesson, sId: string) => {

    setLessonModalMode("edit");

    setTargetSectionId(sId);

    setCurrentLessonId(lesson._id || lesson.id || "");

    setLessonForm({

      title: lesson.title,

      content_type: lesson.content_type || "video",

      video_source: (lesson.video_source as any) || "direct",

      video_url: lesson.video_url || "",

      thumbnail_url: (lesson as any).thumbnail_url || "",

      video_quality: (lesson as any).video_quality || "auto",

      duration: lesson.duration || 10,

      article_content: lesson.article_content || "",

      is_free_preview: !!lesson.is_free_preview,

      quiz_data: (lesson as any).quiz_data || null,

    });

    setIsLessonModalOpen(true);

  };



  const handleSaveLesson = async (e: React.FormEvent) => {

    e.preventDefault();

    if (!lessonForm.title.trim()) {

      toast.error("Please enter lesson title");

      return;

    }



    try {

      if (lessonModalMode === "create") {

        await addLesson({

          courseId,

          sectionId: targetSectionId,

          body: lessonForm,

        }).unwrap();

        toast.success("Lesson added successfully!");

      } else if (currentLessonId) {

        await updateLesson({

          lessonId: currentLessonId,

          body: lessonForm,

        }).unwrap();

        toast.success("Lesson updated successfully!");

      }

      setIsLessonModalOpen(false);

      refetch();

    } catch (err: any) {

      toast.error(err?.data?.message || "Failed to save lesson");

    }

  };



  // Delete handler

  const handleDeleteConfirm = async () => {

    if (!deleteTarget) return;

    try {

      if (deleteTarget.type === "section") {

        await deleteSection(deleteTarget.id).unwrap();

        toast.success("Section and lessons deleted");

      } else {

        await deleteLesson(deleteTarget.id).unwrap();

        toast.success("Lesson deleted");

      }

      setDeleteTarget(null);

      refetch();

    } catch (err: any) {

      toast.error(err?.data?.message || "Failed to delete item");

    }

  };




  // Certificate Builder States & Handlers
  const [isUploadingCertBg, setIsUploadingCertBg] = useState(false);
  const [certBgUploadProgress, setCertBgUploadProgress] = useState(0);
  const [isUploadingSignature, setIsUploadingSignature] = useState(false);
  const [signatureUploadProgress, setSignatureUploadProgress] = useState(0);
  const [isPreviewCertModalOpen, setIsPreviewCertModalOpen] = useState(false);

  const handleCertBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file (PNG, JPG, JPEG, WEBP)");
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      toast.error("Image size cannot exceed 25MB");
      return;
    }
    setIsUploadingCertBg(true);
    setCertBgUploadProgress(10);
    const formData = new FormData();
    formData.append("file", file);

    const xhr = new XMLHttpRequest();
    const uploadTarget = typeof window !== "undefined" && (window.location.hostname.includes("autoadssolution.in")
      ? "https://api.autoadssolution.in/api/courses/upload-certificate-asset"
      : window.location.hostname.includes("profiterasoft.com")
      ? "https://api.profiterasoft.com/api/courses/upload-certificate-asset"
      : window.location.hostname.includes("snapcrowd.in")
      ? "https://api.snapcrowd.in/api/courses/upload-certificate-asset"
      : "/api/courses/upload-certificate-asset");
    xhr.open("POST", uploadTarget, true);
    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable) {
        setCertBgUploadProgress(Math.round((ev.loaded / ev.total) * 95));
      }
    };
    xhr.onload = () => {
      setIsUploadingCertBg(false);
      setCertBgUploadProgress(100);
      try {
        const res = JSON.parse(xhr.responseText);
        if (res.success && res.url) {
          setSettingsForm(prev => ({ ...prev, certificate_custom_bg: res.url, certificate_template_type: "custom" }));
          toast.success("Certificate background uploaded! 🎨");
        } else {
          toast.error(res.message || "Failed to upload certificate image");
        }
      } catch (err) {
        toast.error("Error processing server response");
      }
    };
    xhr.onerror = () => {
      setIsUploadingCertBg(false);
      toast.error("Upload failed.");
    };
    xhr.send(formData);
  };

  const handleSignatureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file (PNG with transparent background recommended)");
      return;
    }
    setIsUploadingSignature(true);
    setSignatureUploadProgress(10);
    const formData = new FormData();
    formData.append("file", file);

    const xhr = new XMLHttpRequest();
    const uploadTarget = typeof window !== "undefined" && (window.location.hostname.includes("autoadssolution.in")
      ? "https://api.autoadssolution.in/api/courses/upload-certificate-asset"
      : window.location.hostname.includes("profiterasoft.com")
      ? "https://api.profiterasoft.com/api/courses/upload-certificate-asset"
      : window.location.hostname.includes("snapcrowd.in")
      ? "https://api.snapcrowd.in/api/courses/upload-certificate-asset"
      : "/api/courses/upload-certificate-asset");
    xhr.open("POST", uploadTarget, true);
    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable) {
        setSignatureUploadProgress(Math.round((ev.loaded / ev.total) * 95));
      }
    };
    xhr.onload = () => {
      setIsUploadingSignature(false);
      setSignatureUploadProgress(100);
      try {
        const res = JSON.parse(xhr.responseText);
        if (res.success && res.url) {
          setSettingsForm(prev => ({ ...prev, certificate_signature_url: res.url }));
          toast.success("Instructor signature uploaded! ✍️");
        } else {
          toast.error(res.message || "Failed to upload signature");
        }
      } catch (err) {
        toast.error("Error processing server response");
      }
    };
    xhr.onerror = () => {
      setIsUploadingSignature(false);
      toast.error("Upload failed.");
    };
    xhr.send(formData);
  };

  const drawBuilderCertificatePreview = (canvas: HTMLCanvasElement | null) => {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const tType = settingsForm.certificate_template_type || "navy_gold";
    const studentName = settingsForm.certificate_sample_student_name?.trim() || "John Doe";
    const courseTitle = settingsForm.title || "Course Title Here";
    const academyName = (settingsForm.certificate_academy_name || "AutoAds Solution Academy").toUpperCase();
    const signatoryName = settingsForm.certificate_signatory_name || "Authorized Instructor";
    const signatoryTitle = settingsForm.certificate_signatory_title || "Certified Instructor";
    const certId = "CERT-SAMPLE-PREVIEW";
    const dateStr = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

    const drawSignature = (xRight: number, yBase: number, textColor: string, lineCol: string) => {
      if (settingsForm.certificate_signature_url) {
        const sigImg = new Image();
        sigImg.crossOrigin = "anonymous";
        sigImg.onload = () => {
          ctx.drawImage(sigImg, xRight - 150, yBase - 60, 150, 50);
        };
        sigImg.src = settingsForm.certificate_signature_url;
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

    if (tType === "custom" && settingsForm.certificate_custom_bg) {
      const bgImg = new Image();
      bgImg.crossOrigin = "anonymous";
      bgImg.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);

        // 1. Draw Student Name ONLY
        const nameY = settingsForm.certificate_name_y ?? 320;
        const nameSize = settingsForm.certificate_name_size ?? 46;
        const nameColor = settingsForm.certificate_name_color || "#111827";
        ctx.textAlign = "center";
        ctx.fillStyle = nameColor;
        ctx.font = `bold ${nameSize}px serif`;
        ctx.fillText(studentName, canvas.width / 2, nameY);

        // 2. Draw Date ONLY
        const dateY = settingsForm.certificate_date_y ?? 540;
        const dateSize = settingsForm.certificate_date_size ?? 16;
        const dateColor = settingsForm.certificate_date_color || "#374151";
        const dateAlign = (settingsForm.certificate_date_align || "center") as CanvasTextAlign;
        const finalDateStr = settingsForm.certificate_custom_date?.trim() || `Issued: ${dateStr}`;
        ctx.textAlign = dateAlign;
        ctx.fillStyle = dateColor;
        ctx.font = `${dateSize}px sans-serif`;
        const dateX = dateAlign === "left" ? 120 : dateAlign === "right" ? canvas.width - 120 : canvas.width / 2;
        ctx.fillText(finalDateStr, dateX, dateY);
      };
      bgImg.onerror = () => {
        renderNavyGold();
      };
      bgImg.src = settingsForm.certificate_custom_bg;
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

  useEffect(() => {
    if (isPreviewCertModalOpen) {
      const t1 = setTimeout(() => {
        const canvas = document.getElementById("builderCertPreviewCanvas") as HTMLCanvasElement;
        if (canvas) drawBuilderCertificatePreview(canvas);
      }, 50);
      const t2 = setTimeout(() => {
        const canvas = document.getElementById("builderCertPreviewCanvas") as HTMLCanvasElement;
        if (canvas) drawBuilderCertificatePreview(canvas);
      }, 250);
      return () => { clearTimeout(t1); clearTimeout(t2); };
    }
  }, [isPreviewCertModalOpen, settingsForm]);


  // Save Settings handler

  const handleSaveSettings = async (e: React.FormEvent) => {

    e.preventDefault();

    try {

      await updateCourse({ id: effectiveCourseId, body: settingsForm }).unwrap();

      toast.success("Course settings saved successfully!");

      refetch();

    } catch (err: any) {

      toast.error(err?.data?.message || "Failed to update course settings");

    }

  };



  // Quick toggle status

  const handleTogglePublish = async () => {

    if (!course) return;

    const newStatus = course.status === "published" ? "draft" : "published";

    try {

      await updateCourse({ id: effectiveCourseId, body: { status: newStatus } }).unwrap();

      toast.success(`Course is now ${newStatus === "published" ? "Live / Published" : "Draft"}`);

      refetch();

    } catch (err: any) {

      toast.error(err?.data?.message || "Failed to toggle status");

    }

  };



  if (isLoading || (isFetching && !course)) {

    return (

      <div className="space-y-6 animate-pulse p-4">

        <div className="h-10 w-48 bg-slate-200 dark:bg-white/10 rounded-lg" />

        <div className="h-44 bg-slate-200 dark:bg-white/10 rounded-2xl" />

        <div className="h-96 bg-slate-200 dark:bg-white/10 rounded-2xl" />

      </div>

    );

  }



  if (error || !course) {

    return (

      <div className="p-12 text-center bg-white dark:bg-(--card-color) rounded-2xl border border-slate-200/80 dark:border-(--card-border-color) shadow-sm my-6">

        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-50 dark:bg-red-900/20 flex items-center justify-center text-red-500">

          <Layers className="w-8 h-8" />

        </div>

        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Course Not Found</h3>

        <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">

          {(error as any)?.data?.message || "The course you are looking for does not exist or you don't have access to it."}

        </p>

        <div className="mt-6 flex items-center justify-center gap-3">

          <Link href="/courses">

            <Button variant="outline" className="text-xs">

              <ArrowLeft className="w-3.5 h-3.5 mr-1.5" /> Back to All Courses

            </Button>

          </Link>

          <Button onClick={() => refetch()} variant="default" className="text-xs">

            Retry

          </Button>

        </div>

      </div>

    );

  }



  const totalLessons = sections.reduce((acc: number, s: any) => acc + (s.lessons?.length || 0), 0);



  return (

    <div className="space-y-6 pb-12">

      {/* Top Navigation Bar */}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-(--card-color) p-5 rounded-2xl border border-slate-200/80 dark:border-(--card-border-color) shadow-sm">

        <div className="flex items-center gap-3">

          <Link href="/courses">

            <Button variant="outline" size="sm" className="h-9 w-9 p-0 rounded-lg">

              <ArrowLeft className="w-4 h-4" />

            </Button>

          </Link>

          <div>

            <div className="flex items-center gap-2">

              <h1 className="text-xl font-bold text-slate-900 dark:text-white line-clamp-1">

                {course.title}

              </h1>

              <Badge className={course.status === "published" 

                ? "bg-emerald-500 text-white font-medium" 

                : "bg-amber-500 text-white font-medium"

              }>

                {course.status === "published" ? "Published" : "Draft"}

              </Badge>

            </div>

            <p className="text-xs text-slate-500 mt-0.5">

              {sections.length} Modules • {totalLessons} Lessons • {course.total_enrolled || 0} Students

            </p>

          </div>

        </div>



        <div className="flex items-center gap-2">

          <Button 

            variant="outline" 

            size="sm"

            onClick={handleTogglePublish}

            className="h-10 text-xs font-semibold"

          >

            {course.status === "published" ? "Switch to Draft" : "Publish Course"}

          </Button>



          <a 

            href={`/learn/${course.slug}`} 

            target="_blank" 

            rel="noopener noreferrer"

          >

            <Button 

              variant="outline" 

              size="sm"

              className="h-10 px-3.5 gap-2 text-xs font-semibold border-primary/30 text-primary hover:bg-primary/5"

            >

              <ExternalLink className="w-3.5 h-3.5" />

              <span>Preview Classroom</span>

            </Button>

          </a>

        </div>

      </div>



      {/* Tabs */}

      <Tabs className="w-full">

        <TabsList className="p-1 rounded-xl">

          <TabsTrigger 

            active={activeTab === "curriculum"} 

            onClick={() => setActiveTab("curriculum")} 

            className="gap-2 text-xs font-semibold rounded-lg px-4"

          >

            <Layers className="w-4 h-4" />

            <span>Curriculum Builder</span>

          </TabsTrigger>

          <TabsTrigger 

            active={activeTab === "settings"} 

            onClick={() => setActiveTab("settings")} 

            className="gap-2 text-xs font-semibold rounded-lg px-4"

          >

            <Settings className="w-4 h-4" />

            <span>Pricing & WhatsApp Automation</span>

          </TabsTrigger>

          <TabsTrigger 

            active={activeTab === "affiliate"} 

            onClick={() => {
              setActiveTab("affiliate");
              fetchAffiliates();
            }} 

            className="gap-2 text-xs font-semibold rounded-lg px-4"

          >

            <Share2 className="w-4 h-4" />

            <span>Affiliate & Referrals</span>

          </TabsTrigger>

          <TabsTrigger 
            active={activeTab === "webinars"} 
            onClick={() => setActiveTab("webinars")} 
            className="gap-2 text-xs font-semibold rounded-lg px-4"
          >
            <Radio className="w-4 h-4 text-rose-500 animate-pulse" />
            <span>Live Webinars</span>
          </TabsTrigger>

          <TabsTrigger 
            active={activeTab === "community"} 
            onClick={() => setActiveTab("community")} 
            className="gap-2 text-xs font-semibold rounded-lg px-4"
          >
            <Users className="w-4 h-4 text-emerald-400" />
            <span>Student Doubts & Forum</span>
          </TabsTrigger>
        </TabsList>



        {/* TAB 1: CURRICULUM */}

        <TabsContent active={activeTab === "curriculum"} className="space-y-4 mt-6">

          <div className="flex items-center justify-between">

            <div>

              <h2 className="text-base font-bold text-slate-900 dark:text-white">Course Modules & Lessons</h2>

              <p className="text-xs text-slate-500">Organize your course into structured sections and video lessons.</p>

            </div>

            <Button 

              onClick={handleOpenAddSection}

              className="h-10 px-4 gap-2 bg-primary text-white text-xs font-semibold shadow-sm"

            >

              <Plus className="w-4 h-4" />

              <span>Add Module / Section</span>

            </Button>

          </div>



          {sections.length === 0 ? (

            <div className="text-center py-16 px-4 bg-white dark:bg-(--card-color) rounded-2xl border border-dashed border-slate-300 dark:border-white/10">

              <div className="w-14 h-14 mx-auto rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-3">

                <Layers className="w-7 h-7" />

              </div>

              <h3 className="text-base font-bold text-slate-900 dark:text-white">No sections added yet</h3>

              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">

                Start by creating your first module section (e.g. &ldquo;Introduction & Setup&rdquo;) and add video lessons.

              </p>

              <Button onClick={handleOpenAddSection} className="gap-2 bg-primary text-white text-xs">

                <Plus className="w-4 h-4" />

                <span>Add Module</span>

              </Button>

            </div>

          ) : (

            <div className="space-y-4">

              {sections.map((section: any, sIdx: number) => {

                const sId = section._id || section.id;

                const isCollapsed = !!collapsedSections[sId];

                const lessons = section.lessons || [];



                return (

                  <div 

                    key={sId}

                    className="bg-white dark:bg-(--card-color) rounded-2xl border border-slate-200/80 dark:border-(--card-border-color) shadow-xs overflow-hidden"

                  >

                    {/* Section Header */}

                    <div className="p-4 sm:px-6 bg-slate-50/50 dark:bg-white/2 flex items-center justify-between border-b border-slate-100 dark:border-white/5">

                      <div 

                        onClick={() => toggleSectionCollapse(sId)}

                        className="flex items-center gap-3 cursor-pointer flex-1 select-none"

                      >

                        <span className="text-slate-400">

                          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}

                        </span>

                        <div>

                          <div className="flex items-center gap-2">

                            <span className="text-xs font-bold uppercase tracking-wider text-primary">

                              Module {sIdx + 1}

                            </span>

                            <span className="text-xs text-slate-400">•</span>

                            <span className="text-xs text-slate-500">{lessons.length} lessons</span>

                          </div>

                          <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">

                            {section.title}

                          </h3>

                        </div>

                      </div>



                      <div className="flex items-center gap-2">

                        <Button 

                          variant="ghost" 

                          size="sm"

                          onClick={() => handleOpenAddLesson(sId)}

                          className="h-8 px-2.5 gap-1.5 text-xs text-primary hover:text-primary hover:bg-primary/10"

                        >

                          <Plus className="w-3.5 h-3.5" />

                          <span className="hidden sm:inline">Add Lesson</span>

                        </Button>

                        <Button 

                          variant="ghost" 

                          size="sm"

                          onClick={() => handleOpenEditSection(section)}

                          className="h-8 w-8 p-0 text-slate-400 hover:text-slate-700"

                        >

                          <Edit2 className="w-3.5 h-3.5" />

                        </Button>

                        <Button 

                          variant="ghost" 

                          size="sm"

                          onClick={() => setDeleteTarget({ type: "section", id: sId })}

                          className="h-8 w-8 p-0 text-slate-400 hover:text-red-600"

                        >

                          <Trash2 className="w-3.5 h-3.5" />

                        </Button>

                      </div>

                    </div>



                    {/* Lessons list */}

                    {!isCollapsed && (

                      <div className="p-4 sm:p-6 space-y-3">

                        {lessons.length === 0 ? (

                          <div className="text-center py-6 border border-dashed border-slate-200 dark:border-white/5 rounded-xl">

                            <p className="text-xs text-slate-400 mb-2">No lessons inside this module yet</p>

                            <Button 

                              size="sm" 

                              onClick={() => handleOpenAddLesson(sId)}

                              variant="outline"

                              className="text-xs gap-1.5"

                            >

                              <Plus className="w-3.5 h-3.5" />

                              <span>Add Lesson</span>

                            </Button>

                          </div>

                        ) : (

                          lessons.map((lesson: any, lIdx: number) => {

                            const lId = lesson._id || lesson.id;

                            return (

                              <div 

                                key={lId}

                                className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50/70 dark:bg-white/3 border border-slate-200/60 dark:border-white/5 hover:border-primary/40 transition-colors"

                              >

                                <div className="flex items-center gap-3 flex-1 min-w-0">

                                  <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">

                                    {lesson.content_type === "article" ? <FileText className="w-4 h-4" /> : <Play className="w-4 h-4" />}

                                  </div>

                                  <div className="min-w-0">

                                    <div className="flex items-center gap-2 flex-wrap">

                                      {(lesson as any).thumbnail_url && (
                                        <img 
                                          src={(lesson as any).thumbnail_url} 
                                          alt="" 
                                          className="w-11 h-7 rounded-md object-cover border border-slate-200 dark:border-white/10 shrink-0 shadow-xs" 
                                        />
                                      )}

                                      <span className="text-xs font-semibold text-slate-900 dark:text-white truncate">

                                        {lIdx + 1}. {lesson.title}

                                      </span>

                                      {(lesson as any).video_quality && (lesson as any).video_quality !== "auto" && (
                                        <Badge variant="outline" className="text-[9px] px-1.5 py-0 uppercase border-primary/30 text-primary">
                                          {(lesson as any).video_quality}
                                        </Badge>
                                      )}

                                      {lesson.is_free_preview && (

                                        <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-none text-[10px] px-2 py-0">

                                          Free Preview

                                        </Badge>

                                      )}

                                    </div>

                                    <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">

                                      <span className="capitalize">{lesson.video_source || "YouTube"}</span>

                                      <span>•</span>

                                      <span className="flex items-center gap-1">

                                        <Clock className="w-3 h-3" />

                                        {lesson.duration || 10} mins

                                      </span>

                                    </div>

                                  </div>

                                </div>



                                <div className="flex items-center gap-1 shrink-0 ml-2">

                                  <Button 

                                    variant="ghost" 

                                    size="sm"

                                    onClick={() => handleOpenEditLesson(lesson, sId)}

                                    className="h-8 w-8 p-0 text-slate-400 hover:text-slate-700"

                                  >

                                    <Edit2 className="w-3.5 h-3.5" />

                                  </Button>

                                  <Button 

                                    variant="ghost" 

                                    size="sm"

                                    onClick={() => setDeleteTarget({ type: "lesson", id: lId })}

                                    className="h-8 w-8 p-0 text-slate-400 hover:text-red-600"

                                  >

                                    <Trash2 className="w-3.5 h-3.5" />

                                  </Button>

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

        </TabsContent>



        {/* TAB 2: SETTINGS & PRICING */}

        <TabsContent active={activeTab === "settings"} className="space-y-6 mt-6">

          <form onSubmit={handleSaveSettings} className="space-y-6">

            <div className="bg-white dark:bg-(--card-color) p-6 rounded-2xl border border-slate-200/80 dark:border-(--card-border-color) space-y-4">

              <h3 className="font-bold text-slate-900 dark:text-white text-base">Course Information</h3>

              

              <div className="space-y-1.5">

                <Label className="text-xs font-semibold">Course Title *</Label>

                <Input 

                  value={settingsForm.title}

                  onChange={(e) => setSettingsForm({ ...settingsForm, title: e.target.value })}

                  required

                />

              </div>



              <div className="space-y-1.5">

                <Label className="text-xs font-semibold">Subtitle / Catchphrase</Label>

                <Input 

                  value={settingsForm.subtitle}

                  onChange={(e) => setSettingsForm({ ...settingsForm, subtitle: e.target.value })}

                />

              </div>



              <div className="space-y-1.5">

                <Label className="text-xs font-semibold">Detailed Description</Label>

                <Textarea 

                  rows={4}

                  value={settingsForm.description}

                  onChange={(e) => setSettingsForm({ ...settingsForm, description: e.target.value })}

                />

              </div>



              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Label className="text-xs font-semibold text-slate-900 dark:text-white">Course Thumbnail Banner</Label>
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                      16:9 Aspect Ratio (1280 × 720 px)
                    </span>
                  </div>
                  {settingsForm.thumbnail_url && (
                    <button
                      type="button"
                      onClick={() => setSettingsForm({ ...settingsForm, thumbnail_url: "" })}
                      className="text-[11px] text-rose-500 hover:text-rose-600 hover:underline font-medium"
                    >
                      Remove Thumbnail
                    </button>
                  )}
                </div>

                <input
                  type="file"
                  id="course_thumbnail_file_input"
                  accept="image/*"
                  className="hidden"
                  onChange={handleThumbnailUpload}
                  disabled={isUploadingThumbnail}
                />

                {/* Proper 16:9 Aspect Ratio Container */}
                <div className="w-full max-w-xl">
                  {settingsForm.thumbnail_url ? (
                    /* Thumbnail Preview in exact 16:9 ratio */
                    <div className="relative w-full aspect-video rounded-2xl overflow-hidden border-2 border-slate-200 dark:border-white/10 bg-slate-900 shadow-md group">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img 
                        src={settingsForm.thumbnail_url} 
                        alt="Course Thumbnail" 
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]" 
                      />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 backdrop-blur-[2px]">
                        <label 
                          htmlFor="course_thumbnail_file_input"
                          className="cursor-pointer bg-white text-slate-900 hover:bg-slate-100 text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all font-semibold shadow-lg"
                        >
                          <Upload className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Change Thumbnail</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => setSettingsForm({ ...settingsForm, thumbnail_url: "" })}
                          className="bg-rose-500/90 hover:bg-rose-600 text-white text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all font-semibold shadow-lg"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                      <div className="absolute bottom-2.5 right-2.5 bg-black/60 backdrop-blur-md px-2 py-0.5 rounded text-[10px] font-medium text-white/90 pointer-events-none">
                        16:9 Preview
                      </div>
                    </div>
                  ) : (
                    /* 16:9 Upload Dropzone */
                    <label
                      htmlFor="course_thumbnail_file_input"
                      className={`w-full aspect-video border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-emerald-500 rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer transition-all bg-slate-50/80 dark:bg-white/[0.02] hover:bg-emerald-50/30 dark:hover:bg-white/[0.04] text-center group ${
                        isUploadingThumbnail ? "pointer-events-none opacity-60" : ""
                      }`}
                    >
                      <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 group-hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3 transition-colors shadow-sm">
                        <Upload className="w-6 h-6" />
                      </div>
                      <span className="text-sm font-bold text-slate-800 dark:text-white">
                        {isUploadingThumbnail ? `Uploading Thumbnail... ${thumbnailUploadProgress}%` : "Click or Drag & Drop Course Thumbnail"}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
                        Recommended: 1280 × 720 px (16:9 ratio)
                      </span>
                      <span className="text-[10px] font-semibold tracking-wider text-slate-400 mt-2 px-2.5 py-0.5 rounded-full bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        PNG, JPG, JPEG, WEBP (Max 20MB)
                      </span>

                      {isUploadingThumbnail && (
                        <div className="w-full max-w-xs mt-4 h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden shadow-inner">
                          <div 
                            className="h-full bg-emerald-500 transition-all duration-300 rounded-full"
                            style={{ width: `${thumbnailUploadProgress}%` }}
                          />
                        </div>
                      )}
                    </label>
                  )}
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400">Or enter image URL:</span>
                  <Input 
                    placeholder="https://example.com/thumbnail.png"
                    value={settingsForm.thumbnail_url}
                    onChange={(e) => setSettingsForm({ ...settingsForm, thumbnail_url: e.target.value })}
                    className="text-xs"
                  />
                </div>
              </div>



              <div className="grid grid-cols-2 gap-4">

                <div className="space-y-1.5">

                  <Label className="text-xs font-semibold">Category</Label>

                  <Input 

                    value={settingsForm.category}

                    onChange={(e) => setSettingsForm({ ...settingsForm, category: e.target.value })}

                  />

                </div>

                <div className="space-y-1.5">

                  <Label className="text-xs font-semibold">Level</Label>

                  <select 

                    value={settingsForm.level}

                    onChange={(e: any) => setSettingsForm({ ...settingsForm, level: e.target.value })}

                    className="w-full h-10 px-3 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-(--card-color) text-sm"

                  >

                    <option value="all_levels">All Levels</option>

                    <option value="beginner">Beginner</option>

                    <option value="intermediate">Intermediate</option>

                    <option value="advanced">Advanced</option>

                  </select>

                </div>

              </div>

            </div>



            {/* Pricing Card */}

            <div className="bg-white dark:bg-(--card-color) p-6 rounded-2xl border border-slate-200/80 dark:border-(--card-border-color) space-y-4">

              <div className="flex items-center justify-between">

                <div>

                  <h3 className="font-bold text-slate-900 dark:text-white text-base">Course Monetization</h3>

                  <p className="text-xs text-slate-500">Choose whether this course is free or paid</p>

                </div>

                <Switch 

                  checked={settingsForm.is_free}

                  onCheckedChange={(checked) => setSettingsForm({ ...settingsForm, is_free: checked })}

                />

              </div>



              {!settingsForm.is_free && (
                <>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100 dark:border-white/5">

                  <div className="space-y-1.5">

                    <Label className="text-xs font-semibold">Regular Price (₹)</Label>

                    <Input 

                      type="number"

                      value={settingsForm.price || ""}

                      onChange={(e) => setSettingsForm({ ...settingsForm, price: Number(e.target.value) })}

                    />

                  </div>

                  <div className="space-y-1.5">

                    <Label className="text-xs font-semibold">Discounted Offer Price (₹)</Label>

                    <Input 

                      type="number"

                      value={settingsForm.discount_price || ""}

                      onChange={(e) => setSettingsForm({ ...settingsForm, discount_price: Number(e.target.value) })}

                    />

                  </div>

                </div>

                {/* Direct UPI Payment Settings */}
                <div className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 space-y-3 mt-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-emerald-600" />
                      <span className="text-xs font-bold text-slate-900 dark:text-white">UPI Direct Payment Settings (Scan & Pay)</span>
                    </div>
                    <span className="text-[10px] font-semibold bg-emerald-500 text-white px-2 py-0.5 rounded-full">Active</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold">Creator UPI ID (VPA) *</Label>
                      <Input 
                        placeholder="e.g. 9876543210@paytm or yourname@okhdfcbank"
                        value={settingsForm.upi_id || ""}
                        onChange={(e) => setSettingsForm({ ...settingsForm, upi_id: e.target.value })}
                        className="text-xs bg-white dark:bg-slate-900"
                      />
                      <p className="text-[10px] text-slate-500">Students will scan dynamic QR generated for this UPI ID with exact course fee.</p>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold">Custom QR Code Image URL (Optional)</Label>
                      <Input 
                        placeholder="Leave empty for auto-generated QR code"
                        value={settingsForm.upi_qr_url || ""}
                        onChange={(e) => setSettingsForm({ ...settingsForm, upi_qr_url: e.target.value })}
                        className="text-xs bg-white dark:bg-slate-900"
                      />
                      <p className="text-[10px] text-slate-500">Optional custom QR image link. If empty, dynamic QR code is created automatically.</p>
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-500 flex items-center gap-1.5 pt-1 border-t border-emerald-500/10">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Future Gateway Ready: When you connect Razorpay/Cashfree later, gateway checkout will automatically activate.</span>
                  </div>
                </div>
                </>
              )}

            </div>



            {/* WhatsApp Automation Settings */}

            <div className="bg-white dark:bg-(--card-color) p-6 rounded-2xl border border-slate-200/80 dark:border-(--card-border-color) space-y-4">

              <div className="flex items-center justify-between">

                <div className="flex items-center gap-2">

                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center">

                    <MessageSquare className="w-4 h-4" />

                  </div>

                  <div>

                    <h3 className="font-bold text-slate-900 dark:text-white text-base">WhatsApp Automated Messaging</h3>

                    <p className="text-xs text-slate-500">Automate welcome and certificate messages upon enrollment & completion</p>

                  </div>

                </div>

                <Switch 

                  checked={settingsForm.allow_whatsapp_enrollment}

                  onCheckedChange={(checked) => setSettingsForm({ ...settingsForm, allow_whatsapp_enrollment: checked })}

                />

              </div>



              {settingsForm.allow_whatsapp_enrollment && (

                <div className="space-y-4 pt-3 border-t border-slate-100 dark:border-white/5">

                  <div className="space-y-1.5">

                    <Label className="text-xs font-semibold">Enrollment Welcome Message Template</Label>

                    <Textarea 

                      rows={3}

                      value={settingsForm.whatsapp_welcome_msg}

                      onChange={(e) => setSettingsForm({ ...settingsForm, whatsapp_welcome_msg: e.target.value })}

                    />

                    <p className="text-[11px] text-slate-400">Supported tags: &#123;&#123;name&#125;&#125;, &#123;&#123;course_title&#125;&#125;, &#123;&#123;classroom_link&#125;&#125;</p>

                  </div>



                  <div className="space-y-1.5">

                    <Label className="text-xs font-semibold">Course Completion Message Template</Label>

                    <Textarea 

                      rows={3}

                      value={settingsForm.whatsapp_completion_msg}

                      onChange={(e) => setSettingsForm({ ...settingsForm, whatsapp_completion_msg: e.target.value })}

                    />

                    <p className="text-[11px] text-slate-400">Supported tags: &#123;&#123;name&#125;&#125;, &#123;&#123;course_title&#125;&#125;, &#123;&#123;certificate_link&#125;&#125;</p>

                  </div>

                </div>

              )}

            </div>



            {/* Student Referral & Affiliate Program Settings */}
            <div className="bg-card border border-border/60 rounded-xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                    <Share2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">Student Referral & Affiliate Program</h3>
                    <p className="text-xs text-muted-foreground">Allow students to share and earn commissions on successful course referrals</p>
                  </div>
                </div>
                <Switch
                  checked={settingsForm.affiliate_settings?.enabled || false}
                  onCheckedChange={(checked) => setSettingsForm({
                    ...settingsForm,
                    affiliate_settings: {
                      ...(settingsForm.affiliate_settings || { commission_type: "percentage", commission_rate: 20 }),
                      enabled: checked
                    }
                  })}
                />
              </div>

              {settingsForm.affiliate_settings?.enabled && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-border/40">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Commission Type</Label>
                    <select
                      value={settingsForm.affiliate_settings?.commission_type || "percentage"}
                      onChange={(e: any) => setSettingsForm({
                        ...settingsForm,
                        affiliate_settings: {
                          ...settingsForm.affiliate_settings,
                          commission_type: e.target.value as "percentage" | "flat"
                        }
                      })}
                      className="w-full h-10 px-3 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-(--card-color) text-sm"
                    >
                      <option value="percentage">Percentage (%) per enrollment</option>
                      <option value="flat">Flat Reward (₹) per enrollment</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">
                      Commission Value {settingsForm.affiliate_settings?.commission_type === "percentage" ? "(%)" : "(₹)"}
                    </Label>
                    <Input
                      type="number"
                      min="0"
                      value={settingsForm.affiliate_settings?.commission_rate ?? 20}
                      onChange={(e) => setSettingsForm({
                        ...settingsForm,
                        affiliate_settings: {
                          ...settingsForm.affiliate_settings,
                          commission_rate: Number(e.target.value)
                        }
                      })}
                      placeholder={settingsForm.affiliate_settings?.commission_type === "percentage" ? "20" : "150"}
                      className="h-10 text-sm"
                    />
                  </div>
                </div>
              )}
            </div>

            
            {/* Certificate of Completion Settings */}
            <div className="bg-card border border-border/60 rounded-xl p-5 shadow-sm space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-600 dark:text-amber-400">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">Certificate of Completion Settings</h3>
                    <p className="text-xs text-muted-foreground">Award verifiable, high-resolution certificates when students complete 100% of the course</p>
                  </div>
                </div>
                <Switch
                  checked={settingsForm.certificate_enabled}
                  onCheckedChange={(checked) => setSettingsForm({ ...settingsForm, certificate_enabled: checked })}
                />
              </div>

              {settingsForm.certificate_enabled && (
                <div className="space-y-6 pt-4 border-t border-border/40">
                  {/* Template Picker */}
                  <div className="space-y-3">
                    <Label className="text-xs font-semibold">Choose Certificate Format / Template</Label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      {/* 1. Executive Navy & Gold */}
                      <div
                        onClick={() => setSettingsForm({ ...settingsForm, certificate_template_type: "navy_gold" })}
                        className={`cursor-pointer rounded-xl p-3 border-2 transition-all relative overflow-hidden flex flex-col justify-between ${
                          settingsForm.certificate_template_type === "navy_gold"
                            ? "border-amber-500 bg-amber-500/5 shadow-md ring-1 ring-amber-500/30"
                            : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-card"
                        }`}
                      >
                        <div className="h-20 w-full rounded-lg bg-gradient-to-br from-[#080e1a] to-[#0f172a] border border-[#D4AF37]/50 p-2 flex flex-col justify-between items-center text-center">
                          <span className="text-[9px] text-[#D4AF37] font-serif font-bold tracking-wider">CERTIFICATE</span>
                          <span className="text-[10px] text-white font-serif font-semibold">Student Name</span>
                          <span className="text-[8px] text-[#D4AF37]">★ ★ ★</span>
                        </div>
                        <div className="mt-2.5">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-foreground">Executive Navy</span>
                            {settingsForm.certificate_template_type === "navy_gold" && (
                              <CheckCircle2 className="w-4 h-4 text-amber-500" />
                            )}
                          </div>
                          <p className="text-[11px] text-muted-foreground mt-0.5">Dark Luxury & Gold Foil</p>
                        </div>
                      </div>

                      {/* 2. Classic Ivory & Bronze */}
                      <div
                        onClick={() => setSettingsForm({ ...settingsForm, certificate_template_type: "ivory_bronze" })}
                        className={`cursor-pointer rounded-xl p-3 border-2 transition-all relative overflow-hidden flex flex-col justify-between ${
                          settingsForm.certificate_template_type === "ivory_bronze"
                            ? "border-amber-500 bg-amber-500/5 shadow-md ring-1 ring-amber-500/30"
                            : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-card"
                        }`}
                      >
                        <div className="h-20 w-full rounded-lg bg-[#FAF7F2] border-2 border-[#8C6239] p-2 flex flex-col justify-between items-center text-center">
                          <span className="text-[9px] text-[#78281F] font-serif font-bold tracking-wider">ACHIEVEMENT</span>
                          <span className="text-[10px] text-[#1F2937] font-serif font-semibold">Student Name</span>
                          <span className="text-[8px] text-[#8C6239]">★ ★ ★</span>
                        </div>
                        <div className="mt-2.5">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-foreground">Classic Ivory</span>
                            {settingsForm.certificate_template_type === "ivory_bronze" && (
                              <CheckCircle2 className="w-4 h-4 text-amber-500" />
                            )}
                          </div>
                          <p className="text-[11px] text-muted-foreground mt-0.5">Parchment & Bronze Seal</p>
                        </div>
                      </div>

                      {/* 3. Minimal Modern Light */}
                      <div
                        onClick={() => setSettingsForm({ ...settingsForm, certificate_template_type: "minimal_light" })}
                        className={`cursor-pointer rounded-xl p-3 border-2 transition-all relative overflow-hidden flex flex-col justify-between ${
                          settingsForm.certificate_template_type === "minimal_light"
                            ? "border-amber-500 bg-amber-500/5 shadow-md ring-1 ring-amber-500/30"
                            : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-card"
                        }`}
                      >
                        <div className="h-20 w-full rounded-lg bg-white border border-slate-200 p-2 flex flex-col justify-between items-center text-center relative overflow-hidden">
                          <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#0284C7]" />
                          <span className="text-[9px] text-[#0F172A] font-sans font-bold tracking-wider">COMPLETION</span>
                          <span className="text-[10px] text-[#0F172A] font-sans font-semibold">Student Name</span>
                          <span className="text-[8px] text-[#0284C7] font-bold">✔ VERIFIED</span>
                        </div>
                        <div className="mt-2.5">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-foreground">Modern Minimal</span>
                            {settingsForm.certificate_template_type === "minimal_light" && (
                              <CheckCircle2 className="w-4 h-4 text-amber-500" />
                            )}
                          </div>
                          <p className="text-[11px] text-muted-foreground mt-0.5">Clean White & Cyan Accent</p>
                        </div>
                      </div>

                      {/* 4. Upload Custom Background */}
                      <div
                        onClick={() => setSettingsForm({ ...settingsForm, certificate_template_type: "custom" })}
                        className={`cursor-pointer rounded-xl p-3 border-2 transition-all relative overflow-hidden flex flex-col justify-between ${
                          settingsForm.certificate_template_type === "custom"
                            ? "border-amber-500 bg-amber-500/5 shadow-md ring-1 ring-amber-500/30"
                            : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-card"
                        }`}
                      >
                        <div className="h-20 w-full rounded-lg border-2 border-dashed border-primary/40 bg-primary/5 p-2 flex flex-col justify-center items-center text-center">
                          {settingsForm.certificate_custom_bg ? (
                            <img src={settingsForm.certificate_custom_bg} alt="Custom template" className="h-full w-full object-cover rounded" />
                          ) : (
                            <>
                              <Upload className="w-5 h-5 text-primary mb-1" />
                              <span className="text-[9px] font-medium text-primary">Upload Custom</span>
                            </>
                          )}
                        </div>
                        <div className="mt-2.5">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-foreground">Custom Upload</span>
                            {settingsForm.certificate_template_type === "custom" && (
                              <CheckCircle2 className="w-4 h-4 text-amber-500" />
                            )}
                          </div>
                          <p className="text-[11px] text-muted-foreground mt-0.5">Your Own Branded PNG/JPG</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Custom Background Upload Zone (when custom is active) */}
                  {settingsForm.certificate_template_type === "custom" && (
                    <div className="p-4 rounded-xl border border-dashed border-primary/40 bg-primary/5 space-y-3">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h4 className="text-xs font-semibold text-foreground">Upload Custom Certificate Background</h4>
                          <p className="text-[11px] text-muted-foreground mt-0.5">
                            Recommended size: 1920x1080 or 1000x650 (PNG or JPG). Student name, course title, date, and verification ID will be dynamically overlaid.
                          </p>
                        </div>
                        <label className="cursor-pointer">
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            className="hidden"
                            onChange={handleCertBgUpload}
                            disabled={isUploadingCertBg}
                          />
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-white text-xs font-medium shadow-sm hover:brightness-105">
                            <Upload className="w-3.5 h-3.5" />
                            <span>{isUploadingCertBg ? `Uploading ${certBgUploadProgress}%` : "Select Image"}</span>
                          </span>
                        </label>
                      </div>

                      {settingsForm.certificate_custom_bg && (
                        <div className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                          <div className="flex items-center gap-3">
                            <img src={settingsForm.certificate_custom_bg} alt="Template" className="w-16 h-10 object-cover rounded border" />
                            <div className="text-xs">
                              <p className="font-semibold text-foreground">Active Custom Template</p>
                              <p className="text-[11px] text-emerald-600 dark:text-emerald-400">Ready to issue</p>
                            </div>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setSettingsForm({ ...settingsForm, certificate_custom_bg: "" })}
                            className="text-red-500 hover:text-red-600 hover:bg-red-50 text-xs h-8 px-2"
                          >
                            <Trash2 className="w-3.5 h-3.5 mr-1" />
                            Remove
                          </Button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Standard Template Options vs Custom Certificate Options */}
                  {settingsForm.certificate_template_type !== "custom" ? (
                    <>
                      {/* Signatory & Academy Details */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                        <div className="space-y-1.5">
                          <Label className="text-xs font-semibold">Academy / Issuer Name</Label>
                          <Input
                            value={settingsForm.certificate_academy_name}
                            onChange={(e) => setSettingsForm({ ...settingsForm, certificate_academy_name: e.target.value })}
                            placeholder="AutoAds Solution Academy"
                            className="h-10 text-xs"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <Label className="text-xs font-semibold">Signatory Name</Label>
                          <Input
                            value={settingsForm.certificate_signatory_name}
                            onChange={(e) => setSettingsForm({ ...settingsForm, certificate_signatory_name: e.target.value })}
                            placeholder="Authorized Instructor"
                            className="h-10 text-xs"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <Label className="text-xs font-semibold">Signatory Title</Label>
                          <Input
                            value={settingsForm.certificate_signatory_title}
                            onChange={(e) => setSettingsForm({ ...settingsForm, certificate_signatory_title: e.target.value })}
                            placeholder="Certified Instructor / Director"
                            className="h-10 text-xs"
                          />
                        </div>
                      </div>

                      {/* Instructor Signature Upload & Preview Trigger */}
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-3 border-t border-border/40">
                        <div className="flex items-center gap-3">
                          <label className="cursor-pointer">
                            <input
                              type="file"
                              accept="image/png"
                              className="hidden"
                              onChange={handleSignatureUpload}
                              disabled={isUploadingSignature}
                            />
                            <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium text-foreground hover:bg-slate-50 dark:hover:bg-slate-800 transition">
                              <Upload className="w-3.5 h-3.5 text-muted-foreground" />
                              <span>{settingsForm.certificate_signature_url ? "Replace Signature Image" : "Upload Signature Image (PNG)"}</span>
                            </span>
                          </label>
                          {settingsForm.certificate_signature_url && (
                            <div className="flex items-center gap-2">
                              <img src={settingsForm.certificate_signature_url} alt="Signature" className="h-8 max-w-[100px] object-contain border rounded px-1 bg-white" />
                              <button
                                type="button"
                                onClick={() => setSettingsForm({ ...settingsForm, certificate_signature_url: "" })}
                                className="text-red-500 hover:text-red-600 text-xs"
                              >
                                Remove
                              </button>
                            </div>
                          )}
                        </div>

                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setIsPreviewCertModalOpen(true)}
                          className="gap-2 text-xs h-10 border-amber-500/50 text-amber-600 dark:text-amber-400 hover:bg-amber-500/10"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Live Preview Certificate</span>
                        </Button>
                      </div>
                    </>
                  ) : (
                    /* Custom Certificate Mode: ONLY Date & Student Name Options */
                    <div className="pt-2 space-y-4 border-t border-border/40">
                      <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 text-amber-800 dark:text-amber-300 text-xs">
                        <p className="font-semibold">Custom Certificate Mode</p>
                        <p className="text-[11px] mt-0.5 opacity-90">
                          Your custom certificate background has pre-designed branding and layout. Use the options below to customize the placement, styling, and text for the <strong>Student Name</strong> and <strong>Issue Date</strong>.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* 1. Student Name Options */}
                        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 space-y-3">
                          <div className="flex items-center justify-between border-b pb-2">
                            <span className="text-xs font-bold text-foreground">1. Student Name Options</span>
                            <span className="text-[11px] text-muted-foreground font-mono">Y: {settingsForm.certificate_name_y ?? 320}px</span>
                          </div>

                          <div className="space-y-1">
                            <Label className="text-[11px] font-semibold text-foreground">Candidate / Student Name (Preview Name)</Label>
                            <Input
                              value={settingsForm.certificate_sample_student_name || ""}
                              onChange={(e) => setSettingsForm({ ...settingsForm, certificate_sample_student_name: e.target.value })}
                              placeholder="e.g. John Doe or Student Name"
                              className="h-8 text-xs bg-background"
                            />
                          </div>

                          <div className="space-y-1">
                            <div className="flex justify-between text-[11px] text-muted-foreground">
                              <span>Vertical Position (Top to Bottom)</span>
                              <span>{settingsForm.certificate_name_y ?? 320}px</span>
                            </div>
                            <input
                              type="range"
                              min="100"
                              max="600"
                              value={settingsForm.certificate_name_y ?? 320}
                              onChange={(e) => setSettingsForm({ ...settingsForm, certificate_name_y: Number(e.target.value) })}
                              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-2 pt-1">
                            <div className="space-y-1">
                              <Label className="text-[11px]">Font Size (px)</Label>
                              <Input
                                type="number"
                                min="20"
                                max="80"
                                value={settingsForm.certificate_name_size ?? 46}
                                onChange={(e) => setSettingsForm({ ...settingsForm, certificate_name_size: Number(e.target.value) })}
                                className="h-8 text-xs bg-background"
                              />
                            </div>
                            <div className="space-y-1">
                              <Label className="text-[11px]">Text Color</Label>
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="color"
                                  value={settingsForm.certificate_name_color || "#111827"}
                                  onChange={(e) => setSettingsForm({ ...settingsForm, certificate_name_color: e.target.value })}
                                  className="w-7 h-8 p-0 border rounded cursor-pointer"
                                />
                                <Input
                                  value={settingsForm.certificate_name_color || "#111827"}
                                  onChange={(e) => setSettingsForm({ ...settingsForm, certificate_name_color: e.target.value })}
                                  className="h-8 text-[11px] font-mono px-2 bg-background"
                                />
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* 2. Certificate Date Options */}
                        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 space-y-3">
                          <div className="flex items-center justify-between border-b pb-2">
                            <span className="text-xs font-bold text-foreground">2. Certificate Date Options</span>
                            <span className="text-[11px] text-muted-foreground font-mono">Y: {settingsForm.certificate_date_y ?? 540}px</span>
                          </div>

                          <div className="space-y-1">
                            <Label className="text-[11px] font-semibold text-foreground">Custom Issue Date (Leave blank for auto completion date)</Label>
                            <Input
                              value={settingsForm.certificate_custom_date || ""}
                              onChange={(e) => setSettingsForm({ ...settingsForm, certificate_custom_date: e.target.value })}
                              placeholder="e.g. 24 October 2026 or leave blank"
                              className="h-8 text-xs bg-background"
                            />
                          </div>

                          <div className="space-y-1">
                            <div className="flex justify-between text-[11px] text-muted-foreground">
                              <span>Vertical Position (Top to Bottom)</span>
                              <span>{settingsForm.certificate_date_y ?? 540}px</span>
                            </div>
                            <input
                              type="range"
                              min="100"
                              max="620"
                              value={settingsForm.certificate_date_y ?? 540}
                              onChange={(e) => setSettingsForm({ ...settingsForm, certificate_date_y: Number(e.target.value) })}
                              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary"
                            />
                          </div>

                          <div className="grid grid-cols-3 gap-2 pt-1">
                            <div className="space-y-1">
                              <Label className="text-[11px]">Font Size</Label>
                              <Input
                                type="number"
                                min="10"
                                max="40"
                                value={settingsForm.certificate_date_size ?? 16}
                                onChange={(e) => setSettingsForm({ ...settingsForm, certificate_date_size: Number(e.target.value) })}
                                className="h-8 text-xs bg-background"
                              />
                            </div>
                            <div className="space-y-1">
                              <Label className="text-[11px]">Alignment</Label>
                              <select
                                value={settingsForm.certificate_date_align || "center"}
                                onChange={(e) => setSettingsForm({ ...settingsForm, certificate_date_align: e.target.value })}
                                className="h-8 text-xs w-full rounded-md border border-input bg-background px-2"
                              >
                                <option value="center">Center</option>
                                <option value="left">Left</option>
                                <option value="right">Right</option>
                              </select>
                            </div>
                            <div className="space-y-1">
                              <Label className="text-[11px]">Color</Label>
                              <div className="flex items-center gap-1">
                                <input
                                  type="color"
                                  value={settingsForm.certificate_date_color || "#374151"}
                                  onChange={(e) => setSettingsForm({ ...settingsForm, certificate_date_color: e.target.value })}
                                  className="w-6 h-8 p-0 border rounded cursor-pointer"
                                />
                                <Input
                                  value={settingsForm.certificate_date_color || "#374151"}
                                  onChange={(e) => setSettingsForm({ ...settingsForm, certificate_date_color: e.target.value })}
                                  className="h-8 text-[10px] font-mono px-1 bg-background"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-end pt-2">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setIsPreviewCertModalOpen(true)}
                          className="gap-2 text-xs h-10 border-amber-500/50 text-amber-600 dark:text-amber-400 hover:bg-amber-500/10"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Live Preview Custom Certificate</span>
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>


<div className="flex justify-end">

              <Button type="submit" disabled={isUpdatingCourse} className="gap-2 bg-primary text-white h-11 px-6 shadow-md shadow-primary/20">

                <Save className="w-4 h-4" />

                <span>{isUpdatingCourse ? "Saving..." : "Save All Settings"}</span>

              </Button>

            </div>

          </form>

        </TabsContent>

        {/* Affiliate & Referrals Tab Content */}
        <TabsContent active={activeTab === "affiliate"} className="space-y-6 mt-6">
          {/* Top Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-card border border-border/60 rounded-xl p-4 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Total Affiliates</p>
                <h4 className="text-2xl font-bold text-foreground mt-1">{affiliatesData.length}</h4>
              </div>
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-card border border-border/60 rounded-xl p-4 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Total Clicks</p>
                <h4 className="text-2xl font-bold text-foreground mt-1">
                  {affiliatesData.reduce((acc, curr) => acc + (curr.clicks_count || 0), 0)}
                </h4>
              </div>
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
                <Share2 className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-card border border-border/60 rounded-xl p-4 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Total Conversions</p>
                <h4 className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                  {affiliatesData.reduce((acc, curr) => acc + (curr.conversions_count || 0), 0)}
                </h4>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                <CheckCircle className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-card border border-border/60 rounded-xl p-4 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Pending Payouts</p>
                <h4 className="text-2xl font-bold text-amber-500 mt-1">
                  ₹{affiliatesData.reduce((acc, curr) => acc + (curr.pending_amount || 0), 0)}
                </h4>
              </div>
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
                <DollarSign className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Affiliates List Card */}
          <div className="bg-card border border-border/60 rounded-xl overflow-hidden shadow-sm">
            <div className="p-4 sm:p-5 border-b border-border/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-foreground">Affiliate Partners & Promoters</h3>
                <p className="text-xs text-muted-foreground">Track students referring this course, clicks, conversions, and process payouts</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={fetchAffiliates}
                disabled={affiliatesLoading}
                className="text-xs h-9 px-3 gap-1.5 self-start sm:self-auto"
              >
                <span>{affiliatesLoading ? "Refreshing..." : "Refresh Stats"}</span>
              </Button>
            </div>

            {affiliatesLoading ? (
              <div className="py-12 flex flex-col items-center justify-center space-y-3">
                <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin" />
                <p className="text-xs text-muted-foreground">Loading affiliate records...</p>
              </div>
            ) : affiliatesData.length === 0 ? (
              <div className="py-16 px-4 text-center max-w-md mx-auto space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto">
                  <Share2 className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-semibold text-foreground">No Affiliate Promoters Yet</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  When enrolled students click <strong>&quot;Refer &amp; Earn&quot;</strong> in their classroom player, their unique link and referral stats will appear here automatically.
                </p>
                <div className="pt-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setActiveTab("settings")}
                    className="text-xs rounded-lg gap-1.5"
                  >
                    <Settings className="w-3.5 h-3.5" />
                    <span>Configure Referral Commission</span>
                  </Button>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-muted/40 text-muted-foreground uppercase font-semibold text-[10px] tracking-wider border-b border-border/40">
                    <tr>
                      <th className="py-3 px-4">Promoter</th>
                      <th className="py-3 px-4">Referral Code</th>
                      <th className="py-3 px-4 text-center">Clicks</th>
                      <th className="py-3 px-4 text-center">Conversions</th>
                      <th className="py-3 px-4 text-right">Earned</th>
                      <th className="py-3 px-4 text-right">Pending</th>
                      <th className="py-3 px-4">Payout UPI</th>
                      <th className="py-3 px-4 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/40">
                    {affiliatesData.map((aff: any) => (
                      <tr key={aff._id} className="hover:bg-muted/20 transition-colors">
                        <td className="py-3 px-4 font-medium text-foreground">
                          <div>{aff.promoter_name || "Student"}</div>
                          <div className="text-[11px] text-muted-foreground">{aff.promoter_phone}</div>
                        </td>
                        <td className="py-3 px-4 font-mono font-semibold text-primary">
                          {aff.affiliate_code}
                        </td>
                        <td className="py-3 px-4 text-center font-medium">
                          {aff.clicks_count || 0}
                        </td>
                        <td className="py-3 px-4 text-center font-semibold text-emerald-600 dark:text-emerald-400">
                          {aff.conversions_count || 0}
                        </td>
                        <td className="py-3 px-4 text-right font-medium">
                          ₹{aff.total_earned || 0}
                        </td>
                        <td className="py-3 px-4 text-right font-bold text-amber-500">
                          ₹{aff.pending_amount || 0}
                        </td>
                        <td className="py-3 px-4 font-mono text-[11px]">
                          {aff.payout_upi || <span className="text-muted-foreground italic">Not provided</span>}
                        </td>
                        <td className="py-3 px-4 text-center">
                          {aff.pending_amount > 0 ? (
                            <Button
                              size="sm"
                              onClick={() => handlePayoutAffiliate(aff._id, aff.pending_amount)}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] h-7 px-2.5 rounded-lg shadow-sm"
                            >
                              Pay ₹{aff.pending_amount}
                            </Button>
                          ) : (
                            <span className="text-[11px] text-muted-foreground font-medium">Settled ✓</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </TabsContent>

        {/* TAB 4: LIVE WEBINARS */}
        <TabsContent active={activeTab === "webinars"} className="space-y-6 mt-6">
          <CourseWebinarsTab
            courseId={courseId}
            courseSlug={course?.slug || ""}
            courseTitle={course?.title || ""}
          />
        </TabsContent>

        {/* TAB 5: STUDENT COMMUNITY & DOUBTS */}
        <TabsContent active={activeTab === "community"} className="space-y-6 mt-6">
          <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800">
            <div className="mb-4">
              <h3 className="text-base font-bold text-white">Student Community & Doubts Forum</h3>
              <p className="text-xs text-slate-400">View questions, audio voice notes, and answer student doubts directly.</p>
            </div>
            <CourseCommunityTab
              courseSlug={course?.slug || ""}
              courseTitle={course?.title || ""}
              currentLesson={null}
            />
          </div>
        </TabsContent>
      </Tabs>



      {/* Add / Edit Section Modal */}

      <Dialog open={isSectionModalOpen} onOpenChange={setIsSectionModalOpen}>

        <DialogContent className="sm:max-w-[450px]">

          <DialogHeader>

            <DialogTitle className="text-lg font-bold">

              {sectionModalMode === "create" ? "Add New Module Section" : "Edit Section"}

            </DialogTitle>

            <DialogDescription>

              Group your lessons logically into modules (e.g. &ldquo;Module 1: Foundations&rdquo;)

            </DialogDescription>

          </DialogHeader>

          <form onSubmit={handleSaveSection} className="space-y-4 py-2">

            <div className="space-y-1.5">

              <Label className="text-xs font-semibold">Section Title *</Label>

              <Input 

                placeholder="e.g. Module 1: WhatsApp Cloud API Setup"

                value={sectionTitle}

                onChange={(e) => setSectionTitle(e.target.value)}

                required

              />

            </div>

            <DialogFooter>

              <Button type="button" variant="outline" onClick={() => setIsSectionModalOpen(false)}>

                Cancel

              </Button>

              <Button type="submit" disabled={isAddingSection} className="bg-primary text-white">

                {isAddingSection ? "Saving..." : "Save Section"}

              </Button>

            </DialogFooter>

          </form>

        </DialogContent>

      </Dialog>



      {/* Add / Edit Lesson Modal */}

      <Dialog open={isLessonModalOpen} onOpenChange={setIsLessonModalOpen}>
        <DialogContent className="sm:max-w-[650px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold flex items-center gap-2">
              {lessonForm.content_type === "quiz" ? (
                <FileQuestion className="w-5 h-5 text-purple-600" />
              ) : (
                <Video className="w-5 h-5 text-primary" />
              )}
              {lessonModalMode === "create" ? "Add New Lesson" : "Edit Lesson"}
            </DialogTitle>
            <DialogDescription>
              Upload course video directly or build interactive assessment quizzes for your students.
            </DialogDescription>
          </DialogHeader>

          {/* Lesson Type Tabs */}
          <div className="flex items-center gap-2 p-1 bg-slate-100 dark:bg-white/5 rounded-xl border border-slate-200 dark:border-white/10">
            <button
              type="button"
              onClick={() => setLessonForm((prev: any) => ({ ...prev, content_type: "video" }))}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                lessonForm.content_type !== "quiz"
                  ? "bg-white dark:bg-(--card-color) text-primary shadow-sm"
                  : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Video className="w-4 h-4" />
              <span>Video Lesson</span>
            </button>
            <button
              type="button"
              onClick={() => setLessonForm((prev: any) => ({ ...prev, content_type: "quiz" }))}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                lessonForm.content_type === "quiz"
                  ? "bg-white dark:bg-(--card-color) text-purple-600 shadow-sm"
                  : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <FileQuestion className="w-4 h-4" />
              <span>Interactive Quiz</span>
            </button>
          </div>

          <form onSubmit={handleSaveLesson} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Lesson / Quiz Title *</Label>
              <Input 
                placeholder="e.g. Module 1 Masterclass or Knowledge Check Quiz"
                value={lessonForm.title}
                onChange={(e) => setLessonForm((prev: any) => ({ ...prev, title: e.target.value }))}
                required
              />
            </div>

            {/* VIDEO LESSON FIELDS */}
            {lessonForm.content_type !== "quiz" && (
              <>
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Video Provider</Label>
                    <select 
                      value={lessonForm.video_source || "direct"}
                      onChange={(e: any) => setLessonForm((prev: any) => ({ ...prev, video_source: e.target.value }))}
                      className="w-full h-10 px-3 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-(--card-color) text-xs font-medium"
                    >
                      <option value="direct">Direct File Upload (MP4/WebM)</option>
                      <option value="youtube">YouTube (Unlisted)</option>
                      <option value="vimeo">Vimeo</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold flex items-center gap-1">
                      <Sliders className="w-3 h-3 text-primary" /> Video Quality
                    </Label>
                    <select 
                      value={lessonForm.video_quality || "auto"}
                      onChange={(e: any) => setLessonForm((prev: any) => ({ ...prev, video_quality: e.target.value }))}
                      className="w-full h-10 px-3 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-(--card-color) text-xs font-medium"
                    >
                      <option value="auto">Auto (Adaptive Clarity)</option>
                      <option value="1080p">1080p (Full HD Clarity)</option>
                      <option value="720p">720p (HD Clarity)</option>
                      <option value="480p">480p (Standard Clarity)</option>
                      <option value="360p">360p (Low Data Clarity)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Duration (Mins)</Label>
                    <Input 
                      type="number"
                      placeholder="12"
                      value={lessonForm.duration || ""}
                      onChange={(e) => setLessonForm((prev: any) => ({ ...prev, duration: Number(e.target.value) }))}
                    />
                  </div>
                </div>

                {/* Direct File Upload UI */}
                {lessonForm.video_source === "direct" && (
                  <div className="space-y-2">
                    <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Upload Video from Desktop
                    </Label>
                    <div className="relative border-2 border-dashed border-primary/30 hover:border-primary bg-primary/5 rounded-xl p-5 text-center cursor-pointer transition-colors group">
                      <input
                        type="file"
                        accept="video/mp4,video/webm,video/ogg,video/quicktime"
                        onChange={handleVideoUpload}
                        disabled={isUploadingVideo}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                      />
                      <div className="flex flex-col items-center justify-center gap-2">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                          <Upload className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-900 dark:text-white">
                            {isUploadingVideo ? `Uploading Video... ${uploadProgress}%` : "Click or Drag & Drop Video File to Upload"}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            Supported: MP4, WebM, MOV, MKV (Up to 1GB)
                          </p>
                        </div>
                      </div>

                      {isUploadingVideo && (
                        <div className="w-full bg-slate-200 dark:bg-white/10 rounded-full h-2 mt-3 overflow-hidden">
                          <div
                            className="bg-primary h-2 rounded-full transition-all duration-300"
                            style={{ width: `${uploadProgress}%` }}
                          />
                        </div>
                      )}
                    </div>

                    {lessonForm.video_url && (
                      <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between text-xs text-emerald-700 dark:text-emerald-300">
                        <div className="flex items-center gap-2 truncate max-w-[80%]">
                          <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                          <span className="truncate font-mono">{lessonForm.video_url}</span>
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-500 text-white px-2 py-0.5 rounded">
                          Uploaded
                        </span>
                      </div>
                    )}
                  </div>
                )}

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">
                    {lessonForm.video_source === "direct" ? "Video File URL (Server Link)" : "Video URL *"}
                  </Label>
                  <Input 
                    placeholder={lessonForm.video_source === "direct" ? "Server file link or paste MP4 link" : "e.g. https://www.youtube.com/watch?v=dQw4w9WgXcQ"}
                    value={lessonForm.video_url || ""}
                    onChange={(e) => setLessonForm((prev: any) => ({ ...prev, video_url: e.target.value }))}
                    required={lessonForm.video_source !== "direct"}
                  />
                  {lessonForm.video_source !== "direct" && (
                    <p className="text-[11px] text-slate-400">
                      Tip: You can use free YouTube Unlisted videos so only your enrolled students can watch.
                    </p>
                  )}
                </div>

                {/* LESSON THUMBNAIL SECTION (GoHighLevel Studio Style) */}
                <div className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <ImageIcon className="w-3.5 h-3.5 text-primary" />
                        Lesson Thumbnail
                      </Label>
                      <p className="text-[11px] text-slate-500">
                        Custom cover image for syllabus & player (Recommended 1280x720, 16:9)
                      </p>
                    </div>
                    {lessonForm.thumbnail_url && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setLessonForm((prev: any) => ({ ...prev, thumbnail_url: "" }))}
                        className="h-7 text-xs text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                      >
                        <Trash2 className="w-3.5 h-3.5 mr-1" /> Remove
                      </Button>
                    )}
                  </div>

                  {lessonForm.thumbnail_url ? (
                    <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-white/10 group aspect-video max-h-48 bg-black">
                      <img
                        src={lessonForm.thumbnail_url}
                        alt="Lesson Thumbnail Preview"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                        <label className="cursor-pointer bg-white text-slate-900 px-3 py-1.5 rounded-lg text-xs font-semibold shadow hover:bg-slate-100 transition-all flex items-center gap-1.5">
                          <Upload className="w-3.5 h-3.5" />
                          Change Thumbnail
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp,image/jpg"
                            onChange={handleLessonThumbnailUpload}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>
                  ) : (
                    <div className="relative border-2 border-dashed border-primary/30 hover:border-primary/60 bg-primary/5 rounded-xl p-5 text-center cursor-pointer transition-colors group">
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/jpg"
                        onChange={handleLessonThumbnailUpload}
                        disabled={isUploadingLessonThumbnail}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                      />
                      <div className="flex flex-col items-center justify-center gap-2">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                          <ImageIcon className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-900 dark:text-white">
                            {isUploadingLessonThumbnail ? "Uploading Thumbnail..." : "Click or Drag & Drop to Upload Custom Thumbnail"}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            Supported: PNG, JPG, JPEG, WebP (Max 20MB, 1280x720)
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Video Preview & Set Frame as Thumbnail Option */}
                  {lessonForm.video_url && lessonForm.video_source === "direct" && (
                    <div className="pt-2 border-t border-slate-200 dark:border-white/10 flex items-center justify-between">
                      <video
                        id="lesson-preview-video"
                        src={lessonForm.video_url}
                        className="hidden"
                        crossOrigin="anonymous"
                        preload="metadata"
                      />
                      <span className="text-[11px] text-slate-500">
                        Capture thumbnail directly from current video?
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleCaptureVideoThumbnail}
                        disabled={isUploadingLessonThumbnail}
                        className="h-7 text-xs border-primary/40 text-primary hover:bg-primary/10"
                      >
                        <ImageIcon className="w-3.5 h-3.5 mr-1" />
                        Set Current Frame as Thumbnail
                      </Button>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* QUIZ BUILDER FIELDS */}
            {lessonForm.content_type === "quiz" && (
              <div className="space-y-4 p-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-3">
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                      Quiz Assessment Configuration
                    </h4>
                    <p className="text-[11px] text-slate-500">Students must achieve passing % to unlock completion</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Label className="text-xs font-medium text-slate-600 dark:text-slate-400">Passing %</Label>
                    <Input
                      type="number"
                      min={1}
                      max={100}
                      className="w-18 h-8 text-xs font-bold text-center"
                      value={lessonForm.quiz_data?.passing_percentage ?? 70}
                      onChange={(e) => setLessonForm((prev: any) => ({
                        ...prev,
                        quiz_data: {
                          ...(prev.quiz_data || {}),
                          passing_percentage: Number(e.target.value) || 70,
                          questions: prev.quiz_data?.questions || []
                        }
                      }))}
                    />
                  </div>
                </div>

                {/* Question List */}
                <div className="space-y-4">
                  {(lessonForm.quiz_data?.questions || []).map((q: any, qIdx: number) => (
                    <div key={qIdx} className="p-3.5 rounded-xl bg-white dark:bg-(--card-color) border border-slate-200 dark:border-white/10 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-purple-600 flex items-center gap-1.5">
                          <span className="w-5 h-5 rounded-full bg-purple-100 dark:bg-purple-900/40 text-purple-600 flex items-center justify-center text-[11px]">
                            {qIdx + 1}
                          </span>
                          Question {qIdx + 1}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveQuizQuestion(qIdx)}
                          className="h-7 w-7 p-0 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                          disabled={(lessonForm.quiz_data?.questions || []).length <= 1}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>

                      <Input
                        placeholder="Enter question text..."
                        value={q.question}
                        onChange={(e) => handleUpdateQuizQuestion(qIdx, "question", e.target.value)}
                        className="text-xs font-medium"
                      />

                      {/* Options */}
                      <div className="space-y-2">
                        <Label className="text-[11px] font-semibold text-slate-500 flex items-center justify-between">
                          <span>Answer Options (Select correct radio button)</span>
                          <span className="text-primary font-bold text-[10px]">
                            Correct: Option {String.fromCharCode(65 + (q.correct_answer_index || 0))}
                          </span>
                        </Label>
                        {(q.options || ["", "", "", ""]).map((opt: string, optIdx: number) => (
                          <div key={optIdx} className="flex items-center gap-2">
                            <input
                              type="radio"
                              name={`correct-answer-${qIdx}`}
                              checked={q.correct_answer_index === optIdx}
                              onChange={() => handleUpdateQuizQuestion(qIdx, "correct_answer_index", optIdx)}
                              className="w-4 h-4 text-primary cursor-pointer"
                            />
                            <span className="text-xs font-bold text-slate-400 w-4">
                              {String.fromCharCode(65 + optIdx)}
                            </span>
                            <Input
                              placeholder={`Option ${String.fromCharCode(65 + optIdx)}...`}
                              value={opt}
                              onChange={(e) => handleUpdateQuizOption(qIdx, optIdx, e.target.value)}
                              className="text-xs h-8"
                            />
                          </div>
                        ))}
                      </div>

                      {/* Explanation */}
                      <div className="space-y-1">
                        <Label className="text-[11px] text-slate-400">Explanation (Optional)</Label>
                        <Input
                          placeholder="Why is this answer correct? Shown after submission."
                          value={q.explanation || ""}
                          onChange={(e) => handleUpdateQuizQuestion(qIdx, "explanation", e.target.value)}
                          className="text-xs h-8 bg-slate-50/50 dark:bg-white/5"
                        />
                      </div>
                    </div>
                  ))}

                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleAddQuizQuestion}
                    className="w-full text-xs font-semibold gap-1.5 border-dashed border-purple-300 dark:border-purple-800 text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950/20"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Another Question</span>
                  </Button>
                </div>
              </div>
            )}

            {/* Free Preview switch */}
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/5 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-900 dark:text-white">Free Preview Lesson</p>
                <p className="text-[11px] text-slate-500">Allow prospective students to view without logging in</p>
              </div>
              <Switch 
                checked={lessonForm.is_free_preview}
                onCheckedChange={(checked) => setLessonForm((prev: any) => ({ ...prev, is_free_preview: checked }))}
              />
            </div>

            {/* Article / Notes */}
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Lesson Notes & Resources (Optional)</Label>
              <Textarea 
                rows={3}
                placeholder="Add key notes, downloadable links, or assignment instructions..."
                value={lessonForm.article_content || ""}
                onChange={(e) => setLessonForm((prev: any) => ({ ...prev, article_content: e.target.value }))}
              />
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setIsLessonModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isAddingLesson || isUpdatingLesson || isUploadingVideo} className="bg-primary text-white">
                {isAddingLesson || isUpdatingLesson ? "Saving..." : "Save Lesson"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>



            {/* Live Certificate Preview Modal */}
      <Dialog open={isPreviewCertModalOpen} onOpenChange={setIsPreviewCertModalOpen}>
        <DialogContent className="sm:max-w-[850px] p-6">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              <span>Certificate Live Preview</span>
            </DialogTitle>
            <DialogDescription className="text-xs">
              This preview shows how your certificate will be generated and issued upon course completion.
            </DialogDescription>
          </DialogHeader>

          <div className="py-2 flex justify-center items-center bg-slate-100 dark:bg-slate-900/60 p-2 rounded-xl">
            <canvas
              id="builderCertPreviewCanvas"
              ref={(el) => { if (el && isPreviewCertModalOpen) drawBuilderCertificatePreview(el); }}
              width={1000}
              height={650}
              className="w-full h-auto max-h-[60vh] object-contain rounded-xl shadow-2xl border border-slate-200"
            />
          </div>

          <DialogFooter className="pt-2 flex items-center justify-between">
            <p className="text-xs text-muted-foreground">Active Template: <span className="font-semibold text-foreground uppercase">{settingsForm.certificate_template_type}</span></p>
            <Button type="button" onClick={() => setIsPreviewCertModalOpen(false)} className="text-xs h-9 px-4">
              Close Preview
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>


      {/* Delete Confirm Modal */}

      <ConfirmModal 

        isOpen={!!deleteTarget}

        onClose={() => setDeleteTarget(null)}

        onConfirm={handleDeleteConfirm}

        title={`Delete ${deleteTarget?.type === "section" ? "Module Section" : "Lesson"}`}

        subtitle={`Are you sure you want to delete this ${deleteTarget?.type}? This action cannot be undone.`}

        confirmText="Delete"

        isLoading={isDeletingSection || isDeletingLesson}

      />

    </div>

  );

}
