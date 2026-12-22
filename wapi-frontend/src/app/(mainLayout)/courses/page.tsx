import CourseList from "@/src/components/courses/CourseList";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Academy & Courses | ProfitEra Soft",
  description: "Create, publish and monetize online masterclasses with zero video hosting fees and WhatsApp automated delivery.",
};

export default function CoursesPage() {
  return (
    <div className="p-4 sm:p-8 bg-(--page-body-bg) dark:bg-(--dark-body) pt-0! min-h-full">
      <CourseList />
    </div>
  );
}
