"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import dayjs from "dayjs";
import { ArrowRight, Search, Clock, RotateCcw } from "lucide-react";
import Fuse from "fuse.js";
import type { NoteMeta } from "@/lib/mdx";
import { cn } from "@/lib/utils";
import { NoteThumbnail } from "@/components/notes/note-thumbnail";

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
    <div className="space-y-6">
      {/* Unified Search + Filter Controls */}
      <div className="flex flex-col gap-3.5 pb-4 border-b border-border/60">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search notes by title, topic, or tag..."
              aria-label="Search notes"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-card border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 transition-shadow shadow-2xs"
            />
          </div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="tabular-nums font-medium">
              Showing {filteredNotes.length} of {notes.length}{" "}
              {notes.length === 1 ? "note" : "notes"}
            </span>
            {hasFilters && (
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md hover:bg-muted text-foreground font-medium transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Filter Chips */}
        <div className="flex flex-wrap items-center justify-between gap-3">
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
        <div className="grid gap-4">
          {filteredNotes.map((note) => (
            <Link
              key={`${note.topic}/${note.slug}`}
              href={`/notes/${note.topic}/${note.slug}`}
              className="block group"
            >
              <article className="p-4 sm:p-5 rounded-2xl border border-border bg-card hover:border-primary/50 hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 shadow-xs">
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
              </article>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
