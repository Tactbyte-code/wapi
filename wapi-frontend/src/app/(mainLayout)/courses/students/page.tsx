import StudentRoster from "@/src/components/courses/StudentRoster";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Student Roster | ProfitEra Soft",
  description: "View and manage enrolled course students and their completion progress.",
};

export default function StudentsPage() {
  return (
    <div className="p-4 sm:p-8 bg-(--page-body-bg) dark:bg-(--dark-body) pt-0! min-h-full">
      <StudentRoster />
    </div>
  );
}
