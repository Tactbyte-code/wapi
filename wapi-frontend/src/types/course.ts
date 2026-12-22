export interface ICourse {
  _id: string;
  id?: string;
  workspace_id?: string;
  user_id?: string;
  title: string;
  slug: string;
  subtitle?: string;
  description?: string;
  thumbnail_url?: string;
  thumbnail?: string;
  banner_url?: string;
  level?: "beginner" | "intermediate" | "advanced" | "all_levels" | string;
  category?: string;
  tags?: string[];
  pricing_type?: string;
  price?: number;
  discount_price?: number;
  currency?: string;
  is_free?: boolean;
  payment_gateway_id?: string;
  allow_whatsapp_enrollment?: boolean;
  whatsapp_welcome_msg?: string;
  whatsapp_welcome_message?: string;
  whatsapp_completion_msg?: string;
  status?: "draft" | "published" | "archived" | string;
  total_enrolled?: number;
  total_students?: number;
  total_lessons?: number;
  lesson_count?: number;
  student_count?: number;
  rating?: number;
  sections?: ICourseSection[];
  created_at?: string;
  updated_at?: string;
}

export interface ICourseSection {
  _id: string;
  id?: string;
  course_id: string;
  title: string;
  description?: string;
  order: number;
  lessons?: ICourseLesson[];
  created_at?: string;
  updated_at?: string;
}

export interface ICourseLesson {
  _id: string;
  id?: string;
  course_id: string;
  section_id: string;
  title: string;
  order: number;
  content_type: "video" | "article" | "quiz" | "assignment" | string;
  video_source: "youtube" | "vimeo" | "direct" | "embed" | string;
  video_url?: string;
  thumbnail_url?: string;
  video_quality?: "auto" | "1080p" | "720p" | "480p" | "360p" | string;
  duration?: number;
  article_content?: string;
  attachments?: Array<{ title: string; url: string; file_type?: string }>;
  is_free_preview?: boolean;
  drip_days?: number;
  created_at?: string;
  updated_at?: string;
}

export interface IStudent {
  _id: string;
  id?: string;
  creator_user_id?: string;
  name: string;
  phone_number: string;
  email?: string;
  avatar?: string;
  status?: string;
  created_at?: string;
}

export interface IStudentEnrollment {
  enrollment_id: string;
  student: IStudent;
  course?: {
    _id: string;
    title: string;
    slug: string;
    thumbnail_url?: string;
  };
  progress_percentage: number;
  is_completed: boolean;
  completed_at?: string;
  enrolled_at: string;
  payment_status: "free" | "paid" | "refunded" | string;
}
