"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp } from "lucide-react";

interface NoteTagsProps {
  tags?: string[];
  maxVisible?: number;
}

export function NoteTags({ tags, maxVisible = 3 }: NoteTagsProps) {
  const [showAll, setShowAll] = useState(false);

  if (!tags || tags.length === 0) {
    return null;
  }

  const hasMore = tags.length > maxVisible;
  const visibleTags = showAll || !hasMore ? tags : tags.slice(0, maxVisible);
  const hiddenCount = tags.length - maxVisible;

  return (
    <div className="flex flex-wrap items-center gap-2 mt-4 print:hidden">
      {visibleTags.map((tag) => (
        <Link
          key={tag}
          href={`/notes/tags/${encodeURIComponent(tag.toLowerCase())}`}
          className="px-2.5 py-0.5 bg-muted/50 border border-border/50 hover:bg-primary/10 hover:border-primary/30 rounded-full text-xs font-medium text-muted-foreground hover:text-primary transition-colors"
        >
          #{tag}
        </Link>
      ))}

      {hasMore && (
        <button
          type="button"
          onClick={() => setShowAll((prev) => !prev)}
          aria-expanded={showAll}
          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border border-dashed border-border hover:border-primary/40 bg-background hover:bg-primary/5 text-muted-foreground hover:text-primary transition-colors cursor-pointer"
        >
          {showAll ? (
            <>
              <span>Show less</span>
              <ChevronUp className="w-3 h-3" />
            </>
          ) : (
            <>
              <span>Show all (+{hiddenCount})</span>
              <ChevronDown className="w-3 h-3" />
            </>
          )}
        </button>
      )}
    </div>
  );
}
