"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import dayjs from "dayjs";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  CloudDownload,
  HardDrive,
  Loader2,
  Search,
  Trash2,
  Wifi,
  WifiOff,
  X,
} from "lucide-react";
import type { NoteMeta } from "@/lib/mdx";
import { useNotesPwa } from "@/components/notes/notes-pwa-provider";
import { NoteMiniCover } from "@/components/notes/note-thumbnail";
import { triggerHaptic } from "@/lib/notes-pwa";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

export function OfflineLibraryClient({ allNotes }: { allNotes: NoteMeta[] }) {
  const {
    offlinePaths,
    isOnline,
    saveOffline,
    removeOffline,
    refreshOfflineList,
  } = useNotesPwa();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTopic, setActiveTopic] = useState<string>("All");
  const [syncingAll, setSyncingAll] = useState(false);
  const [clearing, setClearing] = useState(false);

  useEffect(() => {
    void refreshOfflineList();
  }, [refreshOfflineList]);

  const cachedNotes = useMemo(
    () =>
      allNotes.filter((note) =>
        offlinePaths.has(`/notes/${note.topic}/${note.slug}`),
      ),
    [allNotes, offlinePaths],
  );

  const cachedMinutes = useMemo(
    () => cachedNotes.reduce((sum, n) => sum + (n.readingTime || 0), 0),
    [cachedNotes],
  );

  const availableTopics = useMemo(() => {
    const map = new Map<string, string>();
    for (const note of cachedNotes) {
      if (!map.has(note.topic)) {
        map.set(note.topic, note.topicName || note.topic);
      }
    }
    return Array.from(map.entries()).map(([slug, name]) => ({ slug, name }));
  }, [cachedNotes]);

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return cachedNotes.filter((note) => {
      if (activeTopic !== "All" && note.topic !== activeTopic) return false;
      if (!q) return true;
      return (
        note.title.toLowerCase().includes(q) ||
        (note.description || "").toLowerCase().includes(q) ||
        (note.topicName || note.topic).toLowerCase().includes(q) ||
        (note.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [cachedNotes, activeTopic, searchQuery]);

  const uncachedNotes = useMemo(
    () =>
      allNotes.filter(
        (note) => !offlinePaths.has(`/notes/${note.topic}/${note.slug}`),
      ),
    [allNotes, offlinePaths],
  );

  const handleSaveAllOffline = async () => {
    if (!isOnline || uncachedNotes.length === 0) return;
    triggerHaptic(10);
    setSyncingAll(true);
    let savedCount = 0;
    for (const note of uncachedNotes) {
      const ok = await saveOffline(`/notes/${note.topic}/${note.slug}`);
      if (ok) savedCount++;
    }
    setSyncingAll(false);
    toast.success(`Saved ${savedCount} new notes for offline reading`);
  };

  const handleClearOffline = async () => {
    if (cachedNotes.length === 0) return;
    triggerHaptic(10);
    setClearing(true);
    for (const note of cachedNotes) {
      await removeOffline(`/notes/${note.topic}/${note.slug}`);
    }
    setClearing(false);
    setActiveTopic("All");
    setSearchQuery("");
    toast.info("Cleared offline note cache");
  };

  const handleRemoveOne = async (notePath: string, title: string) => {
    triggerHaptic(8);
    await removeOffline(notePath);
    toast.info(`Removed "${title}" from offline storage`);
  };

  return (
    <div className="max-w-4xl pb-24 space-y-5 md:space-y-7 min-w-0">
      <Link
        href="/notes"
        className="hidden md:inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
      >
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Notes
      </Link>

      {/* Responsive Native Header */}
      <header className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="min-w-0">
            <div
              className={cn(
                "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border mb-2",
                isOnline
                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25"
                  : "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/25",
              )}
            >
              {isOnline ? (
                <Wifi className="w-3 h-3" />
              ) : (
                <WifiOff className="w-3 h-3" />
              )}
              <span>
                {isOnline ? "Online · Ready to Sync" : "Offline Mode"}
              </span>
            </div>

            <div className="flex items-baseline justify-between gap-3">
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight">
                Offline Library
              </h1>
              <span className="sm:hidden text-xs font-medium text-muted-foreground tabular-nums shrink-0">
                {cachedNotes.length}/{allNotes.length} notes
              </span>
            </div>
            <p className="text-xs sm:text-sm md:text-base text-muted-foreground mt-1 leading-relaxed">
              {isOnline
                ? "Download guides for flights, commutes, and instant offline reading."
                : "You're offline. Open any of your cached notes below anytime."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {isOnline && uncachedNotes.length > 0 && (
              <button
                type="button"
                disabled={syncingAll}
                onClick={() => void handleSaveAllOffline()}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-primary text-primary-foreground text-xs font-semibold shadow-xs hover:bg-primary/90 disabled:opacity-60 active:scale-[0.98] transition-all cursor-pointer"
              >
                {syncingAll ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Saving All...</span>
                  </>
                ) : (
                  <>
                    <CloudDownload className="w-3.5 h-3.5" />
                    <span>Save All ({uncachedNotes.length})</span>
                  </>
                )}
              </button>
            )}

            {cachedNotes.length > 0 && (
              <button
                type="button"
                disabled={clearing}
                onClick={() => void handleClearOffline()}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full border border-border bg-card hover:bg-muted text-xs font-semibold text-muted-foreground hover:text-foreground disabled:opacity-60 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{clearing ? "Clearing..." : "Clear All"}</span>
              </button>
            )}
          </div>
        </div>

        {/* 3-pill Compact Native Metrics Strip */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          <div className="flex items-center gap-2 p-2.5 sm:p-3 rounded-2xl border border-border bg-card/90 shadow-2xs min-w-0">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
              <HardDrive className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-bold tabular-nums leading-tight truncate">
                {cachedNotes.length}/{allNotes.length}
              </div>
              <div className="text-[10px] sm:text-xs text-muted-foreground truncate">
                Cached
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 p-2.5 sm:p-3 rounded-2xl border border-border bg-card/90 shadow-2xs min-w-0">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0">
              <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-bold tabular-nums leading-tight truncate">
                {cachedMinutes}m
              </div>
              <div className="text-[10px] sm:text-xs text-muted-foreground truncate">
                Reading
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 p-2.5 sm:p-3 rounded-2xl border border-border bg-card/90 shadow-2xs min-w-0">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-bold leading-tight truncate">
                {cachedNotes.length > 0 ? "Ready" : "Empty"}
              </div>
              <div className="text-[10px] sm:text-xs text-muted-foreground truncate">
                Status
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Search & Topic Filter Rail when notes exist */}
      {cachedNotes.length > 0 && (
        <div className="space-y-3 pb-3 border-b border-border/60">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter offline saved notes..."
              aria-label="Filter offline notes"
              className="w-full h-10 pl-10 pr-9 text-sm bg-card border border-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/40 shadow-2xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear offline filter"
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
                All ({cachedNotes.length})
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
      {cachedNotes.length === 0 ? (
        <div className="p-8 sm:p-10 rounded-2xl border border-dashed border-border text-center bg-muted/20">
          <BookOpen className="w-10 h-10 text-muted-foreground/50 mx-auto mb-3" />
          <h2 className="text-base sm:text-lg font-bold mb-1.5">
            No offline notes cached yet
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-sm mx-auto mb-5 leading-relaxed">
            Tap &ldquo;Save Offline&rdquo; inside any note, bookmark articles,
            or save all guides above while online to read anytime without
            internet.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {isOnline && allNotes.length > 0 && (
              <button
                type="button"
                disabled={syncingAll}
                onClick={() => void handleSaveAllOffline()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-primary-foreground text-xs sm:text-sm font-semibold cursor-pointer"
              >
                <CloudDownload className="w-4 h-4" />
                Save All Notes Now
              </button>
            )}
            <Link
              href="/notes"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-border bg-card hover:bg-muted text-xs sm:text-sm font-semibold transition-colors"
            >
              Explore Notes
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      ) : filteredNotes.length === 0 ? (
        <div className="p-8 rounded-2xl border border-dashed border-border text-center bg-muted/20">
          <p className="text-sm text-muted-foreground mb-3">
            No cached notes match &ldquo;{searchQuery}&rdquo;.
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
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 shrink-0">
                        <CheckCircle2 className="w-2.5 h-2.5" />
                        Offline
                      </span>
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
                      onClick={() => void handleRemoveOne(notePath, note.title)}
                      aria-label={`Remove ${note.title} from offline cache`}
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
