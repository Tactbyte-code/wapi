import JustdialConnectPage from "@/src/components/justdial/JustdialConnectPage";

export const metadata = {
  title: "Justdial Connect",
  description: "Connect your Justdial vendor account to capture leads and automate WhatsApp replies.",
};

export default function JustdialConnectRoute() {
  return (
    <div className="p-4 pt-0! sm:p-8 bg-(--page-body-bg) dark:bg-(--dark-body)">
      <JustdialConnectPage />
    </div>
  );
}
