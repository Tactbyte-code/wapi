import LiveWebinars from "@/src/components/courses/LiveWebinars";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Live Webinars | AutoAds Solution",
  description: "Manage live and pre-recorded webinar sessions for your LMS courses.",
};

export default function LiveWebinarsPage() {
  return (
    <div className="p-4 sm:p-8 bg-(--page-body-bg) dark:bg-(--dark-body) pt-0! min-h-full">
      <LiveWebinars />
    </div>
  );
}
