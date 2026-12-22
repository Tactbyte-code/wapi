import CourseBuilder from "@/src/components/courses/CourseBuilder";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Course Curriculum Builder | ProfitEra Soft",
};

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function CourseDetailPage({ params }: PageProps) {
  const resolvedParams = await params;
  return (
    <div className="p-4 sm:p-8 bg-(--page-body-bg) dark:bg-(--dark-body) pt-0! min-h-full">
      <CourseBuilder courseId={resolvedParams.id} />
    </div>
  );
}
