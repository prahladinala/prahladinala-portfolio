"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import dayjs from "dayjs";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookX,
  CheckCircle2,
  Clock,
  CloudDownload,
  Loader2,
  Search,
  Trash2,
  WifiOff,
  X,
} from "lucide-react";
import type { NoteMeta } from "@/lib/mdx";
import { useNotesPwa } from "@/components/notes/notes-pwa-provider";
import { NoteMiniCover } from "@/components/notes/note-thumbnail";
import {
  clearStaleBookmarks,
  doesBookmarkMatchNote,
  getStoredBookmarkPaths,
  toggleNotePathBookmark,
} from "@/lib/notes-bookmarks";
import { triggerHaptic } from "@/lib/notes-pwa";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

export function BookmarksClient({ allNotes }: { allNotes: NoteMeta[] }) {
  const [bookmarkedPaths, setBookmarkedPaths] = useState<string[]>([]);
  const [mounted, setMounted] = useState(false);
  const [cachingAll, setCachingAll] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTopic, setActiveTopic] = useState<string>("All");
  const { offlinePaths, saveOffline, removeOffline, isOnline } = useNotesPwa();

  useEffect(() => {
    const loadBookmarks = () => {
      setBookmarkedPaths(getStoredBookmarkPaths());
    };

    const rafId = window.requestAnimationFrame(() => {
      setMounted(true);
      loadBookmarks();
    });

    window.addEventListener("prahlad-notes-updated", loadBookmarks);
    window.addEventListener("storage", loadBookmarks);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("prahlad-notes-updated", loadBookmarks);
      window.removeEventListener("storage", loadBookmarks);
    };
  }, []);

  const bookmarkedNotes = useMemo(
    () =>
      allNotes.filter((note) =>
        bookmarkedPaths.some((p) => doesBookmarkMatchNote(p, note)),
      ),
    [allNotes, bookmarkedPaths],
  );

  const availableTopics = useMemo(() => {
    const map = new Map<string, string>();
    for (const note of bookmarkedNotes) {
      if (!map.has(note.topic)) {
        map.set(note.topic, note.topicName || note.topic);
      }
    }
    return Array.from(map.entries()).map(([slug, name]) => ({ slug, name }));
  }, [bookmarkedNotes]);

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookmarkedNotes.filter((note) => {
      if (activeTopic !== "All" && note.topic !== activeTopic) return false;
      if (!q) return true;
      return (
        note.title.toLowerCase().includes(q) ||
        (note.description || "").toLowerCase().includes(q) ||
        (note.topicName || note.topic).toLowerCase().includes(q) ||
        (note.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [bookmarkedNotes, activeTopic, searchQuery]);

  if (!mounted) {
    return (
      <div className="max-w-4xl pb-24 flex items-center justify-center min-h-[40vh]">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  const hasGhostBookmarks =
    bookmarkedPaths.length > 0 && bookmarkedNotes.length === 0;
  const totalMinutes = bookmarkedNotes.reduce(
    (sum, n) => sum + (n.readingTime || 0),
    0,
  );
  const offlineReadyCount = bookmarkedNotes.filter((n) =>
    offlinePaths.has(`/notes/${n.topic}/${n.slug}`),
  ).length;
  const uncachedCount = bookmarkedNotes.length - offlineReadyCount;

  const handleCacheAll = async () => {
    if (!isOnline || uncachedCount === 0) return;
    triggerHaptic(10);
    setCachingAll(true);
    let savedCount = 0;
    for (const note of bookmarkedNotes) {
      const ok = await saveOffline(`/notes/${note.topic}/${note.slug}`);
      if (ok) savedCount++;
    }
    setCachingAll(false);
    toast.success(`Saved ${savedCount} notes for offline reading`);
  };

  const handleRemoveBookmark = async (notePath: string, title: string) => {
    triggerHaptic(8);
    toggleNotePathBookmark(notePath);
    await removeOffline(notePath);
    toast.info(`Removed "${title}" from bookmarks`);
  };

  return (
    <div className="max-w-4xl pb-24 space-y-5 md:space-y-7 min-w-0 animate-in fade-in duration-300">
      <Link
        href="/notes"
        className="hidden md:inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
      >
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Notes
      </Link>

      {/* Responsive Native Header */}
      <header className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-primary/15 text-primary border border-primary/20 flex items-center justify-center shrink-0">
              <Bookmark className="w-5 h-5 md:w-6 md:h-6 fill-current" />
            </div>
            <div className="min-w-0">
              <h1 className="text-2xl md:text-3xl font-black tracking-tight leading-tight">
                Bookmarked Notes
              </h1>
              <p className="text-xs md:text-sm text-muted-foreground mt-0.5">
                {bookmarkedNotes.length} saved{" "}
                {bookmarkedNotes.length === 1 ? "guide" : "guides"} ·{" "}
                {totalMinutes} min reading
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {bookmarkedNotes.length > 0 && isOnline && uncachedCount > 0 && (
              <button
                type="button"
                disabled={cachingAll}
                onClick={() => void handleCacheAll()}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-primary text-primary-foreground text-xs font-semibold shadow-xs hover:bg-primary/90 disabled:opacity-60 active:scale-[0.98] transition-all cursor-pointer"
              >
                {cachingAll ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <CloudDownload className="w-3.5 h-3.5" />
                    <span>Sync Offline ({uncachedCount})</span>
                  </>
                )}
              </button>
            )}
            <Link
              href="/notes/offline"
              onClick={() => triggerHaptic(6)}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full border border-border bg-card hover:bg-muted text-xs font-semibold text-foreground transition-colors"
            >
              <WifiOff className="w-3.5 h-3.5 text-primary" />
              <span>Offline Library</span>
            </Link>
          </div>
        </div>

        {/* 3-Pill Compact Native Metrics Strip */}
        {bookmarkedNotes.length > 0 && (
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <div className="flex items-center gap-2 p-2.5 sm:p-3 rounded-2xl border border-border bg-card/90 shadow-2xs min-w-0">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
                <Bookmark className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current" />
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-bold tabular-nums leading-tight truncate">
                  {bookmarkedNotes.length}
                </div>
                <div className="text-[10px] sm:text-xs text-muted-foreground truncate">
                  Saved
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 p-2.5 sm:p-3 rounded-2xl border border-border bg-card/90 shadow-2xs min-w-0">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-bold tabular-nums leading-tight truncate">
                  {offlineReadyCount}/{bookmarkedNotes.length}
                </div>
                <div className="text-[10px] sm:text-xs text-muted-foreground truncate">
                  Offline
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 p-2.5 sm:p-3 rounded-2xl border border-border bg-card/90 shadow-2xs min-w-0">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
                <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-bold tabular-nums leading-tight truncate">
                  {totalMinutes}m
                </div>
                <div className="text-[10px] sm:text-xs text-muted-foreground truncate">
                  Reading
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Search & Topic Filter Rail when bookmarks exist */}
      {bookmarkedNotes.length > 0 && (
        <div className="space-y-3 pb-3 border-b border-border/60">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search your saved bookmarks..."
              aria-label="Search bookmarked notes"
              className="w-full h-10 pl-10 pr-9 text-sm bg-card border border-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/40 shadow-2xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear bookmark search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-muted text-muted-foreground hover:text-foreground flex items-center justify-center cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {availableTopics.length > 1 && (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 py-0.5">
              <button
                type="button"
                onClick={() => setActiveTopic("All")}
                className={cn(
                  "px-3 py-1.5 rounded-full text-xs font-medium border whitespace-nowrap shrink-0 transition-colors cursor-pointer",
                  activeTopic === "All"
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card text-muted-foreground border-border",
                )}
              >
                All ({bookmarkedNotes.length})
              </button>
              {availableTopics.map((topic) => (
                <button
                  key={topic.slug}
                  type="button"
                  onClick={() => setActiveTopic(topic.slug)}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-xs font-medium border whitespace-nowrap shrink-0 transition-colors cursor-pointer",
                    activeTopic === topic.slug
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-card text-muted-foreground border-border",
                  )}
                >
                  {topic.name}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Content List or Empty State */}
      {bookmarkedNotes.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-8 sm:p-12 text-center border border-dashed border-border rounded-2xl bg-muted/15">
          <BookX className="w-11 h-11 text-muted-foreground/50 mb-3" />
          <h2 className="text-base sm:text-lg font-bold mb-1.5">
            No bookmarks yet
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-sm mb-5 leading-relaxed">
            {hasGhostBookmarks
              ? "We found some old bookmarks, but they don't match any published notes anymore."
              : "Tap the Bookmark icon while reading or directly on any article card to save notes here and offline."}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <Link
              href="/notes"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-primary-foreground text-xs sm:text-sm font-semibold hover:bg-primary/90 transition-colors"
            >
              Explore Notes
              <ArrowRight className="w-4 h-4" />
            </Link>
            {hasGhostBookmarks && (
              <button
                type="button"
                onClick={() => {
                  clearStaleBookmarks(allNotes);
                  toast.info("Cleared unavailable bookmarks");
                }}
                className="px-4 py-2 rounded-full border border-border bg-card hover:bg-muted text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                Clear Stale Bookmarks
              </button>
            )}
          </div>
        </div>
      ) : filteredNotes.length === 0 ? (
        <div className="p-8 rounded-2xl border border-dashed border-border text-center bg-muted/20">
          <p className="text-sm text-muted-foreground mb-3">
            No saved notes match &ldquo;{searchQuery}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setActiveTopic("All");
            }}
            className="px-4 py-1.5 rounded-full border border-border bg-card text-xs font-semibold cursor-pointer"
          >
            Reset filter
          </button>
        </div>
      ) : (
        <div className="grid gap-3.5 md:grid-cols-2">
          {filteredNotes.map((note) => {
            const notePath = `/notes/${note.topic}/${note.slug}`;
            const isOfflineReady = offlinePaths.has(notePath);
            return (
              <article
                key={notePath}
                className="group p-4 rounded-2xl border border-border bg-card hover:border-primary/50 transition-all shadow-xs flex flex-col justify-between min-w-0"
              >
                <Link
                  href={notePath}
                  onClick={() => triggerHaptic(6)}
                  className="block active:opacity-80 transition-opacity"
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="px-2 py-0.5 bg-primary/10 text-primary rounded-md text-[11px] font-semibold truncate">
                        {note.topicName || note.topic}
                      </span>
                      {isOfflineReady && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 shrink-0">
                          <CheckCircle2 className="w-2.5 h-2.5" />
                          Offline
                        </span>
                      )}
                    </div>
                    {note.readingTime > 0 && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground font-medium shrink-0 tabular-nums">
                        <Clock className="w-3 h-3" />
                        {note.readingTime}m
                      </span>
                    )}
                  </div>

                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <h2 className="text-[15.5px] sm:text-base font-bold leading-snug tracking-tight text-foreground group-hover:text-primary transition-colors line-clamp-2">
                        {note.title}
                      </h2>
                      <p className="text-[13px] text-muted-foreground line-clamp-2 leading-relaxed mt-1">
                        {note.description}
                      </p>
                    </div>
                    <NoteMiniCover
                      title={note.title}
                      topicName={note.topicName || note.topic}
                      className="w-[72px] h-[72px] rounded-xl shrink-0"
                    />
                  </div>
                </Link>

                <div className="flex items-center justify-between gap-2 pt-2.5 mt-3 border-t border-border/40">
                  <div className="flex items-center gap-2 min-w-0 text-[11px] text-muted-foreground">
                    {note.date && (
                      <time className="shrink-0">
                        {dayjs(note.date).format("MMM D")}
                      </time>
                    )}
                    {note.difficulty && (
                      <span className="px-2 py-0.5 rounded-full bg-muted text-muted-foreground text-[10px] font-medium truncate">
                        {note.difficulty}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        void handleRemoveBookmark(notePath, note.title)
                      }
                      aria-label={`Remove ${note.title} from bookmarks`}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <Link
                      href={notePath}
                      onClick={() => triggerHaptic(6)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-primary pl-1"
                    >
                      Read <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
