"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Check, Heart, Link2, Share2, X } from "lucide-react";
import { Linkedin, Twitter, WhatsApp } from "@/components/icons";
import { triggerHaptic } from "@/lib/notes-pwa";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

interface NotesSharePopupProps {
  title: string;
  url: string;
  whatsappUrl: string;
  linkedinUrl: string;
  promptHeading?: string;
  closeAllPopupsOnDismiss?: boolean;
}

export const SHARE_POPUP_OPEN_EVENT = "prahlad-notes-share-popup-open";

/**
 * Mobile-only swipeable bottom-floating Share + Chat popup shown once the reader reaches ~75% of a note.
 */
export function NotesSharePopup({
  title,
  url,
  whatsappUrl,
  linkedinUrl,
  promptHeading = "Enjoying this guide?",
  closeAllPopupsOnDismiss = false,
}: NotesSharePopupProps) {
  const pathname = usePathname() || "";
  const [triggered, setTriggered] = useState(false);
  const [dismissedShare, setDismissedShare] = useState(false);
  const [dismissedChat, setDismissedChat] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeSlide, setActiveSlide] = useState<0 | 1>(0);
  const triggeredRef = useRef(false);
  const carouselRef = useRef<HTMLDivElement>(null);
  const activeSlideRef = useRef<0 | 1>(0);
  const dragStateRef = useRef<{
    dragging: boolean;
    moved: boolean;
    startX: number;
    startScrollLeft: number;
  }>({ dragging: false, moved: false, startX: 0, startScrollLeft: 0 });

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
        setTriggered(true);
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

  const showShare = !dismissedShare;
  const showChat = !dismissedChat;
  const showBoth = showShare && showChat;

  if (!triggered || (!showShare && !showChat)) return null;

  const dismissPopup = (target: "share" | "chat") => {
    triggerHaptic(6);
    if (closeAllPopupsOnDismiss) {
      setDismissedShare(true);
      setDismissedChat(true);
      return;
    }
    if (target === "share") {
      setDismissedShare(true);
      activeSlideRef.current = 1;
      setActiveSlide(1);
    } else {
      setDismissedChat(true);
      activeSlideRef.current = 0;
      setActiveSlide(0);
    }
  };

  const scrollToSlide = (index: 0 | 1) => {
    const el = carouselRef.current;
    if (!el) return;
    triggerHaptic(6);
    const maxLeft = Math.max(0, el.scrollWidth - el.clientWidth);
    el.scrollTo({
      left: index === 0 ? 0 : maxLeft,
      behavior: "smooth",
    });
    activeSlideRef.current = index;
    setActiveSlide(index);
  };

  const handleCarouselScroll = () => {
    if (!showBoth) return;
    const el = carouselRef.current;
    if (!el) return;
    const maxLeft = el.scrollWidth - el.clientWidth;
    if (maxLeft <= 0) return;
    const nextSlide: 0 | 1 = el.scrollLeft >= maxLeft / 2 ? 1 : 0;
    if (activeSlideRef.current !== nextSlide) {
      activeSlideRef.current = nextSlide;
      setActiveSlide(nextSlide);
      triggerHaptic(5);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!showBoth || e.pointerType !== "mouse" || !carouselRef.current) return;
    dragStateRef.current = {
      dragging: true,
      moved: false,
      startX: e.clientX,
      startScrollLeft: carouselRef.current.scrollLeft,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    if (!state.dragging || !carouselRef.current) return;
    const delta = e.clientX - state.startX;
    if (Math.abs(delta) > 6) {
      state.moved = true;
    }
    carouselRef.current.scrollLeft = state.startScrollLeft - delta;
  };

  const stopMouseDrag = () => {
    dragStateRef.current.dragging = false;
  };

  const handleCaptureClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (dragStateRef.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      dragStateRef.current.moved = false;
    }
  };

  const handleCopy = async () => {
    triggerHaptic(8);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Link copied — thanks for sharing!");
      window.setTimeout(() => {
        setCopied(false);
        dismissPopup("share");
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
        dismissPopup("share");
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
  const cardWidthClass = showBoth ? "w-[calc(100%-2.25rem)]" : "w-full";

  return (
    <aside
      role="dialog"
      aria-label="Share note or connect with Prahlad"
      className="md:hidden fixed bottom-[84px] inset-x-0 z-[45] animate-in fade-in slide-in-from-bottom-4 duration-200 print:hidden"
    >
      <div
        ref={carouselRef}
        onScroll={handleCarouselScroll}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={stopMouseDrag}
        onPointerCancel={stopMouseDrag}
        onClickCapture={handleCaptureClick}
        className={cn(
          "flex items-stretch gap-2.5 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar px-3 scroll-px-3 overscroll-x-contain touch-pan-x select-none",
          !showBoth && "overflow-x-hidden",
        )}
      >
        {/* Slide 1: Share Popup */}
        {showShare && (
          <div
            data-slide="share"
            className={cn(
              cardWidthClass,
              "shrink-0 snap-start snap-always rounded-2xl border border-border/80 bg-card/90 backdrop-blur-2xl backdrop-saturate-150 ring-1 ring-inset ring-foreground/[0.06] shadow-2xl p-3.5 relative flex flex-col justify-between",
            )}
          >
            <button
              type="button"
              onClick={() => dismissPopup("share")}
              aria-label="Dismiss share popup"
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
                  {promptHeading}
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
                  onClick={() => dismissPopup("share")}
                  aria-label="Share on X"
                  className="w-9 h-9 rounded-xl border border-border bg-muted/50 hover:bg-muted flex items-center justify-center text-foreground transition-colors"
                >
                  <Twitter className="w-4 h-4" />
                </a>
                <a
                  href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => dismissPopup("share")}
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
          </div>
        )}

        {/* Slide 2: Chat / Connect Popup */}
        {showChat && (
          <div
            data-slide="chat"
            className={cn(
              cardWidthClass,
              "shrink-0 snap-end snap-always rounded-2xl border border-border/80 bg-card/90 backdrop-blur-2xl backdrop-saturate-150 ring-1 ring-inset ring-foreground/[0.06] shadow-2xl p-3.5 relative flex flex-col justify-between",
            )}
          >
            <button
              type="button"
              onClick={() => dismissPopup("chat")}
              aria-label="Dismiss chat popup"
              className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-start gap-3 pr-7">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-500 border border-emerald-500/25 flex items-center justify-center shrink-0">
                <WhatsApp className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-bold text-foreground leading-tight">
                  Want to connect?
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                  Let&apos;s chat on WhatsApp or connect on LinkedIn.
                </p>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => dismissPopup("chat")}
                className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-xl border border-emerald-500/35 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 text-xs font-semibold transition-all active:scale-[0.98]"
              >
                <WhatsApp className="w-3.5 h-3.5 shrink-0" />
                <span>WhatsApp</span>
              </a>

              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => dismissPopup("chat")}
                className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-xl border border-[#0a66c2]/30 bg-[#0a66c2]/12 text-[#0a66c2] dark:text-[#60a5fa] hover:bg-[#0a66c2]/20 text-xs font-semibold transition-all active:scale-[0.98]"
              >
                <Linkedin className="w-3.5 h-3.5 shrink-0" />
                <span>LinkedIn</span>
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Interactive Swipe / Switch Pill Indicator (shown while both popups are open) */}
      {showBoth && (
        <div className="mt-1.5 flex justify-center">
          <div
            role="tablist"
            aria-label="Popup slides"
            className="inline-flex items-center gap-1 rounded-full border border-border/80 bg-card/90 backdrop-blur-xl px-1.5 py-0.5 shadow-lg"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeSlide === 0}
              onClick={() => scrollToSlide(0)}
              className={cn(
                "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold transition-colors cursor-pointer",
                activeSlide === 0
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <span
                className={cn(
                  "w-1.5 h-1.5 rounded-full",
                  activeSlide === 0 ? "bg-current" : "bg-muted-foreground/50",
                )}
              />
              Share
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeSlide === 1}
              onClick={() => scrollToSlide(1)}
              className={cn(
                "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold transition-colors cursor-pointer",
                activeSlide === 1
                  ? "bg-emerald-500 text-white"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <span
                className={cn(
                  "w-1.5 h-1.5 rounded-full",
                  activeSlide === 1 ? "bg-current" : "bg-muted-foreground/50",
                )}
              />
              Chat
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
