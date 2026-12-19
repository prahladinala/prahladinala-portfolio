"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Hash, Search, X } from "lucide-react";
import { triggerHaptic } from "@/lib/notes-pwa";

export interface TagCountItem {
  tag: string;
  count: number;
}

export function TagsDirectoryClient({
  tags,
  totalNotes,
}: {
  tags: TagCountItem[];
  totalNotes: number;
}) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return tags;
    return tags.filter((item) => item.tag.toLowerCase().includes(q));
  }, [tags, query]);

  return (
    <div className="max-w-4xl pb-24 space-y-5 md:space-y-7 animate-in fade-in duration-300">
      <header className="flex items-center gap-3">
        <div className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-primary/15 text-primary border border-primary/20 flex items-center justify-center shrink-0">
          <Hash className="w-5 h-5 md:w-6 md:h-6" />
        </div>
        <div className="min-w-0">
          <h1 className="text-2xl md:text-3xl font-black tracking-tight leading-tight">
            Topics &amp; Tags
          </h1>
          <p className="text-xs md:text-sm text-muted-foreground mt-0.5 tabular-nums">
            {tags.length} {tags.length === 1 ? "tag" : "tags"} across{" "}
            {totalNotes} {totalNotes === 1 ? "guide" : "guides"}
          </p>
        </div>
      </header>

      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter concepts & tags..."
          aria-label="Filter tags"
          className="w-full h-10 pl-10 pr-9 text-sm bg-card border border-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/40 shadow-2xs"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear tag filter"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-muted text-muted-foreground hover:text-foreground flex items-center justify-center cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="p-8 rounded-2xl border border-dashed border-border text-center bg-muted/20">
          <p className="text-sm text-muted-foreground mb-3">
            No tags matching &ldquo;{query}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => setQuery("")}
            className="px-4 py-1.5 rounded-full border border-border bg-card text-xs font-semibold cursor-pointer"
          >
            Reset filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 md:gap-3">
          {filtered.map(({ tag, count }) => (
            <Link
              key={tag}
              href={`/notes/tags/${encodeURIComponent(tag)}`}
              onClick={() => triggerHaptic(6)}
              className="group p-3.5 rounded-2xl border border-border bg-card hover:border-primary/50 active:scale-[0.98] transition-all flex items-center justify-between gap-3 shadow-2xs"
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Hash className="w-4 h-4" />
                </span>
                <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors truncate capitalize">
                  {tag}
                </span>
              </span>

              <span className="flex items-center gap-2 shrink-0">
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-muted text-muted-foreground tabular-nums">
                  {count}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary transition-colors" />
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
