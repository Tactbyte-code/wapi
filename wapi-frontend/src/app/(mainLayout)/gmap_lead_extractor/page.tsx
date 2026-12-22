import GmapLeadExtractorPage from "@/src/components/gmap-leads/GmapLeadExtractorPage";

export const metadata = {
  title: "Google Maps Lead Extractor",
  description: "Extract verified local and B2B business leads from Google Maps and import them into Contacts.",
};

export default function GmapLeadExtractorRoute() {
  return (
    <div className="p-4 pt-0! sm:p-8 bg-(--page-body-bg) dark:bg-(--dark-body)">
      <GmapLeadExtractorPage />
    </div>
  );
}
