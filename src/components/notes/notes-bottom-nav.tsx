"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Fuse from "fuse.js";
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  Clock,
  Folder,
  FolderOpen,
  Hash,
  Home,
  Search,
  Trophy,
  WifiOff,
  X,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useNotesPwa } from "@/components/notes/notes-pwa-provider";
import { NoteMiniCover } from "@/components/notes/note-thumbnail";
import { STORAGE_KEYS } from "@/config/constants";
import { getBookmarkedNotes } from "@/lib/notes-bookmarks";
import { getNoteThumbnailTheme } from "@/lib/note-thumbnail-theme";
import { triggerHaptic } from "@/lib/notes-pwa";
import {
  popOverlayAndNavigate,
  useBackButtonClose,
  useVisualViewportBounds,
} from "@/lib/overlay-history";
import { cn } from "@/lib/utils";
import type { NoteMeta } from "@/lib/mdx";

interface NotesBottomNavProps {
  topics: {
    name: string;
    slug: string;
    description?: string;
    notes: { title: string; slug: string; readingTime: number }[];
  }[];
  allNotes: NoteMeta[];
}

export function NotesBottomNav({ topics, allNotes }: NotesBottomNavProps) {
  const pathname = usePathname() || "/notes";
  const router = useRouter();
  const { offlinePaths, isOnline } = useNotesPwa();

  const [topicsOpen, setTopicsOpen] = useState(false);
  const [topicsTab, setTopicsTab] = useState<"series" | "tags">("series");
  const [tagQuery, setTagQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [expandedTopic, setExpandedTopic] = useState<string | null>(null);
  const viewportBounds = useVisualViewportBounds(topicsOpen || searchOpen);
  const [bookmarkCount, setBookmarkCount] = useState(0);
  const [completedNotes, setCompletedNotes] = useState<string[]>([]);

  useEffect(() => {
    const syncLocal = () => {
      try {
        setBookmarkCount(getBookmarkedNotes(allNotes).length);
        setCompletedNotes(
          JSON.parse(localStorage.getItem(STORAGE_KEYS.completedNotes) || "[]"),
        );
      } catch {
        // Ignore storage parse failures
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
  }, [allNotes]);

  const fuse = useMemo(
    () =>
      new Fuse(allNotes, {
        keys: ["title", "description", "topic", "topicName", "tags"],
        threshold: 0.38,
      }),
    [allNotes],
  );

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return allNotes.slice(0, 6);
    return fuse
      .search(searchQuery)
      .slice(0, 10)
      .map((r) => r.item);
  }, [searchQuery, fuse, allNotes]);

  const allTagsWithCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const note of allNotes) {
      for (const rawTag of note.tags || []) {
        const key = rawTag.toLowerCase().trim();
        if (key) {
          counts.set(key, (counts.get(key) || 0) + 1);
        }
      }
    }
    const list = Array.from(counts.entries())
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
    const q = tagQuery.trim().toLowerCase();
    return q ? list.filter((item) => item.tag.includes(q)) : list;
  }, [allNotes, tagQuery]);

  const totalUniqueTags = useMemo(() => {
    const set = new Set<string>();
    for (const note of allNotes) {
      for (const rawTag of note.tags || []) {
        const key = rawTag.toLowerCase().trim();
        if (key) set.add(key);
      }
    }
    return set.size;
  }, [allNotes]);

  const navigateAndClose = (href: string) => {
    triggerHaptic(6);
    popOverlayAndNavigate(() => router.push(href));
    setTopicsOpen(false);
    setSearchOpen(false);
  };

  useBackButtonClose(topicsOpen, () => setTopicsOpen(false));
  useBackButtonClose(searchOpen, () => setSearchOpen(false));

  const isHomeActive = pathname === "/notes";
  const isSavedActive =
    pathname === "/notes/bookmarks" || pathname === "/notes/offline";
  const isStatsActive = pathname === "/notes/stats";

  return (
    <>
      <nav
        aria-label="Mobile Notes Bottom Navigation"
        className="fixed inset-x-3 bottom-[max(0.625rem,env(safe-area-inset-bottom))] z-50 md:hidden bg-card/88 backdrop-blur-2xl backdrop-saturate-150 border border-border/80 ring-1 ring-inset ring-foreground/[0.06] shadow-[0_12px_32px_-8px_rgba(0,0,0,0.32)] rounded-[26px] print:hidden"
      >
        <div className="grid grid-cols-5 h-[62px] px-1.5 items-center">
          <Link
            href="/notes"
            prefetch={false}
            onClick={() => triggerHaptic(6)}
            className={cn(
              "flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-[18px] text-[10px] font-medium transition-all active:scale-95",
              isHomeActive
                ? "bg-primary/12 text-primary font-semibold"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Home
              className={cn(
                "w-[19px] h-[19px] transition-transform",
                isHomeActive && "scale-105",
              )}
            />
            <span>Home</span>
          </Link>

          <button
            type="button"
            onClick={() => {
              triggerHaptic(6);
              if (!expandedTopic) {
                const active = topics.find((t) =>
                  pathname.startsWith(`/notes/${t.slug}`),
                );
                setExpandedTopic(active?.slug || topics[0]?.slug || null);
              }
              setTopicsOpen(true);
            }}
            className={cn(
              "flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-[18px] text-[10px] font-medium transition-all active:scale-95 cursor-pointer",
              topicsOpen
                ? "bg-primary/12 text-primary font-semibold"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Folder className="w-[19px] h-[19px]" />
            <span>Topics</span>
          </button>

          <button
            type="button"
            onClick={() => {
              triggerHaptic(6);
              setSearchOpen(true);
            }}
            className={cn(
              "flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-[18px] text-[10px] font-medium transition-all active:scale-95 cursor-pointer",
              searchOpen
                ? "bg-primary/12 text-primary font-semibold"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Search className="w-[19px] h-[19px]" />
            <span>Search</span>
          </button>

          <Link
            href="/notes/bookmarks"
            prefetch={false}
            onClick={() => triggerHaptic(6)}
            className={cn(
              "relative flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-[18px] text-[10px] font-medium transition-all active:scale-95",
              isSavedActive
                ? "bg-primary/12 text-primary font-semibold"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <div className="relative">
              <Bookmark
                className={cn(
                  "w-[19px] h-[19px]",
                  isSavedActive && "fill-current",
                )}
              />
              {bookmarkCount > 0 && (
                <span className="absolute -top-1 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-primary text-primary-foreground text-[9px] font-bold flex items-center justify-center tabular-nums">
                  {bookmarkCount}
                </span>
              )}
            </div>
            <span>Saved</span>
          </Link>

          <Link
            href="/notes/stats"
            prefetch={false}
            onClick={() => triggerHaptic(6)}
            className={cn(
              "flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-[18px] text-[10px] font-medium transition-all active:scale-95",
              isStatsActive
                ? "bg-primary/12 text-primary font-semibold"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Trophy
              className={cn(
                "w-[19px] h-[19px]",
                isStatsActive ? "text-amber-500 scale-105" : "",
              )}
            />
            <span>Stats</span>
          </Link>
        </div>
      </nav>

      {/* Topics Bottom Sheet */}
      <Sheet open={topicsOpen} onOpenChange={setTopicsOpen}>
        <SheetContent
          side="bottom"
          showCloseButton={false}
          style={
            viewportBounds && viewportBounds.keyboardOffset > 0
              ? {
                  bottom: `${viewportBounds.keyboardOffset}px`,
                  maxHeight: `${Math.max(260, viewportBounds.height - 16)}px`,
                }
              : undefined
          }
          className="rounded-t-3xl max-h-[82dvh] flex flex-col pb-[env(safe-area-inset-bottom)] px-0 gap-0 bg-popover/92 backdrop-blur-2xl backdrop-saturate-150 border-border/80"
        >
          <button
            type="button"
            aria-label="Dismiss topics panel"
            onClick={() => setTopicsOpen(false)}
            className="w-full pt-2.5 pb-1 flex justify-center cursor-pointer shrink-0"
          >
            <span className="w-10 h-1 rounded-full bg-border block" />
          </button>
          <SheetHeader className="px-4 pb-3 pt-1.5 border-b border-border/60 shrink-0 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <SheetTitle className="text-base font-black tracking-tight leading-tight">
                  Topics &amp; Tags
                </SheetTitle>
                <p className="text-[11px] text-muted-foreground mt-0.5 tabular-nums">
                  {topics.length} series · {totalUniqueTags} tags ·{" "}
                  {allNotes.length} guides
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTopicsOpen(false)}
                aria-label="Close topics"
                className="w-8 h-8 rounded-full bg-muted/80 hover:bg-muted border border-border/60 flex items-center justify-center text-foreground transition-colors shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Segmented Series | Tags Switcher */}
            <div
              role="tablist"
              aria-label="Browse by series or tags"
              className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-muted/60 border border-border/60"
            >
              <button
                type="button"
                role="tab"
                aria-selected={topicsTab === "series"}
                onClick={() => {
                  triggerHaptic(6);
                  setTopicsTab("series");
                }}
                className={cn(
                  "h-8 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer",
                  topicsTab === "series"
                    ? "bg-background text-foreground shadow-2xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Folder className="w-3.5 h-3.5" />
                <span>Series ({topics.length})</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={topicsTab === "tags"}
                onClick={() => {
                  triggerHaptic(6);
                  setTopicsTab("tags");
                }}
                className={cn(
                  "h-8 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer",
                  topicsTab === "tags"
                    ? "bg-background text-foreground shadow-2xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Hash className="w-3.5 h-3.5" />
                <span>Tags ({totalUniqueTags})</span>
              </button>
            </div>
          </SheetHeader>

          <div className="overflow-y-auto px-4 py-3 space-y-3 flex-1">
            {topicsTab === "series" ? (
              <>
                {topics.map((topic) => {
                  const isExpanded = expandedTopic === topic.slug;
                  const topicTheme = getNoteThumbnailTheme(topic.name);
                  const totalMinutes = topic.notes.reduce(
                    (sum, n) => sum + (n.readingTime || 0),
                    0,
                  );
                  const completedInSeries = topic.notes.filter((n) =>
                    completedNotes.includes(`/notes/${topic.slug}/${n.slug}`),
                  ).length;
                  const progressPct =
                    topic.notes.length > 0
                      ? Math.round(
                          (completedInSeries / topic.notes.length) * 100,
                        )
                      : 0;

                  return (
                    <div
                      key={topic.slug}
                      className={cn(
                        "rounded-2xl border bg-card overflow-hidden transition-colors shadow-2xs",
                        isExpanded ? "border-primary/35" : "border-border",
                      )}
                    >
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={() => {
                          triggerHaptic(6);
                          setExpandedTopic((prev) =>
                            prev === topic.slug ? null : topic.slug,
                          );
                        }}
                        className="w-full p-3.5 text-left cursor-pointer active:bg-muted/30 transition-colors"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <div
                              className={cn(
                                "w-10 h-10 rounded-xl bg-gradient-to-br flex items-center justify-center shrink-0 border border-white/10 shadow-xs",
                                topicTheme.from,
                                topicTheme.to,
                              )}
                            >
                              {isExpanded ? (
                                <FolderOpen className="w-4 h-4 text-white" />
                              ) : (
                                <Folder className="w-4 h-4 text-white" />
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-bold text-foreground truncate">
                                  {topic.name}
                                </span>
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary tabular-nums shrink-0">
                                  {topic.notes.length}{" "}
                                  {topic.notes.length === 1 ? "note" : "notes"}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 text-[11px] text-muted-foreground mt-0.5 tabular-nums">
                                <span className="inline-flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {totalMinutes}m
                                </span>
                                <span>·</span>
                                <span>
                                  {completedInSeries}/{topic.notes.length} done
                                </span>
                              </div>
                            </div>
                          </div>

                          <ChevronDown
                            className={cn(
                              "w-4 h-4 text-muted-foreground shrink-0 transition-transform duration-200",
                              isExpanded && "rotate-180 text-primary",
                            )}
                          />
                        </div>

                        {/* Series completion bar */}
                        <div className="mt-2.5 w-full h-1.5 rounded-full bg-muted overflow-hidden">
                          <div
                            className="h-full bg-primary rounded-full transition-all duration-300"
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="border-t border-border/60 bg-muted/20 px-2.5 py-2.5 space-y-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              navigateAndClose(`/notes/${topic.slug}`)
                            }
                            className="w-full px-3 py-2 rounded-xl bg-primary/10 hover:bg-primary/15 text-xs font-semibold text-primary flex items-center justify-between transition-colors cursor-pointer"
                          >
                            <span>Open {topic.name} Series</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>

                          <div className="space-y-1">
                            {topic.notes.map((note, idx) => {
                              const notePath = `/notes/${topic.slug}/${note.slug}`;
                              const isActive = pathname === notePath;
                              const isCompleted =
                                completedNotes.includes(notePath);
                              const isOfflineSaved = offlinePaths.has(notePath);
                              return (
                                <button
                                  key={note.slug}
                                  type="button"
                                  onClick={() => navigateAndClose(notePath)}
                                  className={cn(
                                    "w-full text-left px-2.5 py-2 rounded-xl text-[13px] flex items-center justify-between gap-2.5 transition-colors cursor-pointer",
                                    isActive
                                      ? "bg-primary text-primary-foreground font-semibold shadow-2xs"
                                      : "hover:bg-muted/80 text-foreground",
                                  )}
                                >
                                  <span className="flex items-center gap-2.5 min-w-0 flex-1">
                                    <span
                                      className={cn(
                                        "w-5 h-5 rounded-md text-[10px] font-bold flex items-center justify-center shrink-0 tabular-nums",
                                        isActive
                                          ? "bg-primary-foreground/20 text-primary-foreground"
                                          : "bg-muted text-muted-foreground",
                                      )}
                                    >
                                      {String(idx + 1).padStart(2, "0")}
                                    </span>
                                    <span className="line-clamp-1">
                                      {note.title}
                                    </span>
                                  </span>
                                  <span className="flex items-center gap-1.5 shrink-0 text-[11px] opacity-85 tabular-nums">
                                    {isOfflineSaved && (
                                      <span
                                        title="Offline ready"
                                        className="w-1.5 h-1.5 rounded-full bg-emerald-400"
                                      />
                                    )}
                                    {isCompleted && (
                                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                                    )}
                                    <span>{note.readingTime}m</span>
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}

                {(!isOnline || offlinePaths.size > 0) && (
                  <button
                    type="button"
                    onClick={() => navigateAndClose("/notes/offline")}
                    className={cn(
                      "w-full px-4 py-3 rounded-2xl border text-xs font-semibold flex items-center justify-between cursor-pointer transition-colors",
                      !isOnline
                        ? "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                        : "border-border bg-card hover:border-primary/40 text-foreground",
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <WifiOff className="w-4 h-4 text-primary" />
                      <span>Open Offline Library</span>
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-muted-foreground" />
                  </button>
                )}
              </>
            ) : (
              <div className="space-y-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={tagQuery}
                    onChange={(e) => setTagQuery(e.target.value)}
                    placeholder="Filter tags & concepts..."
                    aria-label="Filter sheet tags"
                    className="w-full h-9 pl-9 pr-8 text-xs rounded-xl bg-muted/60 border border-border focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                  {tagQuery && (
                    <button
                      type="button"
                      onClick={() => setTagQuery("")}
                      aria-label="Clear sheet tag filter"
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-background/80 text-muted-foreground hover:text-foreground flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>

                {allTagsWithCounts.length === 0 ? (
                  <p className="text-center text-xs text-muted-foreground py-8">
                    No tags matching &ldquo;{tagQuery}&rdquo;.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-2">
                    {allTagsWithCounts.map(({ tag, count }) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() =>
                          navigateAndClose(
                            `/notes/tags/${encodeURIComponent(tag)}`,
                          )
                        }
                        className="w-full p-3 rounded-2xl border border-border bg-card hover:border-primary/40 active:scale-[0.99] transition-all flex items-center justify-between gap-3 text-left cursor-pointer"
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                            <Hash className="w-4 h-4" />
                          </span>
                          <span className="text-sm font-semibold text-foreground capitalize truncate">
                            {tag}
                          </span>
                        </span>
                        <span className="flex items-center gap-2 shrink-0">
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-muted text-muted-foreground tabular-nums">
                            {count}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 text-muted-foreground" />
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => navigateAndClose("/notes/tags")}
                  className="w-full px-4 py-2.5 rounded-2xl border border-border bg-muted/40 hover:bg-muted text-xs font-semibold text-primary flex items-center justify-between cursor-pointer transition-colors"
                >
                  <span>Open Full Tags Directory</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </SheetContent>
      </Sheet>

      {/* Keyboard-aware Instant Search Sheet (pinned to top so live results sit above soft keyboard) */}
      <Sheet open={searchOpen} onOpenChange={setSearchOpen}>
        <SheetContent
          side="top"
          showCloseButton={false}
          style={
            viewportBounds
              ? {
                  top: `${viewportBounds.top}px`,
                  height: `${viewportBounds.height}px`,
                  maxHeight: `${viewportBounds.height}px`,
                }
              : undefined
          }
          className="inset-x-0 top-0 h-[100dvh] max-h-[100dvh] flex flex-col pt-[env(safe-area-inset-top)] pb-0 px-0 gap-0 border-b border-border/75 rounded-none bg-popover/92 backdrop-blur-2xl backdrop-saturate-150"
        >
          <SheetHeader className="px-4 py-3 border-b border-border/75 shrink-0 bg-background/85 backdrop-blur-xl backdrop-saturate-150">
            <SheetTitle className="sr-only">Search Digital Notes</SheetTitle>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                searchInputRef.current?.blur();
              }}
              className="flex items-center gap-2"
            >
              <div className="relative flex items-center flex-1 min-w-0">
                <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="search"
                  inputMode="search"
                  enterKeyHint="search"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search notes, topics, tags..."
                  className="w-full h-10 pl-10 pr-9 text-sm rounded-xl bg-muted/60 border border-border focus:outline-none focus:ring-2 focus:ring-primary/40 [&::-webkit-search-cancel-button]:hidden"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      searchInputRef.current?.focus();
                    }}
                    aria-label="Clear search query"
                    className="absolute right-2.5 w-6 h-6 rounded-full bg-background/80 text-muted-foreground hover:text-foreground flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(6);
                  setSearchOpen(false);
                }}
                aria-label="Close search"
                className="w-8 h-8 rounded-full bg-muted/80 hover:bg-muted border border-border/60 flex items-center justify-center text-foreground transition-colors shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </form>
            <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground px-0.5 tabular-nums">
              <span>
                {searchQuery.trim()
                  ? `${searchResults.length} ${searchResults.length === 1 ? "match" : "matches"}`
                  : "Recent guides"}
              </span>
              <span>Tap result to open</span>
            </div>
          </SheetHeader>

          <div
            onTouchMove={() => {
              if (document.activeElement === searchInputRef.current) {
                searchInputRef.current?.blur();
              }
            }}
            className="overflow-y-auto px-4 py-3 space-y-2 flex-1 min-h-0 overscroll-contain pb-[max(1rem,env(safe-area-inset-bottom))]"
          >
            {searchResults.length === 0 ? (
              <p className="text-center text-sm text-muted-foreground py-12">
                No notes matching &ldquo;{searchQuery}&rdquo;.
              </p>
            ) : (
              searchResults.map((note) => {
                const notePath = `/notes/${note.topic}/${note.slug}`;
                const isOfflineSaved = offlinePaths.has(notePath);
                return (
                  <button
                    key={notePath}
                    type="button"
                    onClick={() => navigateAndClose(notePath)}
                    className="w-full text-left p-3 rounded-2xl border border-border bg-card hover:border-primary/50 active:scale-[0.99] transition-all flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[11px] font-semibold text-primary truncate">
                          {note.topicName || note.topic}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground shrink-0 tabular-nums">
                          {isOfflineSaved && (
                            <span
                              title="Offline ready"
                              className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block"
                            />
                          )}
                          <Clock className="w-3 h-3" />
                          {note.readingTime} min
                        </span>
                      </div>
                      <div className="text-sm font-bold line-clamp-1 text-foreground">
                        {note.title}
                      </div>
                      <div className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                        {note.description}
                      </div>
                    </div>

                    <NoteMiniCover
                      title={note.title}
                      topicName={note.topicName || note.topic}
                      className="w-14 h-14 rounded-xl shrink-0"
                    />
                  </button>
                );
              })
            )}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
