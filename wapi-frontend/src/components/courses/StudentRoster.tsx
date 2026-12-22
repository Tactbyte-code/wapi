/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  ArrowLeft, 
  Users, 
  UserPlus, 
  Search, 
  CheckCircle2, 
  Phone, 
  BookOpen, 
  Clock, 
  ExternalLink,
  MessageCircle,
  Award
} from "lucide-react";
import { 
  useGetAllStudentsQuery, 
  useGetCoursesQuery,
  useEnrollStudentManualMutation 
} from "@/src/redux/api/courseApi";
import { Button } from "@/src/elements/ui/button";
import { Badge } from "@/src/elements/ui/badge";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { Progress } from "@/src/elements/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/src/elements/ui/dialog";
import { toast } from "sonner";
import { IStudentEnrollment } from "@/src/types/course";

export default function StudentRoster() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCourseFilter, setSelectedCourseFilter] = useState<string>("all");
  const [isEnrollModalOpen, setIsEnrollModalOpen] = useState(false);

  const { data: coursesRes } = useGetCoursesQuery();
  const { data: studentsRes, isLoading, refetch } = useGetAllStudentsQuery({
    search: searchTerm,
    courseId: selectedCourseFilter !== "all" ? selectedCourseFilter : undefined,
  });

  const [enrollStudent, { isLoading: isEnrolling }] = useEnrollStudentManualMutation();

  const [manualForm, setManualForm] = useState({
    courseId: "",
    name: "",
    phone_number: "",
    email: "",
  });

  const courses = coursesRes?.data || [];
  const enrollments: IStudentEnrollment[] = studentsRes?.data || [];

  const handleManualEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualForm.courseId) {
      toast.error("Please select a course");
      return;
    }
    if (!manualForm.name.trim() || !manualForm.phone_number.trim()) {
      toast.error("Student name and phone number are required");
      return;
    }

    try {
      await enrollStudent(manualForm).unwrap();
      toast.success("Student successfully enrolled in course!");
      setIsEnrollModalOpen(false);
      setManualForm({
        courseId: "",
        name: "",
        phone_number: "",
        email: "",
      });
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to enroll student");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-(--card-color) p-6 rounded-2xl border border-slate-200/80 dark:border-(--card-border-color) shadow-sm">
        <div className="flex items-center gap-3">
          <Link href="/courses">
            <Button variant="outline" size="sm" className="h-9 w-9 p-0 rounded-lg">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-400">
                <Users className="w-5 h-5" />
              </span>
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">Student Roster & Enrollments</h1>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Monitor student video completion progress and manually enroll students with instant WhatsApp alerts.
            </p>
          </div>
        </div>

        <Button 
          onClick={() => setIsEnrollModalOpen(true)}
          className="h-11 px-5 gap-2 bg-primary text-white font-medium shadow-md shadow-primary/20"
        >
          <UserPlus className="w-4 h-4" />
          <span>Enroll Student Manually</span>
        </Button>
      </div>

      {/* Filter / Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <Input 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by student name or phone number..."
            className="pl-10 h-11 bg-white dark:bg-(--card-color) border-slate-200 dark:border-(--card-border-color)"
          />
        </div>

        <select 
          value={selectedCourseFilter}
          onChange={(e) => setSelectedCourseFilter(e.target.value)}
          className="h-11 px-4 rounded-xl border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) text-sm font-medium text-slate-700 dark:text-slate-200"
        >
          <option value="all">All Courses</option>
          {courses.map((c: any) => (
            <option key={c._id} value={c._id}>{c.title}</option>
          ))}
        </select>
      </div>

      {/* Roster Table */}
      <div className="bg-white dark:bg-(--card-color) rounded-2xl border border-slate-200/80 dark:border-(--card-border-color) shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-8 space-y-4 animate-pulse">
            {[1, 2, 3, 4].map(n => (
              <div key={n} className="h-12 bg-slate-100 dark:bg-white/5 rounded-xl" />
            ))}
          </div>
        ) : enrollments.length === 0 ? (
          <div className="text-center py-16 px-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-100 dark:bg-white/5 text-slate-400 flex items-center justify-center mb-3">
              <Users className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">No enrolled students yet</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
              Students will automatically appear here when they register via WhatsApp OTP or when you enroll them manually.
            </p>
            <Button onClick={() => setIsEnrollModalOpen(true)} className="gap-2 bg-primary text-white text-xs">
              <UserPlus className="w-4 h-4" />
              <span>Enroll Student Manually</span>
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/80 dark:bg-white/3 border-b border-slate-100 dark:border-white/5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">Student</th>
                  <th className="px-6 py-4">Course</th>
                  <th className="px-6 py-4">Progress</th>
                  <th className="px-6 py-4">Enrolled On</th>
                  <th className="px-6 py-4 text-right">Quick Contact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {enrollments.map((en: IStudentEnrollment) => {
                  const student = en.student;
                  const course = en.course;
                  const progress = Math.min(100, Math.max(0, en.progress_percentage || 0));

                  return (
                    <tr key={en.enrollment_id} className="hover:bg-slate-50/50 dark:hover:bg-white/2 transition-colors">
                      {/* Student info */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-sm">
                            {student?.name?.charAt(0)?.toUpperCase() || "S"}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900 dark:text-white">
                              {student?.name || "Student"}
                            </p>
                            <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                              <Phone className="w-3 h-3" />
                              +{student?.phone_number}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Course */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <BookOpen className="w-4 h-4 text-primary shrink-0" />
                          <span className="font-medium text-slate-800 dark:text-slate-200 line-clamp-1 max-w-[200px]">
                            {course?.title || "Course"}
                          </span>
                        </div>
                      </td>

                      {/* Progress */}
                      <td className="px-6 py-4 min-w-[180px]">
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-slate-700 dark:text-slate-300">
                              {progress}% Complete
                            </span>
                            {en.is_completed && (
                              <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-none text-[10px] px-1.5 py-0 flex items-center gap-1">
                                <Award className="w-3 h-3" />
                                <span>Certified</span>
                              </Badge>
                            )}
                          </div>
                          <Progress value={progress} className="h-1.5" />
                        </div>
                      </td>

                      {/* Enrolled On */}
                      <td className="px-6 py-4 text-xs text-slate-500">
                        {en.enrolled_at ? new Date(en.enrolled_at).toLocaleDateString() : "Recent"}
                      </td>

                      {/* Contact on WhatsApp */}
                      <td className="px-6 py-4 text-right">
                        {student?.phone_number && (
                          <a 
                            href={`https://wa.me/${student.phone_number.replace(/[^0-9]/g, "")}`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Button 
                              variant="outline" 
                              size="sm"
                              className="h-8 px-2.5 gap-1.5 text-xs text-emerald-600 border-emerald-200 hover:bg-emerald-50 dark:border-emerald-500/20 dark:hover:bg-emerald-500/10"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              <span>WhatsApp</span>
                            </Button>
                          </a>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Manual Enrollment Modal */}
      <Dialog open={isEnrollModalOpen} onOpenChange={setIsEnrollModalOpen}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-primary" />
              Enroll Student Manually
            </DialogTitle>
            <DialogDescription>
              Provide student details. If automated onboarding is enabled, a WhatsApp welcome message will be sent.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleManualEnroll} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Select Course *</Label>
              <select 
                value={manualForm.courseId}
                onChange={(e) => setManualForm({ ...manualForm, courseId: e.target.value })}
                className="w-full h-10 px-3 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-(--card-color) text-sm"
                required
              >
                <option value="">-- Choose Course --</option>
                {courses.map((c: any) => (
                  <option key={c._id} value={c._id}>{c.title}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Student Full Name *</Label>
              <Input 
                placeholder="e.g. Rahul Sharma"
                value={manualForm.name}
                onChange={(e) => setManualForm({ ...manualForm, name: e.target.value })}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">WhatsApp Phone Number *</Label>
              <Input 
                placeholder="e.g. 919876543210 (with country code)"
                value={manualForm.phone_number}
                onChange={(e) => setManualForm({ ...manualForm, phone_number: e.target.value })}
                required
              />
              <p className="text-[11px] text-slate-400">Include country code without + or spaces (e.g. 919876543210)</p>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Email Address (Optional)</Label>
              <Input 
                type="email"
                placeholder="e.g. rahul@example.com"
                value={manualForm.email}
                onChange={(e) => setManualForm({ ...manualForm, email: e.target.value })}
              />
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setIsEnrollModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isEnrolling} className="bg-primary text-white">
                {isEnrolling ? "Enrolling..." : "Enroll Student"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
