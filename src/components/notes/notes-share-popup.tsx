"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Check, Heart, Link2, Share2, X } from "lucide-react";
import { Linkedin, Twitter } from "@/components/icons";
import { triggerHaptic } from "@/lib/notes-pwa";
import { toast } from "@/components/ui/toast";

interface NotesSharePopupProps {
  title: string;
  url: string;
}

export const SHARE_POPUP_OPEN_EVENT = "prahlad-notes-share-popup-open";

/**
 * Mobile-only bottom-floating prompt shown once the reader reaches ~75% of a note.
 */
export function NotesSharePopup({ title, url }: NotesSharePopupProps) {
  const pathname = usePathname() || "";
  const [visible, setVisible] = useState(false);
  const [copied, setCopied] = useState(false);
  const triggeredRef = useRef(false);

  const sessionKey = `prahlad-share-prompted:${pathname}`;

  useEffect(() => {
    triggeredRef.current = false;

    try {
      if (sessionStorage.getItem(sessionKey) === "1") {
        triggeredRef.current = true;
        return;
      }
    } catch {
      // Ignore sessionStorage failures
    }

    const checkProgress = () => {
      if (triggeredRef.current) return;
      if (window.innerWidth >= 768) return;

      const contentEl =
        document.getElementById("note-content") ||
        document.getElementById("pdf-content");

      let percent = 0;
      if (contentEl) {
        const rect = contentEl.getBoundingClientRect();
        const contentTop = rect.top + window.scrollY;
        const contentHeight = Math.max(1, contentEl.scrollHeight);
        const viewportBottom = window.scrollY + window.innerHeight;
        percent = Math.round(
          ((viewportBottom - contentTop) / contentHeight) * 100,
        );
      } else {
        const maxScroll =
          document.documentElement.scrollHeight - window.innerHeight;
        percent =
          maxScroll > 0 ? Math.round((window.scrollY / maxScroll) * 100) : 0;
      }

      if (percent >= 75 && (window.scrollY > 80 || percent >= 95)) {
        triggeredRef.current = true;
        try {
          sessionStorage.setItem(sessionKey, "1");
        } catch {
          // Ignore sessionStorage failures
        }
        window.dispatchEvent(new Event(SHARE_POPUP_OPEN_EVENT));
        triggerHaptic(8);
        setVisible(true);
      }
    };

    // Also allow brief delay check after mount if note scrolled via #hash or ?resume
    const initTimer = window.setTimeout(checkProgress, 600);
    window.addEventListener("scroll", checkProgress, { passive: true });
    return () => {
      window.clearTimeout(initTimer);
      window.removeEventListener("scroll", checkProgress);
    };
  }, [sessionKey]);

  if (!visible) return null;

  const dismiss = () => {
    triggerHaptic(6);
    setVisible(false);
  };

  const handleCopy = async () => {
    triggerHaptic(8);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Link copied — thanks for sharing!");
      window.setTimeout(() => {
        setCopied(false);
        setVisible(false);
      }, 1000);
    } catch {
      toast.error("Could not copy link.");
    }
  };

  const handleNativeShare = async () => {
    triggerHaptic(10);
    try {
      if (navigator.share) {
        await navigator.share({
          title,
          text: `Check out this guide: ${title}`,
          url,
        });
        setVisible(false);
        return;
      }
      await handleCopy();
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return;
      }
      await handleCopy();
    }
  };

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  return (
    <aside
      role="dialog"
      aria-label="Share this note"
      className="md:hidden fixed bottom-20 inset-x-3 z-40 rounded-2xl border border-border bg-card shadow-2xl p-3.5 animate-in fade-in slide-in-from-bottom-4 duration-200 print:hidden"
    >
      <button
        type="button"
        onClick={dismiss}
        aria-label="Dismiss share prompt"
        className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
      >
        <X className="w-4 h-4" />
      </button>

      <div className="flex items-start gap-3 pr-7">
        <div className="w-10 h-10 rounded-xl bg-rose-500/15 text-rose-500 border border-rose-500/20 flex items-center justify-center shrink-0">
          <Heart className="w-5 h-5 fill-current" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-bold text-foreground leading-tight">
            Enjoying this guide?
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
            Share &ldquo;{title}&rdquo; if you found it helpful.
          </p>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <a
            href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              triggerHaptic(6);
              setVisible(false);
            }}
            aria-label="Share on X"
            className="w-9 h-9 rounded-xl border border-border bg-muted/50 hover:bg-muted flex items-center justify-center text-foreground transition-colors"
          >
            <Twitter className="w-4 h-4" />
          </a>
          <a
            href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              triggerHaptic(6);
              setVisible(false);
            }}
            aria-label="Share on LinkedIn"
            className="w-9 h-9 rounded-xl border border-border bg-muted/50 hover:bg-muted flex items-center justify-center text-foreground transition-colors"
          >
            <Linkedin className="w-4 h-4" />
          </a>
          <button
            type="button"
            onClick={() => void handleCopy()}
            aria-label="Copy article link"
            className="w-9 h-9 rounded-xl border border-border bg-muted/50 hover:bg-muted flex items-center justify-center text-foreground transition-colors cursor-pointer"
          >
            {copied ? (
              <Check className="w-4 h-4 text-emerald-500" />
            ) : (
              <Link2 className="w-4 h-4" />
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={() => void handleNativeShare()}
          className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-primary text-primary-foreground text-xs font-semibold shadow-xs hover:bg-primary/90 active:scale-[0.98] transition-all cursor-pointer"
        >
          <Share2 className="w-3.5 h-3.5" />
          <span>Share</span>
        </button>
      </div>
    </aside>
  );
}
