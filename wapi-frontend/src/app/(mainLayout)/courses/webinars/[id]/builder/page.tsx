import WebinarRoomBuilder from "@/src/components/courses/WebinarRoomBuilder";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Watch Room Builder | AutoAds LMS",
  description: "Configure simulated live webinar room with chat simulation and timed offers.",
};

export default function WebinarBuilderPage() {
  return (
    <div className="p-4 sm:p-8 bg-(--page-body-bg) dark:bg-(--dark-body) pt-0! min-h-full">
      <WebinarRoomBuilder />
    </div>
  );
}
