"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowUp,
  Bookmark,
  Download,
  ExternalLink,
  Share2,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle-v2";
import { useNotesPwa } from "@/components/notes/notes-pwa-provider";
import { SITE_CONFIG } from "@/config/constants";
import { toast } from "@/components/ui/toast";
import {
  isNotePathBookmarked,
  toggleNotePathBookmark,
} from "@/lib/notes-bookmarks";
import { smoothScrollToTop, triggerHaptic } from "@/lib/notes-pwa";
import { cn } from "@/lib/utils";

interface NotesAppBarProps {
  topics: {
    name: string;
    slug: string;
    notes: { title: string; slug: string }[];
  }[];
}

export function NotesAppBar({ topics }: NotesAppBarProps) {
  const pathname = usePathname() || "/notes";
  const router = useRouter();
  const { isOnline, canInstall, promptInstall, saveOffline, removeOffline } =
    useNotesPwa();
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isScrollingTop, setIsScrollingTop] = useState(false);

  const isRootNotes = pathname === "/notes";
  const segments = pathname.split("/").filter(Boolean); // ["notes", topic?, slug?]
  const isNoteDetail =
    segments.length === 3 &&
    !["tags", "bookmarks", "stats", "offline"].includes(segments[1]);

  let barTitle = "Digital Notes";
  if (pathname === "/notes/bookmarks") barTitle = "Saved Notes";
  else if (pathname === "/notes/stats") barTitle = "Stats & Streaks";
  else if (pathname === "/notes/tags") barTitle = "All Tags";
  else if (pathname.startsWith("/notes/tags/")) {
    barTitle = `#${decodeURIComponent(segments[2] || "Tag")}`;
  } else if (pathname === "/notes/offline") {
    barTitle = "Offline Library";
  } else if (segments.length >= 2) {
    const topicObj = topics.find((t) => t.slug === segments[1]);
    if (isNoteDetail && topicObj) {
      const noteObj = topicObj.notes.find((n) => n.slug === segments[2]);
      barTitle = noteObj?.title || topicObj.name;
    } else if (topicObj) {
      barTitle = topicObj.name;
    }
  }

  useEffect(() => {
    const syncBookmark = () => {
      setIsBookmarked(isNotePathBookmarked(pathname));
    };

    const syncScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    const rafScrollId = window.requestAnimationFrame(syncScroll);
    window.addEventListener("scroll", syncScroll, { passive: true });

    const rafId = window.requestAnimationFrame(syncBookmark);
    window.addEventListener("prahlad-notes-updated", syncBookmark);
    window.addEventListener("storage", syncBookmark);
    return () => {
      window.cancelAnimationFrame(rafScrollId);
      window.removeEventListener("scroll", syncScroll);
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("prahlad-notes-updated", syncBookmark);
      window.removeEventListener("storage", syncBookmark);
    };
  }, [pathname]);

  const handleBrandTap = () => {
    if (window.scrollY > 40) {
      triggerHaptic(6);
      setIsScrollingTop(true);
      smoothScrollToTop(480);
      window.setTimeout(() => setIsScrollingTop(false), 520);
    } else {
      triggerHaptic(8);
      window.open(SITE_CONFIG.url, "_blank", "noopener,noreferrer");
    }
  };

  const handleBack = () => {
    triggerHaptic(6);
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else if (isNoteDetail && segments[1]) {
      router.push(`/notes/${segments[1]}`);
    } else {
      router.push("/notes");
    }
  };

  const handleToggleBookmark = async () => {
    triggerHaptic(10);
    try {
      const nowBookmarked = toggleNotePathBookmark(pathname);
      setIsBookmarked(nowBookmarked);
      if (!nowBookmarked) {
        await removeOffline(pathname);
        toast.info("Removed from bookmarks");
      } else {
        const saved = await saveOffline(pathname);
        toast.success(
          saved
            ? "Bookmarked & saved for offline reading"
            : "Saved to your bookmarks",
        );
      }
    } catch {
      // Ignore storage errors
    }
  };

  const handleShare = async () => {
    triggerHaptic(8);
    try {
      if (navigator.share) {
        await navigator.share({ title: barTitle, url: window.location.href });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        toast.success("Link copied to clipboard");
      }
    } catch {
      // User dismissed share sheet
    }
  };

  return (
    <header
      className="fixed top-0 inset-x-0 z-50 md:hidden bg-background/85 backdrop-blur-xl backdrop-saturate-150 border-b border-border/75 shadow-xs pt-[env(safe-area-inset-top)] print:hidden"
      aria-label="Mobile Notes App Bar"
    >
      <div className="h-14 px-3 flex items-center justify-between gap-2">
        {/* Left: Brand on Root OR Native Back Button */}
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {isRootNotes ? (
            <button
              type="button"
              onClick={handleBrandTap}
              aria-label="Scroll to top or open prahladinala.in in new tab"
              className="flex items-center gap-2.5 min-w-0 text-left active:scale-[0.98] transition-transform cursor-pointer"
            >
              <div
                className={cn(
                  "w-8 h-8 rounded-xl bg-zinc-950 border border-border/70 flex items-center justify-center shrink-0 overflow-hidden shadow-2xs transition-transform duration-300",
                  isScrollingTop && "-translate-y-0.5 scale-105",
                )}
              >
                <Image
                  src="/icons/notes-192.png"
                  alt="Prahlad Inala"
                  width={28}
                  height={28}
                  unoptimized
                  className="w-7 h-7 object-contain"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-bold tracking-tight truncate">
                    Prahlad Inala
                  </span>
                  <span
                    className={cn(
                      "w-2 h-2 rounded-full shrink-0",
                      isOnline ? "bg-emerald-500" : "bg-amber-500",
                    )}
                    title={isOnline ? "Online" : "Offline mode"}
                  />
                  <span
                    aria-hidden="true"
                    className={cn(
                      "inline-flex items-center justify-center w-4 h-4 rounded-full bg-primary/15 text-primary transition-all duration-200",
                      isScrolled
                        ? "opacity-100 translate-y-0 scale-100"
                        : "opacity-0 translate-y-1 scale-75 pointer-events-none w-0 overflow-hidden",
                      isScrollingTop && "-translate-y-1",
                    )}
                  >
                    <ArrowUp className="w-2.5 h-2.5" />
                  </span>
                </div>
              </div>
            </button>
          ) : (
            <div className="flex items-center gap-1.5 min-w-0">
              <button
                type="button"
                onClick={handleBack}
                aria-label="Go back"
                className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-muted text-foreground transition-colors shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <span className="text-sm font-semibold tracking-tight truncate">
                {barTitle}
              </span>
            </div>
          )}
        </div>

        {/* Right: Quick Native Controls */}
        <div className="flex items-center gap-1 shrink-0">
          {canInstall && (
            <button
              type="button"
              onClick={promptInstall}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-primary text-primary-foreground text-xs font-semibold shadow-xs cursor-pointer"
              aria-label="Install Notes App"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Install</span>
            </button>
          )}

          {isNoteDetail && (
            <>
              <button
                type="button"
                onClick={handleToggleBookmark}
                aria-label={isBookmarked ? "Remove Bookmark" : "Save Bookmark"}
                className={cn(
                  "w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer",
                  isBookmarked
                    ? "bg-primary/15 text-primary"
                    : "hover:bg-muted text-muted-foreground",
                )}
              >
                <Bookmark
                  className="w-4 h-4"
                  fill={isBookmarked ? "currentColor" : "none"}
                />
              </button>
              <button
                type="button"
                onClick={handleShare}
                aria-label="Share note"
                className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-muted text-muted-foreground transition-colors cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </>
          )}

          {isRootNotes && (
            <Link
              href="/"
              aria-label="Visit Portfolio Home"
              title="Back to Portfolio"
              className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-muted text-muted-foreground transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
            </Link>
          )}

          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
