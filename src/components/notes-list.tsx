"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import dayjs from "dayjs";
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import Fuse from "fuse.js";
import type { NoteMeta } from "@/lib/mdx";
import { cn } from "@/lib/utils";
import {
  NoteMiniCover,
  NoteThumbnail,
} from "@/components/notes/note-thumbnail";
import { useNotesPwa } from "@/components/notes/notes-pwa-provider";
import { STORAGE_KEYS } from "@/config/constants";
import {
  doesBookmarkMatchNote,
  getStoredBookmarkPaths,
  toggleNotePathBookmark,
} from "@/lib/notes-bookmarks";
import { triggerHaptic } from "@/lib/notes-pwa";
import { toast } from "@/components/ui/toast";

const DIFFICULTIES = ["All", "Beginner", "Intermediate", "Advanced"] as const;
type DifficultyFilter = (typeof DIFFICULTIES)[number];

interface NotesListProps {
  notes: NoteMeta[];
  showTopicFilter?: boolean;
  showThumbnails?: boolean;
}

export function NotesList({
  notes,
  showTopicFilter = false,
  showThumbnails = true,
}: NotesListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTopic, setActiveTopic] = useState<string>("All");
  const [activeDifficulty, setActiveDifficulty] =
    useState<DifficultyFilter>("All");
  const [bookmarkedPaths, setBookmarkedPaths] = useState<string[]>([]);
  const [completedPaths, setCompletedPaths] = useState<string[]>([]);
  const { offlinePaths, saveOffline, removeOffline } = useNotesPwa();

  useEffect(() => {
    const syncLocal = () => {
      setBookmarkedPaths(getStoredBookmarkPaths());
      try {
        const completed = JSON.parse(
          localStorage.getItem(STORAGE_KEYS.completedNotes) || "[]",
        );
        setCompletedPaths(Array.isArray(completed) ? completed : []);
      } catch {
        setCompletedPaths([]);
      }
    };

    const rafId = window.requestAnimationFrame(syncLocal);
    window.addEventListener("prahlad-notes-updated", syncLocal);
    window.addEventListener("storage", syncLocal);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("prahlad-notes-updated", syncLocal);
      window.removeEventListener("storage", syncLocal);
    };
  }, []);

  const handleToggleCardBookmark = async (notePath: string) => {
    triggerHaptic(8);
    try {
      const nowBookmarked = toggleNotePathBookmark(notePath);
      if (nowBookmarked) {
        const cached = await saveOffline(notePath);
        toast.success(
          cached ? "Bookmarked & saved offline" : "Saved to bookmarks",
        );
      } else {
        await removeOffline(notePath);
        toast.info("Removed from bookmarks");
      }
    } catch {
      // Ignore storage errors
    }
  };

  const availableTopics = useMemo(() => {
    const map = new Map<string, string>();
    for (const note of notes) {
      if (!map.has(note.topic)) {
        map.set(note.topic, note.topicName || note.topic);
      }
    }
    return Array.from(map.entries()).map(([slug, name]) => ({ slug, name }));
  }, [notes]);

  const fuse = useMemo(
    () =>
      new Fuse(notes, {
        keys: ["title", "description", "topic", "topicName", "tags"],
        threshold: 0.38,
        distance: 100,
      }),
    [notes],
  );

  const filteredNotes = useMemo(() => {
    const base = searchQuery.trim()
      ? fuse.search(searchQuery).map((result) => result.item)
      : notes;

    return base.filter((note) => {
      if (activeTopic !== "All" && note.topic !== activeTopic) return false;
      if (activeDifficulty !== "All" && note.difficulty !== activeDifficulty) {
        return false;
      }
      return true;
    });
  }, [searchQuery, fuse, notes, activeTopic, activeDifficulty]);

  const hasFilters =
    Boolean(searchQuery.trim()) ||
    activeTopic !== "All" ||
    activeDifficulty !== "All";

  const resetAll = () => {
    setSearchQuery("");
    setActiveTopic("All");
    setActiveDifficulty("All");
  };

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Unified Search + Filter Controls */}
      <div className="flex flex-col gap-3 pb-3 md:pb-4 border-b border-border/60">
        <div className="flex items-center justify-between gap-2.5">
          <div className="relative flex-1 md:max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <input
              type="text"
              placeholder="Filter articles by title or tag..."
              aria-label="Search notes"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 pl-10 pr-9 text-sm bg-card border border-border rounded-2xl md:rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 transition-shadow shadow-2xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear filter search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-muted text-muted-foreground hover:text-foreground flex items-center justify-center cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground shrink-0">
            <span className="md:hidden px-2.5 py-1 rounded-full bg-muted/70 text-[11px] font-semibold tabular-nums">
              {filteredNotes.length}/{notes.length}
            </span>
            <span className="hidden md:inline tabular-nums font-medium">
              Showing {filteredNotes.length} of {notes.length}{" "}
              {notes.length === 1 ? "note" : "notes"}
            </span>
            {hasFilters && (
              <button
                type="button"
                onClick={resetAll}
                className="hidden md:inline-flex items-center gap-1 px-2 py-1 rounded-md hover:bg-muted text-foreground font-medium transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Mobile: Single-row horizontal scrollable filter rail */}
        <div className="md:hidden flex items-center gap-1.5 overflow-x-auto no-scrollbar -mx-4 px-4 py-0.5">
          {showTopicFilter && availableTopics.length > 1 && (
            <>
              <button
                type="button"
                aria-pressed={activeTopic === "All"}
                onClick={() => setActiveTopic("All")}
                className={cn(
                  "px-3 py-1.5 rounded-full text-xs font-medium border whitespace-nowrap transition-colors cursor-pointer shrink-0",
                  activeTopic === "All"
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card text-muted-foreground border-border",
                )}
              >
                All Topics
              </button>
              {availableTopics.map((topic) => (
                <button
                  key={topic.slug}
                  type="button"
                  aria-pressed={activeTopic === topic.slug}
                  onClick={() => setActiveTopic(topic.slug)}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-xs font-medium border whitespace-nowrap transition-colors cursor-pointer shrink-0",
                    activeTopic === topic.slug
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-card text-muted-foreground border-border",
                  )}
                >
                  {topic.name}
                </button>
              ))}
              <span className="h-4 w-px bg-border mx-1 shrink-0" />
            </>
          )}

          {DIFFICULTIES.map((level) => (
            <button
              key={level}
              type="button"
              aria-pressed={activeDifficulty === level}
              onClick={() => setActiveDifficulty(level)}
              className={cn(
                "px-3 py-1.5 rounded-full text-xs font-medium border whitespace-nowrap transition-colors cursor-pointer shrink-0",
                activeDifficulty === level
                  ? "bg-foreground text-background border-foreground"
                  : "bg-muted/50 text-muted-foreground border-border/70",
              )}
            >
              {level === "All" ? "All Levels" : level}
            </button>
          ))}

          {hasFilters && (
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-destructive/10 text-destructive border border-destructive/20 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          )}
        </div>

        {/* Desktop Filter Chips */}
        <div className="hidden md:flex flex-wrap items-center justify-between gap-3">
          {showTopicFilter && availableTopics.length > 1 && (
            <div
              role="group"
              aria-label="Filter notes by topic"
              className="inline-flex flex-wrap items-center gap-1.5"
            >
              <button
                type="button"
                aria-pressed={activeTopic === "All"}
                onClick={() => setActiveTopic("All")}
                className={cn(
                  "px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer",
                  activeTopic === "All"
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card text-muted-foreground border-border hover:border-primary/40 hover:text-foreground",
                )}
              >
                All Topics
              </button>
              {availableTopics.map((topic) => (
                <button
                  key={topic.slug}
                  type="button"
                  aria-pressed={activeTopic === topic.slug}
                  onClick={() => setActiveTopic(topic.slug)}
                  className={cn(
                    "px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer",
                    activeTopic === topic.slug
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-card text-muted-foreground border-border hover:border-primary/40 hover:text-foreground",
                  )}
                >
                  {topic.name}
                </button>
              ))}
            </div>
          )}

          <div
            role="group"
            aria-label="Filter notes by difficulty"
            className="inline-flex flex-wrap items-center gap-1 bg-muted/50 p-1 rounded-lg border border-border/60"
          >
            {DIFFICULTIES.map((level) => (
              <button
                key={level}
                type="button"
                aria-pressed={activeDifficulty === level}
                onClick={() => setActiveDifficulty(level)}
                className={cn(
                  "px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer",
                  activeDifficulty === level
                    ? "bg-background text-foreground shadow-2xs border border-border/60"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {level === "All" ? "All Levels" : level}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Notes Grid */}
      {filteredNotes.length === 0 ? (
        <div className="p-10 text-center bg-muted/30 rounded-2xl border border-dashed border-border">
          <p className="text-muted-foreground mb-3">
            No notes found matching your current search or filters.
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={resetAll}
              className="px-4 py-1.5 text-xs font-semibold rounded-full border border-border bg-card hover:border-primary/50 text-foreground transition-colors cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-3.5 md:gap-4">
          {filteredNotes.map((note) => {
            const notePath = `/notes/${note.topic}/${note.slug}`;
            const isBookmarked = bookmarkedPaths.some((p) =>
              doesBookmarkMatchNote(p, note),
            );
            const isCompleted = completedPaths.includes(notePath);
            const isOfflineReady = offlinePaths.has(notePath);

            return (
              <article
                key={notePath}
                className="group p-4 sm:p-5 rounded-2xl border border-border bg-card hover:border-primary/50 hover:shadow-md transition-all duration-200 md:hover:-translate-y-0.5 shadow-xs"
              >
                {/* Mobile Native Editorial Card Layout */}
                <div className="md:hidden">
                  <Link
                    href={notePath}
                    prefetch={false}
                    onClick={() => triggerHaptic(6)}
                    className="block active:opacity-80 transition-opacity"
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="px-2 py-0.5 bg-primary/10 text-primary rounded-md text-[11px] font-semibold truncate">
                          {note.topicName || note.topic}
                        </span>
                        {note.difficulty && (
                          <span
                            className={cn(
                              "text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0",
                              note.difficulty === "Beginner" &&
                                "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
                              note.difficulty === "Intermediate" &&
                                "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
                              note.difficulty === "Advanced" &&
                                "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20",
                            )}
                          >
                            {note.difficulty}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0 text-[11px] text-muted-foreground font-medium">
                        {isOfflineReady && (
                          <span
                            title="Offline ready"
                            className="w-2 h-2 rounded-full bg-emerald-500 inline-block"
                          />
                        )}
                        {isCompleted && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                        )}
                        {note.readingTime > 0 && (
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Clock className="w-3 h-3" />
                            {note.readingTime}m
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-start justify-between gap-3.5">
                      <div className="flex-1 min-w-0">
                        <h2 className="text-[15.5px] font-bold leading-snug tracking-tight text-foreground group-hover:text-primary transition-colors line-clamp-2">
                          {note.title}
                        </h2>
                        <p className="text-[13px] text-muted-foreground line-clamp-2 leading-relaxed mt-1">
                          {note.description}
                        </p>
                      </div>

                      {showThumbnails && (
                        <NoteMiniCover
                          title={note.title}
                          topicName={note.topicName || note.topic}
                          className="shrink-0 mt-0.5"
                        />
                      )}
                    </div>
                  </Link>

                  <div className="flex items-center justify-between gap-2 pt-2.5 mt-3 border-t border-border/40">
                    <div className="flex items-center gap-1.5 min-w-0 overflow-hidden">
                      {note.date && (
                        <time className="text-[11px] text-muted-foreground/80 shrink-0 mr-1">
                          {dayjs(note.date).format("MMM D")}
                        </time>
                      )}
                      {note.tags?.slice(0, 2).map((tag) => (
                        <span
                          key={tag}
                          className="text-[10px] px-1.5 py-0.5 rounded-md bg-muted text-muted-foreground truncate max-w-[90px]"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleCardBookmark(notePath)}
                        aria-label={
                          isBookmarked
                            ? `Remove ${note.title} from bookmarks`
                            : `Bookmark ${note.title}`
                        }
                        className={cn(
                          "w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer",
                          isBookmarked
                            ? "bg-primary/15 text-primary"
                            : "text-muted-foreground hover:bg-muted",
                        )}
                      >
                        <Bookmark
                          className="w-4 h-4"
                          fill={isBookmarked ? "currentColor" : "none"}
                        />
                      </button>
                      <Link
                        href={notePath}
                        prefetch={false}
                        onClick={() => triggerHaptic(6)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-primary pl-1"
                      >
                        Read <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>

                {/* Desktop Card Layout (unchanged) */}
                <Link
                  href={notePath}
                  prefetch={false}
                  className="hidden md:block"
                >
                  <div
                    className={cn(
                      "flex flex-col gap-5",
                      showThumbnails && "md:flex-row md:items-stretch",
                    )}
                  >
                    {showThumbnails && (
                      <div className="w-full md:w-64 lg:w-72 shrink-0">
                        <NoteThumbnail
                          title={note.title}
                          topicName={note.topicName || note.topic}
                          readingTime={note.readingTime}
                          className="rounded-xl border border-white/10 shadow-2xs h-full"
                        />
                      </div>
                    )}

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2.5 py-0.5 bg-primary/10 text-primary rounded-md text-xs font-semibold">
                              {note.topicName || note.topic}
                            </span>

                            {note.difficulty && (
                              <span
                                className={cn(
                                  "text-[11px] font-semibold px-2 py-0.5 rounded-full border",
                                  note.difficulty === "Beginner" &&
                                    "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
                                  note.difficulty === "Intermediate" &&
                                    "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
                                  note.difficulty === "Advanced" &&
                                    "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20",
                                )}
                              >
                                {note.difficulty}
                              </span>
                            )}

                            {note.readingTime > 0 && (
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                                <Clock className="w-3.5 h-3.5" />
                                {note.readingTime} min read
                              </span>
                            )}
                          </div>

                          {note.date && (
                            <time className="text-xs text-muted-foreground/80">
                              {dayjs(note.date).format("MMM D, YYYY")}
                            </time>
                          )}
                        </div>

                        <h2 className="text-lg sm:text-xl font-bold mb-1.5 tracking-tight group-hover:text-primary transition-colors line-clamp-2">
                          {note.title}
                        </h2>
                        <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed mb-4">
                          {note.description}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border/50 mt-auto">
                        {note.tags && note.tags.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {note.tags.slice(0, 3).map((tag) => (
                              <span
                                key={tag}
                                className="text-[11px] px-2 py-0.5 rounded-md bg-muted text-muted-foreground"
                              >
                                #{tag}
                              </span>
                            ))}
                            {note.tags.length > 3 && (
                              <span className="text-[11px] px-2 py-0.5 rounded-md bg-muted text-muted-foreground">
                                +{note.tags.length - 3}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span />
                        )}

                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary group-hover:gap-1.5 transition-all">
                          Read note <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
