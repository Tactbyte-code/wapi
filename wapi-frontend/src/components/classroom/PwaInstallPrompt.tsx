/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect } from "react";
import { Download, Bell, X, Smartphone, Check } from "lucide-react";
import { Button } from "@/src/elements/ui/button";
import { toast } from "sonner";

export default function PwaInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>("default");

  useEffect(() => {
    // 1. Register Service Worker
    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => {
          console.log("Service Worker registered with scope:", reg.scope);
        })
        .catch((err) => {
          console.error("Service Worker registration failed:", err);
        });
    }

    // 2. Check if already installed
    if (typeof window !== "undefined") {
      if (window.matchMedia("(display-mode: standalone)").matches) {
        setIsInstalled(true);
      }
      if ("Notification" in window) {
        setNotificationPermission(Notification.permission);
      }
    }

    // 3. Listen for PWA Install Prompt
    const handleBeforeInstall = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      const isDismissed = localStorage.getItem("pwa_install_dismissed");
      if (!isDismissed) {
        setShowPrompt(true);
      }
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);

    window.addEventListener("appinstalled", () => {
      setIsInstalled(true);
      setShowPrompt(false);
      setDeferredPrompt(null);
      toast.success("App installed successfully! You can launch it from your home screen.");
    });

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) {
      toast("To install: Tap your browser menu (⋮ or Share) and select 'Add to Home Screen'.", {
        icon: "📲"
      });
      return;
    }

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setShowPrompt(false);
    }
    setDeferredPrompt(null);
  };

  const handleEnableNotifications = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      toast.error("Push notifications not supported on this device");
      return;
    }

    try {
      const permission = await Notification.requestPermission();
      setNotificationPermission(permission);
      if (permission === "granted") {
        toast.success("Live class & doubt alert notifications enabled!");
        if ("serviceWorker" in navigator) {
          const reg = await navigator.serviceWorker.ready;
          reg.showNotification("AutoAds LMS Alerts Enabled", {
            body: "Aapko live webinars aur teacher ke jawab ke alerts turant milenge!",
            icon: "/assets/logos/app.png"
          });
        }
      } else {
        toast.error("Notification permission denied");
      }
    } catch (e) {
      console.error(e);
    }
  };

  const dismissPrompt = () => {
    setShowPrompt(false);
    localStorage.setItem("pwa_install_dismissed", "true");
  };

  if (isInstalled && notificationPermission === "granted") return null;

  return (
    <div className="w-full bg-gradient-to-r from-emerald-950/80 via-slate-900 to-indigo-950/80 border-b border-emerald-500/20 px-4 py-2.5 text-xs text-white">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-center sm:text-left">
          <div className="w-7 h-7 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
            <Smartphone className="w-4 h-4" />
          </div>
          <div>
            <p className="font-semibold text-white">
              Install LMS App on Mobile or Desktop
            </p>
            <p className="text-[11px] text-slate-400">
              Get 1-click access from your home screen and instant live webinar alerts.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!isInstalled && (
            <Button
              type="button"
              onClick={handleInstallClick}
              size="sm"
              className="bg-emerald-500 hover:bg-emerald-600 text-white text-[11px] font-bold h-7 px-3 rounded-lg gap-1.5 shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Install App</span>
            </Button>
          )}

          {notificationPermission !== "granted" && (
            <Button
              type="button"
              onClick={handleEnableNotifications}
              size="sm"
              variant="outline"
              className="border-emerald-500/30 hover:bg-emerald-500/10 text-emerald-300 text-[11px] font-semibold h-7 px-3 rounded-lg gap-1.5"
            >
              <Bell className="w-3.5 h-3.5" />
              <span>Enable Alerts</span>
            </Button>
          )}

          <button
            type="button"
            onClick={dismissPrompt}
            className="text-slate-400 hover:text-white p-1 rounded transition-colors"
            title="Dismiss"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
