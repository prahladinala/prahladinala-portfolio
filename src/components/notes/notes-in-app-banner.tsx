"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Check, Copy, ExternalLink, X } from "lucide-react";
import { useNotesPwa } from "@/components/notes/notes-pwa-provider";
import {
  buildAndroidChromeIntentUrl,
  getInAppBrowserInfo,
  triggerHaptic,
} from "@/lib/notes-pwa";
import { toast } from "@/components/ui/toast";

const IN_APP_DISMISS_KEY = "prahlad-notes-inapp-banner-dismissed";

/**
 * Shown inside mobile social in-app browsers (like LinkedIn's WebView) where OS
 * WebAPK link capturing is bypassed, giving readers a 1-tap breakout to the installed PWA.
 */
export function NotesInAppBanner() {
  const { isInstalled, installChecked, installPlatform } = useNotesPwa();
  const [dismissed, setDismissed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [env, setEnv] = useState<{
    appName: string | null;
    isAndroid: boolean;
    intentUrl: string;
  }>({ appName: null, isAndroid: false, intentUrl: "" });

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      try {
        if (sessionStorage.getItem(IN_APP_DISMISS_KEY) === "1") {
          setDismissed(true);
        }
      } catch {
        // Ignore sessionStorage failures
      }
      const info = getInAppBrowserInfo();
      setEnv({
        appName: info.appName,
        isAndroid: info.isAndroid,
        intentUrl: info.isAndroid
          ? buildAndroidChromeIntentUrl(window.location.href)
          : "",
      });
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  if (
    !installChecked ||
    isInstalled ||
    installPlatform !== "in-app" ||
    dismissed
  ) {
    return null;
  }

  const handleDismiss = () => {
    triggerHaptic(6);
    setDismissed(true);
    try {
      sessionStorage.setItem(IN_APP_DISMISS_KEY, "1");
    } catch {
      // Ignore sessionStorage failures
    }
  };

  const handleCopy = async () => {
    triggerHaptic(8);
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast.success("Link copied! Open in Chrome or Safari.");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy link.");
    }
  };

  return (
    <div
      role="region"
      aria-label="Open in Digital Notes app"
      className="md:hidden mb-4 p-3 rounded-2xl border border-primary/30 bg-card/88 backdrop-blur-xl backdrop-saturate-150 ring-1 ring-inset ring-foreground/[0.05] flex items-center justify-between gap-2.5 shadow-sm print:hidden"
    >
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        <div className="w-9 h-9 rounded-xl bg-zinc-950 border border-border/70 flex items-center justify-center shrink-0 overflow-hidden">
          <Image
            src="/icons/notes-192.png"
            alt="Digital Notes"
            width={32}
            height={32}
            unoptimized
            className="w-8 h-8 object-contain"
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-foreground leading-tight truncate">
            Open in Notes App
          </p>
          <p className="text-[11px] text-muted-foreground leading-tight mt-0.5 truncate">
            {env.isAndroid
              ? `Switch from ${env.appName || "in-app"} browser`
              : "Tap Share → Open in Safari"}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {env.isAndroid && env.intentUrl ? (
          <a
            href={env.intentUrl}
            onClick={() => triggerHaptic(8)}
            className="inline-flex items-center gap-1 h-8 px-3 rounded-xl bg-primary text-primary-foreground text-xs font-semibold shadow-xs active:scale-[0.98] transition-transform"
          >
            <span>Open App</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        ) : (
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex items-center gap-1 h-8 px-3 rounded-xl bg-primary text-primary-foreground text-xs font-semibold shadow-xs active:scale-[0.98] transition-transform cursor-pointer"
          >
            {copied ? (
              <Check className="w-3 h-3" />
            ) : (
              <Copy className="w-3 h-3" />
            )}
            <span>{copied ? "Copied" : "Copy Link"}</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss open in app banner"
          className="w-7 h-7 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
