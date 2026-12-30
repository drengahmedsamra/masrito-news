"use client";

import { useEffect, useState } from "react";
import { Bell, BellRing, Download, Share, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding)
    .replace(/-/g, "+")
    .replace(/_/g, "/");
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function PwaManager() {
  const [isAdminRoute, setIsAdminRoute] = useState(false);
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(true);
  const [dismissed, setDismissed] = useState(true);
  const [pushSupported, setPushSupported] = useState(false);
  const [vapidPublicKey, setVapidPublicKey] = useState<string | null>(null);
  const [subscribed, setSubscribed] = useState(false);
  const [busyPush, setBusyPush] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      Boolean((navigator as { standalone?: boolean }).standalone);
    const ios =
      /iPad|iPhone|iPod/.test(navigator.userAgent) &&
      !(window as { MSStream?: unknown }).MSStream;

    const raf = requestAnimationFrame(() => {
      setIsAdminRoute(window.location.pathname.startsWith("/admin"));
      setIsStandalone(standalone);
      setIsIOS(ios);
      setDismissed(
        localStorage.getItem("masrito_pwa_banner_hidden") === "1"
      );
    });

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);

    if ("serviceWorker" in navigator) {
      const isHidden =
        localStorage.getItem("masrito_pwa_banner_hidden") === "1";

      navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .then(async (reg) => {
          if ("PushManager" in window && "Notification" in window) {
            setPushSupported(true);
            const existingSub = await reg.pushManager.getSubscription();
            setSubscribed(Boolean(existingSub));

            // Skip fetching VAPID key if user already subscribed or dismissed banner
            if (existingSub || isHidden) return;

            const cachedKey = localStorage.getItem("masrito_vapid_public_key");
            if (cachedKey) {
              setVapidPublicKey(cachedKey);
              return;
            }

            try {
              const keyRes = await fetch("/api/push/public-key");
              const keyData = (await keyRes.json()) as {
                enabled?: boolean;
                publicKey?: string | null;
              };
              if (keyData.enabled && keyData.publicKey) {
                setVapidPublicKey(keyData.publicKey);
                localStorage.setItem(
                  "masrito_vapid_public_key",
                  keyData.publicKey
                );
              }
            } catch {
              // ignore key fetch failure
            }
          }
        })
        .catch(() => {
          // ignore SW registration failure
        });
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const result = await deferredPrompt.userChoice;
    if (result.outcome === "accepted") {
      setDeferredPrompt(null);
      setIsStandalone(true);
    }
  };

  const handleSubscribePush = async () => {
    if (!vapidPublicKey || busyPush) return;
    setBusyPush(true);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setToast("يرجى السماح بالإشعارات من إعدادات المتصفح");
        setTimeout(() => setToast(""), 3500);
        return;
      }
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
      });
      const jsonSub = sub.toJSON();
      const res = await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(jsonSub),
      });
      if (res.ok) {
        setSubscribed(true);
        setToast("تم تفعيل إشعارات الأخبار العاجلة بنجاح");
        setTimeout(() => setToast(""), 3500);
      }
    } catch {
      setToast("تعذر تفعيل الإشعارات حالياً");
      setTimeout(() => setToast(""), 3500);
    } finally {
      setBusyPush(false);
    }
  };

  const handleDismiss = () => {
    localStorage.setItem("masrito_pwa_banner_hidden", "1");
    setDismissed(true);
  };

  if (isAdminRoute) return null;

  const showInstallUI = !isStandalone && (Boolean(deferredPrompt) || isIOS);
  const showPushUI = pushSupported && Boolean(vapidPublicKey) && !subscribed;

  if (dismissed || (!showInstallUI && !showPushUI && !toast)) {
    return null;
  }

  return (
    <div className="fixed bottom-3 left-3 right-3 sm:left-auto sm:right-4 sm:max-w-md z-40">
      <div className="rounded-2xl bg-[#0B111A] text-white border border-white/15 border-t-4 border-t-[#D90404] p-4 shadow-2xl space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-sm font-black text-white">
              تطبيق مصريتو نيوز على هاتفك
            </p>
            <p className="text-xs text-white/75">
              تصفح أسرع للأخبار مع تنبيهات الأخبار العاجلة فور وقوعها
            </p>
          </div>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="إغلاق"
            className="rounded-lg p-1 text-white/60 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {toast && (
          <p className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-bold text-[#ff8a8a]">
            {toast}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2">
          {deferredPrompt && !isStandalone && (
            <button
              type="button"
              onClick={handleInstallClick}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#D90404] px-3.5 py-2 text-xs font-black text-white hover:bg-[#A60303] transition-colors cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>تثبيت التطبيق</span>
            </button>
          )}

          {showPushUI && (
            <button
              type="button"
              onClick={handleSubscribePush}
              disabled={busyPush}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-white/20 transition-colors cursor-pointer disabled:opacity-60"
            >
              {busyPush ? (
                <BellRing className="h-3.5 w-3.5 animate-pulse" aria-hidden="true" />
              ) : (
                <Bell className="h-3.5 w-3.5 text-[#ff7070]" aria-hidden="true" />
              )}
              <span>{busyPush ? "جاري التفعيل..." : "تفعيل الإشعارات العاجلة"}</span>
            </button>
          )}
        </div>

        {isIOS && !isStandalone && (
          <p className="flex items-center gap-1.5 rounded-xl bg-white/5 px-3 py-2 text-[11px] text-white/85 leading-relaxed">
            <Share className="h-3.5 w-3.5 shrink-0 text-[#ff7070]" aria-hidden="true" />
            <span>
              على الآيفون: اضغط زر المشاركة بالأسفل ثم اختر{" "}
              <strong className="text-white">إضافة إلى الشاشة الرئيسية</strong>.
            </span>
          </p>
        )}
      </div>
    </div>
  );
}
