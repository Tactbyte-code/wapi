import IndiaMartConnectPage from "@/src/components/indiamart/IndiaMartConnectPage";

export const metadata = {
  title: "IndiaMart Connect",
  description: "Connect your IndiaMart seller account to capture buyer inquiries and automate WhatsApp replies.",
};

export default function IndiaMartConnectRoute() {
  return (
    <div className="p-4 pt-0! sm:p-8 bg-(--page-body-bg) dark:bg-(--dark-body)">
      <IndiaMartConnectPage />
    </div>
  );
}
