/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  GraduationCap, 
  Plus, 
  BookOpen, 
  Users, 
  Eye, 
  Share2, 
  MoreVertical, 
  Trash2, 
  Edit, 
  CheckCircle, 
  Sparkles,
  ExternalLink,
  Search,
  Layers,
  ArrowRight
} from "lucide-react";
import { 
  useGetCoursesQuery, 
  useCreateCourseMutation, 
  useDeleteCourseMutation 
} from "@/src/redux/api/courseApi";
import { Button } from "@/src/elements/ui/button";
import { Badge } from "@/src/elements/ui/badge";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { Textarea } from "@/src/elements/ui/textarea";
import { Switch } from "@/src/elements/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/src/elements/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/src/elements/ui/dropdown-menu";
import { toast } from "sonner";
import ConfirmModal from "@/src/shared/ConfirmModal";
import { ICourse } from "@/src/types/course";

export default function CourseList() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [deleteCourseId, setDeleteCourseId] = useState<string | null>(null);

  const { data: coursesRes, isLoading, refetch } = useGetCoursesQuery();
  const [createCourse, { isLoading: isCreating }] = useCreateCourseMutation();
  const [deleteCourse, { isLoading: isDeleting }] = useDeleteCourseMutation();

  // Form state
  const [formData, setFormData] = useState({
    title: "",
    subtitle: "",
    description: "",
    thumbnail_url: "",
    category: "Marketing",
    level: "all_levels" as "beginner" | "intermediate" | "advanced" | "all_levels",
    is_free: true,
    price: 0,
    discount_price: 0,
    currency: "INR",
    allow_whatsapp_enrollment: true,
    whatsapp_welcome_msg: "Welcome to the course! Access your video lessons anytime here: {{classroom_link}}",
  });

  const courses = coursesRes?.data || [];
  const filteredCourses = courses.filter((c: ICourse) => 
    c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (c.category && c.category.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const totalCourses = courses.length;
  const publishedCourses = courses.filter((c: ICourse) => c.status === "published").length;
  const totalStudents = courses.reduce((sum: number, c: ICourse) => sum + (c.total_enrolled || 0), 0);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      toast.error("Please enter a course title");
      return;
    }

    try {
      const res = await createCourse(formData).unwrap();
      toast.success("Course created successfully!");
      setIsCreateOpen(false);
      setFormData({
        title: "",
        subtitle: "",
        description: "",
        thumbnail_url: "",
        category: "Marketing",
        level: "all_levels",
        is_free: true,
        price: 0,
        discount_price: 0,
        currency: "INR",
        allow_whatsapp_enrollment: true,
        whatsapp_welcome_msg: "Welcome to the course! Access your video lessons anytime here: {{classroom_link}}",
      });
      const createdId = res?.data?._id || (res?.data as any)?.id || (res?.data as any)?.course?._id;
      if (createdId) {
        router.push(`/courses/${createdId}`);
      }
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to create course");
    }
  };

  const handleDelete = async () => {
    if (!deleteCourseId) return;
    try {
      await deleteCourse(deleteCourseId).unwrap();
      toast.success("Course deleted successfully");
      setDeleteCourseId(null);
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to delete course");
    }
  };

  const copyShareLink = (slug: string) => {
    const url = `${window.location.origin}/learn/${slug}`;
    navigator.clipboard.writeText(url);
    toast.success("Classroom link copied to clipboard!");
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Metrics */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-(--card-color) p-6 rounded-2xl border border-slate-200/80 dark:border-(--card-border-color) shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-2 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <GraduationCap className="w-6 h-6" />
            </span>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Academy & Courses</h1>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Build, publish and monetize online masterclasses with zero video hosting fees & WhatsApp automated onboarding.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/courses/students">
            <Button variant="outline" className="h-11 px-4 gap-2 border-slate-200 dark:border-slate-800">
              <Users className="w-4 h-4 text-primary" />
              <span>Student Roster</span>
            </Button>
          </Link>
          <Button 
            onClick={() => setIsCreateOpen(true)}
            className="h-11 px-5 gap-2 bg-primary hover:bg-primary/90 text-white font-medium shadow-md shadow-primary/20"
          >
            <Plus className="w-4 h-4" />
            <span>Create Course</span>
          </Button>
        </div>
      </div>

      {/* Stats Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-(--card-color) border border-slate-200/80 dark:border-(--card-border-color) flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Courses</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{totalCourses}</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-600 flex items-center justify-center">
            <BookOpen className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-(--card-color) border border-slate-200/80 dark:border-(--card-border-color) flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Published</p>
            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">{publishedCourses}</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
            <CheckCircle className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-(--card-color) border border-slate-200/80 dark:border-(--card-border-color) flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Enrolled Students</p>
            <p className="text-2xl font-bold text-violet-600 dark:text-violet-400 mt-1">{totalStudents}</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-violet-50 dark:bg-violet-500/10 text-violet-600 flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <Input 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search courses by title or category..."
            className="pl-10 h-11 bg-white dark:bg-(--card-color) border-slate-200 dark:border-(--card-border-color)"
          />
        </div>
      </div>

      {/* Courses Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-72 rounded-2xl bg-slate-100 dark:bg-white/5 animate-pulse" />
          ))}
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="text-center py-16 px-4 bg-white dark:bg-(--card-color) rounded-2xl border border-dashed border-slate-300 dark:border-white/10">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-4">
            <GraduationCap className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">No courses created yet</h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto mt-1 mb-6">
            Launch your academy today. Upload videos from YouTube, Vimeo or direct MP4 and start selling or training on WhatsApp.
          </p>
          <Button onClick={() => setIsCreateOpen(true)} className="gap-2 bg-primary text-white">
            <Plus className="w-4 h-4" />
            <span>Create Your First Course</span>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course: ICourse) => {
            const courseId = course._id || (course as any).id;
            return (
            <div 
              key={courseId}
              onClick={() => router.push(`/courses/${courseId}`)}
              onMouseEnter={() => router.prefetch(`/courses/${courseId}`)}
              className="group bg-white dark:bg-(--card-color) rounded-2xl border border-slate-200/80 dark:border-(--card-border-color) hover:border-primary/40 dark:hover:border-primary/40 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col cursor-pointer"
            >
              {/* Thumbnail / Header */}
              <div className="relative h-44 w-full bg-gradient-to-tr from-slate-900 to-slate-800 overflow-hidden">
                {course.thumbnail_url ? (
                  <img 
                    src={course.thumbnail_url} 
                    alt={course.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-emerald-600/30 to-blue-600/20">
                    <GraduationCap className="w-12 h-12 text-white/60 mb-2" />
                    <span className="text-xs uppercase tracking-wider text-emerald-300 font-semibold">{course.category || "Masterclass"}</span>
                  </div>
                )}
                
                {/* Status Badge */}
                <div className="absolute top-3 left-3">
                  <Badge className={course.status === "published" 
                    ? "bg-emerald-500 text-white font-medium shadow-sm" 
                    : "bg-amber-500 text-white font-medium shadow-sm"
                  }>
                    {course.status === "published" ? "Live / Published" : "Draft"}
                  </Badge>
                </div>

                {/* Price Tag */}
                <div className="absolute bottom-3 right-3">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/95 dark:bg-black/90 text-slate-900 dark:text-white backdrop-blur shadow-sm">
                    {course.is_free ? "Free" : `₹${course.discount_price || course.price}`}
                  </span>
                </div>
              </div>

              {/* Body */}
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                  <span className="capitalize">{(course.level || "all_levels").replace("_", " ")}</span>
                  <span>•</span>
                  <span>{course.category || "General"}</span>
                  <span>•</span>
                  <span>{course.lesson_count || 0} Lessons</span>
                </div>

                <h3 className="font-bold text-slate-900 dark:text-white line-clamp-1 group-hover:text-primary transition-colors">
                  {course.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1 flex-1">
                  {course.subtitle || course.description || "Interactive masterclass with instant WhatsApp onboarding."}
                </p>

                <div 
                  className="flex items-center justify-between text-xs text-slate-500 pt-4 mt-4 border-t border-slate-100 dark:border-white/5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    <span>{course.student_count || course.total_enrolled || 0} Students</span>
                  </div>

                  <div className="flex items-center gap-1">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        copyShareLink(course.slug);
                      }}
                      className="h-8 w-8 p-0 text-slate-500 hover:text-primary"
                      title="Copy Classroom URL"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                    </Button>
                    <a 
                      href={`/learn/${course.slug}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center justify-center h-8 w-8 rounded-lg text-slate-500 hover:text-primary hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
                      title="Open Student Classroom"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-slate-500">
                          <MoreVertical className="w-3.5 h-3.5" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                        <DropdownMenuItem onClick={() => router.push(`/courses/${courseId}`)}>
                          <Edit className="w-4 h-4 mr-2" /> Edit Curriculum
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => copyShareLink(course.slug)}>
                          <Share2 className="w-4 h-4 mr-2" /> Share Link
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => setDeleteCourseId(courseId)}
                          className="text-red-600 focus:text-red-600"
                        >
                          <Trash2 className="w-4 h-4 mr-2" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>

                {/* Edit Curriculum Button */}
                <div className="mt-3 block" onClick={(e) => e.stopPropagation()}>
                  <Button 
                    onClick={() => router.push(`/courses/${courseId}`)}
                    className="w-full h-9 bg-slate-100 hover:bg-primary hover:text-white dark:bg-white/5 dark:hover:bg-primary text-slate-800 dark:text-slate-200 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5"
                  >
                    <span>Manage Curriculum & Lessons</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            </div>
            );
          })}
        </div>
      )}

      {/* Create Course Modal */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="sm:max-w-[550px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              Create New Course
            </DialogTitle>
            <DialogDescription>
              Set up your masterclass details. You can add video modules and lessons on the next screen.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateSubmit} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="title" className="text-xs font-semibold">Course Title *</Label>
              <Input 
                id="title"
                placeholder="e.g. WhatsApp Automation & CRM Masterclass"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="subtitle" className="text-xs font-semibold">Subtitle / Catchphrase</Label>
              <Input 
                id="subtitle"
                placeholder="e.g. Learn how to generate 10x leads and automate replies in 30 days"
                value={formData.subtitle}
                onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="category" className="text-xs font-semibold">Category</Label>
                <Input 
                  id="category"
                  placeholder="e.g. Marketing, Business, Tech"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="level" className="text-xs font-semibold">Skill Level</Label>
                <select 
                  id="level"
                  value={formData.level}
                  onChange={(e: any) => setFormData({ ...formData, level: e.target.value })}
                  className="w-full h-10 px-3 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-(--card-color) text-sm"
                >
                  <option value="all_levels">All Levels</option>
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="thumbnail_url" className="text-xs font-semibold">Thumbnail Image URL (Optional)</Label>
              <Input 
                id="thumbnail_url"
                placeholder="https://images.unsplash.com/... or cloud image"
                value={formData.thumbnail_url}
                onChange={(e) => setFormData({ ...formData, thumbnail_url: e.target.value })}
              />
            </div>

            {/* Pricing Section */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">Free Course</p>
                  <p className="text-xs text-slate-500">Allow instant student access without payment checkout</p>
                </div>
                <Switch 
                  checked={formData.is_free}
                  onCheckedChange={(checked) => setFormData({ ...formData, is_free: checked })}
                />
              </div>

              {!formData.is_free && (
                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-white/10">
                  <div className="space-y-1">
                    <Label className="text-xs font-semibold">Price (₹)</Label>
                    <Input 
                      type="number"
                      placeholder="1999"
                      value={formData.price || ""}
                      onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs font-semibold">Offer / Discount Price (₹)</Label>
                    <Input 
                      type="number"
                      placeholder="999"
                      value={formData.discount_price || ""}
                      onChange={(e) => setFormData({ ...formData, discount_price: Number(e.target.value) })}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* WhatsApp Automation Option */}
            <div className="p-4 rounded-xl bg-emerald-50/50 dark:bg-emerald-500/5 border border-emerald-200/60 dark:border-emerald-500/20 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">WhatsApp Onboarding</p>
                  <p className="text-xs text-slate-500">Send automated WhatsApp welcome message on enrollment</p>
                </div>
                <Switch 
                  checked={formData.allow_whatsapp_enrollment}
                  onCheckedChange={(checked) => setFormData({ ...formData, allow_whatsapp_enrollment: checked })}
                />
              </div>

              {formData.allow_whatsapp_enrollment && (
                <div className="space-y-1 pt-2 border-t border-emerald-200/40 dark:border-emerald-500/10">
                  <Label className="text-xs font-semibold">Welcome Template</Label>
                  <Textarea 
                    rows={2}
                    value={formData.whatsapp_welcome_msg}
                    onChange={(e) => setFormData({ ...formData, whatsapp_welcome_msg: e.target.value })}
                    className="text-xs"
                  />
                  <p className="text-[10px] text-slate-400">Variables available: &#123;&#123;name&#125;&#125;, &#123;&#123;course_title&#125;&#125;, &#123;&#123;classroom_link&#125;&#125;</p>
                </div>
              )}
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isCreating} className="bg-primary text-white">
                {isCreating ? "Creating..." : "Create & Build Curriculum"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <ConfirmModal 
        isOpen={!!deleteCourseId}
        onClose={() => setDeleteCourseId(null)}
        onConfirm={handleDelete}
        title="Delete Course"
        subtitle="Are you sure you want to delete this course? Students enrolled will lose access to the curriculum."
        confirmText="Delete Course"
        isLoading={isDeleting}
      />
    </div>
  );
}
