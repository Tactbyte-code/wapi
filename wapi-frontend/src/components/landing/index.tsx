"use client";

import Connect from "./Connect";
import Faq from "./Faq";
import Features from "./Features";
import Footer from "./Footer";
import Header from "./Header";
import Home from "./Home";
import HowItWorks from "./HowItWorks";
import PricingPlan from "./PricingPlan";
import TapTop from "./TapTop";
import Testimonial from "./Testimonial";
import { useGetLandingPageQuery } from "../../redux/api/landingPageApi";
import { useEffect } from "react";
import { useTheme } from "next-themes";
import { useAppSelector } from "../../redux/hooks";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/src/constants";

const Landing = () => {
  const { data: landingData } = useGetLandingPageQuery();
  const { theme, setTheme } = useTheme();
  const router = useRouter();
  const serverLandingEnabled = (landingData as any)?.data?.landing_page_enabled;

  useEffect(() => {
    if (serverLandingEnabled === false) {
      router.replace(ROUTES.Login);
    }
  }, [serverLandingEnabled, router]);

  useEffect(() => {
    const previousTheme = theme;
    setTheme("light");
    return () => {
      if (previousTheme) {
        setTheme(previousTheme);
      }
    };
  }, [setTheme, theme]);

  const rawData = (landingData as any)?.data || {};

  const defaultHero = {
    badge: "⚡ NEXT-GEN AI WHATSAPP CRM & AUTOMATION ENGINE",
    title: "Turn Every WhatsApp Chat into Revenue & Convert Leads in Seconds",
    description: "Automate your marketing, boost sales, and provide 24/7 AI-powered customer support on the Official WhatsApp Cloud API.",
    primary_button: { text: "Get Started Free" },
    secondary_button: { text: "Watch Demo" },
    hero_image: "/assets/images/slider-1.png",
  };

  const heroData = rawData.hero_section || defaultHero;

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Header />
      <Home data={heroData} />
      {rawData.features_section && <Features data={rawData.features_section} />}
      {rawData.platform_section && <HowItWorks data={rawData.platform_section} />}
      {rawData.pricing_section && <PricingPlan data={rawData.pricing_section} />}
      {rawData.testimonials_section && <Testimonial data={rawData.testimonials_section} />}
      {rawData.faq_section && <Faq data={rawData.faq_section} />}
      {rawData.contact_section && <Connect data={rawData.contact_section} />}
      {rawData.footer_section && <Footer data={rawData.footer_section} />}
      <TapTop />
    </div>
  );
};

export default Landing;
