import ClassroomPlayer from "@/src/components/classroom/ClassroomPlayer";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Online Classroom | ProfitEra Soft",
  description: "Interactive video learning platform with WhatsApp integration.",
};

interface LearnPageProps {
  params: Promise<{ courseSlug: string }>;
}

export default async function LearnCoursePage({ params }: LearnPageProps) {
  const resolvedParams = await params;
  return <ClassroomPlayer courseSlug={resolvedParams.courseSlug} />;
}
