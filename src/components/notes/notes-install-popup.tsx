"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AlertCircle, Check, Copy, Download, Loader2, X } from "lucide-react";
import { useNotesPwa } from "@/components/notes/notes-pwa-provider";
import { SHARE_POPUP_OPEN_EVENT } from "@/components/notes/notes-share-popup";
import { triggerHaptic } from "@/lib/notes-pwa";
import { toast } from "@/components/ui/toast";

const DISMISS_SESSION_KEY = "prahlad-notes-install-dismissed";
const FIRST_SEEN_SESSION_KEY = "prahlad-notes-first-seen-at";
const USAGE_DELAY_MS = 5000;

export function NotesInstallPopup() {
  const {
    isInstalled,
    installChecked,
    isInstalling,
    installError,
    installPlatform,
    clearInstallError,
    promptInstall,
  } = useNotesPwa();

  const [ready, setReady] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      try {
        setDismissed(sessionStorage.getItem(DISMISS_SESSION_KEY) === "1");
      } catch {
        setDismissed(false);
      }
    });

    if (!installChecked || isInstalled) {
      return () => window.cancelAnimationFrame(rafId);
    }

    let remainingMs = USAGE_DELAY_MS;
    try {
      const now = Date.now();
      const raw = sessionStorage.getItem(FIRST_SEEN_SESSION_KEY);
      const firstSeen = raw ? Number(raw) : NaN;
      if (Number.isFinite(firstSeen) && firstSeen > 0) {
        remainingMs = Math.max(0, USAGE_DELAY_MS - (now - firstSeen));
      } else {
        sessionStorage.setItem(FIRST_SEEN_SESSION_KEY, String(now));
      }
    } catch {
      // Fall back to default delay
    }

    const timer = window.setTimeout(() => {
      setReady(true);
      let isDismissedNow = false;
      try {
        isDismissedNow = sessionStorage.getItem(DISMISS_SESSION_KEY) === "1";
      } catch {
        isDismissedNow = false;
      }
      if (!isDismissedNow && window.innerWidth < 768) {
        triggerHaptic(12);
      }
    }, remainingMs);

    const onShareOpened = () => {
      setDismissed(true);
    };
    window.addEventListener(SHARE_POPUP_OPEN_EVENT, onShareOpened);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timer);
      window.removeEventListener(SHARE_POPUP_OPEN_EVENT, onShareOpened);
    };
  }, [installChecked, isInstalled]);

  // If the user uninstalled the app, clear any stale session dismissal so the popup returns.
  useEffect(() => {
    if (!installChecked) return;
    if (!isInstalled) {
      try {
        if (sessionStorage.getItem(DISMISS_SESSION_KEY) === "was-installed") {
          sessionStorage.removeItem(DISMISS_SESSION_KEY);
          const rafId = window.requestAnimationFrame(() => setDismissed(false));
          return () => window.cancelAnimationFrame(rafId);
        }
      } catch {
        // Ignore sessionStorage errors
      }
    } else {
      try {
        sessionStorage.setItem(DISMISS_SESSION_KEY, "was-installed");
      } catch {
        // Ignore sessionStorage errors
      }
    }
  }, [installChecked, isInstalled]);

  if (!installChecked || isInstalled || dismissed || !ready) {
    return null;
  }

  const handleDismiss = () => {
    triggerHaptic(6);
    clearInstallError();
    setDismissed(true);
    try {
      sessionStorage.setItem(DISMISS_SESSION_KEY, "1");
    } catch {
      // Ignore sessionStorage errors
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      toast.success("Link copied! Open in Chrome or Safari to install.");
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      toast.error("Could not copy link. Copy the URL from your browser bar.");
    }
  };

  return (
    <aside
      role="dialog"
      aria-label="Install Digital Notes App"
      className="fixed bottom-20 inset-x-3 md:inset-x-auto md:bottom-20 md:right-6 md:w-[360px] z-40 rounded-2xl border border-border bg-card shadow-2xl p-3.5 animate-in fade-in slide-in-from-bottom-4 duration-200 print:hidden"
    >
      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Dismiss install prompt"
        className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
      >
        <X className="w-4 h-4" />
      </button>

      <div className="flex items-start gap-3 pr-7">
        <div className="w-11 h-11 rounded-xl bg-zinc-950 border border-border/70 flex items-center justify-center shrink-0 overflow-hidden shadow-xs">
          <Image
            src="/icons/notes-192.png"
            alt="Digital Notes App"
            width={40}
            height={40}
            unoptimized
            className="w-10 h-10 object-contain"
          />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-bold text-foreground leading-tight">
            Read Notes as an App
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5 leading-snug">
            Install for instant offline study &amp; automatic app launch from
            shared links.
          </p>
        </div>
      </div>

      {installError && (
        <div
          role="alert"
          className="mt-2.5 p-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="flex-1 space-y-1.5">
            <p className="leading-snug">{installError}</p>
            {installPlatform === "in-app" && (
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 font-semibold text-[11px] cursor-pointer transition-colors"
              >
                {copiedLink ? (
                  <Check className="w-3 h-3" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
                {copiedLink ? "Link Copied" : "Copy Note Link"}
              </button>
            )}
          </div>
        </div>
      )}

      <div className="mt-3 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={handleDismiss}
          className="px-3 py-1.5 rounded-xl text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
        >
          Not now
        </button>
        <button
          type="button"
          disabled={isInstalling}
          onClick={() => void promptInstall()}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-primary text-primary-foreground text-xs font-semibold shadow-xs hover:bg-primary/90 disabled:opacity-60 active:scale-[0.98] transition-all cursor-pointer"
        >
          {isInstalling ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Installing...
            </>
          ) : (
            <>
              <Download className="w-3.5 h-3.5" />
              Install App
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
