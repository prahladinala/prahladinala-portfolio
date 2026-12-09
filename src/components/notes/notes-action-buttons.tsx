import Link from "next/link";
import { Bookmark, Hash, Trophy } from "lucide-react";

export function NotesActionButtons() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Link
        href="/notes/stats"
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border bg-card hover:bg-muted text-foreground text-xs font-medium transition-colors hover:border-primary/40"
      >
        <Trophy className="w-3.5 h-3.5 text-amber-500" />
        <span>Stats</span>
      </Link>
      <Link
        href="/notes/bookmarks"
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border bg-card hover:bg-muted text-foreground text-xs font-medium transition-colors hover:border-primary/40"
      >
        <Bookmark className="w-3.5 h-3.5 text-primary" />
        <span>Bookmarks</span>
      </Link>
      <Link
        href="/notes/tags"
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border bg-card hover:bg-muted text-foreground text-xs font-medium transition-colors hover:border-primary/40"
      >
        <Hash className="w-3.5 h-3.5 text-muted-foreground" />
        <span>Tags</span>
      </Link>
    </div>
  );
}
