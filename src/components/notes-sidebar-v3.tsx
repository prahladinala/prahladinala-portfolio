"use client";
import { STORAGE_KEYS } from "@/config/constants";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  FolderOpen,
  Folder,
  CheckCircle,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronDown,
  ChevronUp,
  Bookmark,
  Trophy,
  Keyboard,
  Hash,
  Home,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type SidebarProps = {
  topics: {
    name: string;
    slug?: string;
    notes: { title: string; slug: string }[];
  }[];
};

export function NotesSidebar({ topics }: SidebarProps) {
  const pathname = usePathname();
  // On mobile (<768px) default to collapsed; on desktop expand after hydration cleanly
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [completedNotes, setCompletedNotes] = useState<string[]>([]);
  const [bookmarkedNotes, setBookmarkedNotes] = useState<string[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const loadState = () => {
      try {
        setCompletedNotes(
          JSON.parse(localStorage.getItem(STORAGE_KEYS.completedNotes) || "[]"),
        );
        const newKeys = JSON.parse(
          localStorage.getItem(STORAGE_KEYS.bookmarkedNotes) || "[]",
        );
        const oldKeys = JSON.parse(
          localStorage.getItem(STORAGE_KEYS.oldBookmarks) || "[]",
        );
        setBookmarkedNotes(Array.from(new Set([...newKeys, ...oldKeys])));
      } catch {}
    };

    const rafId = window.requestAnimationFrame(() => {
      setMounted(true);
      if (window.innerWidth >= 768) {
        setIsCollapsed(false);
      }
      loadState();
    });

    const handleToggle = () => setIsCollapsed((prev) => !prev);
    window.addEventListener("prahlad-notes-updated", loadState);
    window.addEventListener("prahlad-toggle-sidebar", handleToggle);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("prahlad-notes-updated", loadState);
      window.removeEventListener("prahlad-toggle-sidebar", handleToggle);
    };
  }, []);

  return (
    <aside
      aria-label="Notes navigation"
      className={cn(
        "hidden md:block shrink-0 transition-all duration-300 md:border-r border-border mb-4 md:mb-0 print:hidden relative",
        isCollapsed
          ? "w-full md:w-12 pr-0 md:pr-2"
          : "w-full md:w-64 lg:w-72 pr-0 md:pr-6",
      )}
      suppressHydrationWarning
    >
      {/* Toggle Button for Desktop */}
      <Button
        variant="ghost"
        size="icon"
        aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        className="absolute -right-4 top-2 z-10 hidden md:flex rounded-full border border-border bg-background shadow-sm h-8 w-8 text-muted-foreground hover:text-primary"
        onClick={() => setIsCollapsed(!isCollapsed)}
        title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
      >
        {isCollapsed ? (
          <PanelLeftOpen className="h-4 w-4" />
        ) : (
          <PanelLeftClose className="h-4 w-4" />
        )}
      </Button>

      {/* Toggle Button for Mobile */}
      <Button
        variant="outline"
        className="w-full flex md:hidden items-center justify-between mb-2"
        onClick={() => setIsCollapsed(!isCollapsed)}
      >
        <span className="flex items-center gap-2 font-semibold">
          <BookOpen className="w-4 h-4 text-primary" />
          {isCollapsed ? "Browse Topics & Notes" : "Hide Navigation"}
        </span>
        {isCollapsed ? (
          <ChevronDown className="w-4 h-4 text-muted-foreground" />
        ) : (
          <ChevronUp className="w-4 h-4 text-muted-foreground" />
        )}
      </Button>

      <div
        className={cn(
          "sticky top-24 overflow-hidden transition-all duration-300",
          isCollapsed
            ? "max-h-0 md:max-h-none opacity-0 md:opacity-0 md:pointer-events-none"
            : "max-h-[2000px] opacity-100",
        )}
      >
        {/* Fixed width inner wrapper to prevent text squishing during animation */}
        <div className="w-[calc(100vw-2rem)] md:w-[232px] lg:w-[264px] pt-3 md:pt-0">
          <Link
            href="/notes"
            prefetch={false}
            className="hidden md:flex items-center gap-3 mb-6 group"
          >
            <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors shadow-2xs">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold tracking-tight leading-none">
                Digital Notes
              </h2>
              <span className="text-[11px] text-muted-foreground">
                Knowledge Base
              </span>
            </div>
          </Link>

          <div className="space-y-1">
            <Link
              href="/notes"
              prefetch={false}
              className={cn(
                "font-medium text-sm flex items-center gap-2.5 px-3 py-2 rounded-lg transition-all",
                pathname === "/notes"
                  ? "bg-primary/10 text-primary font-semibold"
                  : "hover:bg-muted text-muted-foreground hover:text-foreground",
              )}
            >
              <Home className="w-4 h-4" />
              All Notes Overview
            </Link>

            <Link
              href="/notes/bookmarks"
              prefetch={false}
              className={cn(
                "font-medium text-sm flex items-center gap-2.5 px-3 py-2 rounded-lg transition-all",
                pathname === "/notes/bookmarks"
                  ? "bg-primary/10 text-primary font-semibold"
                  : "hover:bg-muted text-muted-foreground hover:text-foreground",
              )}
            >
              <Bookmark
                className={cn(
                  "w-4 h-4",
                  pathname === "/notes/bookmarks" ? "fill-current" : "",
                )}
              />
              Bookmarks
            </Link>

            <Link
              href="/notes/stats"
              prefetch={false}
              className={cn(
                "font-medium text-sm flex items-center gap-2.5 px-3 py-2 rounded-lg transition-all",
                pathname === "/notes/stats"
                  ? "bg-primary/10 text-primary font-semibold"
                  : "hover:bg-muted text-muted-foreground hover:text-foreground",
              )}
            >
              <Trophy className="w-4 h-4 text-amber-500" />
              Stats &amp; Streaks
            </Link>

            <Link
              href="/notes/tags"
              prefetch={false}
              className={cn(
                "font-medium text-sm flex items-center gap-2.5 px-3 py-2 rounded-lg transition-all",
                pathname?.startsWith("/notes/tags")
                  ? "bg-primary/10 text-primary font-semibold"
                  : "hover:bg-muted text-muted-foreground hover:text-foreground",
              )}
            >
              <Hash className="w-4 h-4" />
              Browse Tags
            </Link>

            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(new CustomEvent("prahlad-open-shortcuts"))
              }
              className="w-full font-medium text-sm flex items-center justify-between px-3 py-2 rounded-lg transition-all hover:bg-muted text-muted-foreground hover:text-foreground group cursor-pointer"
              title="Keyboard Shortcuts (Press ?)"
            >
              <span className="flex items-center gap-2.5">
                <Keyboard className="w-4 h-4 text-primary" />
                Shortcuts
              </span>
              <kbd className="px-1.5 py-0.5 text-[10px] font-mono font-bold text-muted-foreground bg-muted group-hover:bg-background border border-border rounded shadow-2xs">
                ?
              </kbd>
            </button>
          </div>

          <div className="mt-6 pt-4 border-t border-border/60">
            <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Topics
            </p>
            {topics.length === 0 ? (
              <p className="text-sm text-muted-foreground px-3">
                No topics found.
              </p>
            ) : (
              <div className="space-y-1">
                {topics.map((topic) => {
                  const topicSlug = topic.slug || topic.name;
                  const isTopicActive =
                    pathname?.startsWith(`/notes/${topicSlug}`) ?? false;

                  return (
                    <div key={topicSlug} className="flex flex-col gap-1">
                      <Link
                        href={`/notes/${topicSlug}`}
                        prefetch={false}
                        className={cn(
                          "font-semibold text-sm flex items-center justify-between gap-2 px-3 py-2 rounded-lg transition-all",
                          isTopicActive
                            ? "bg-primary/10 text-primary"
                            : "hover:bg-muted text-muted-foreground hover:text-foreground",
                        )}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          {isTopicActive ? (
                            <FolderOpen className="w-4 h-4 shrink-0" />
                          ) : (
                            <Folder className="w-4 h-4 shrink-0" />
                          )}
                          <span className="truncate">{topic.name}</span>
                        </span>
                        <span className="text-[11px] px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground tabular-nums shrink-0">
                          {topic.notes.length}
                        </span>
                      </Link>

                      {isTopicActive && (
                        <ul className="space-y-1 mt-1 mb-2 ml-4 pl-3 border-l border-border/60">
                          {topic.notes.map((note) => {
                            const notePath = `/notes/${topicSlug}/${note.slug}`;
                            const isNoteActive = pathname === notePath;
                            const isNoteCompleted =
                              completedNotes.includes(notePath);
                            const isNoteBookmarked =
                              bookmarkedNotes.includes(notePath);

                            return (
                              <li key={note.slug}>
                                <Link
                                  href={notePath}
                                  prefetch={false}
                                  className={cn(
                                    "text-xs sm:text-sm flex items-center justify-between px-2.5 py-1.5 rounded-md transition-all group",
                                    isNoteActive
                                      ? "bg-primary text-primary-foreground font-medium shadow-xs"
                                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                                  )}
                                >
                                  <span className="line-clamp-1">
                                    {note.title}
                                  </span>
                                  {mounted &&
                                    (isNoteCompleted || isNoteBookmarked) && (
                                      <div className="flex items-center gap-1 shrink-0 ml-2">
                                        {isNoteBookmarked && (
                                          <Bookmark
                                            className={cn(
                                              "w-3 h-3 fill-current",
                                              isNoteActive
                                                ? "text-primary-foreground/90"
                                                : "text-primary",
                                            )}
                                          />
                                        )}
                                        {isNoteCompleted && (
                                          <CheckCircle
                                            className={cn(
                                              "w-3 h-3",
                                              isNoteActive
                                                ? "text-primary-foreground/90"
                                                : "text-green-500/80",
                                            )}
                                          />
                                        )}
                                      </div>
                                    )}
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}
