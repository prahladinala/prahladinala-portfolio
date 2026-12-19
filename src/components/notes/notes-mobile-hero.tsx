"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Flame, WifiOff } from "lucide-react";
import { useNotesPwa } from "@/components/notes/notes-pwa-provider";
import { STORAGE_KEYS } from "@/config/constants";
import { triggerHaptic } from "@/lib/notes-pwa";

interface NotesMobileStatsProps {
  totalNotes: number;
  notePaths: string[];
}

/**
 * Compact mobile-only quick-glance reading dashboard rendered below the mobile
 * Notes header so PWA/mobile users see streak, completion, and offline counts.
 */
export function NotesMobileStats({
  totalNotes,
  notePaths,
}: NotesMobileStatsProps) {
  const { offlinePaths, refreshOfflineList } = useNotesPwa();
  const [streak, setStreak] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);

  const offlineNotesCount = notePaths.filter((p) => offlinePaths.has(p)).length;

  useEffect(() => {
    const sync = () => {
      try {
        const streakData = JSON.parse(
          localStorage.getItem(STORAGE_KEYS.readingStreaks) || "{}",
        );
        setStreak(Number(streakData.currentStreak) || 0);
        const completed = JSON.parse(
          localStorage.getItem(STORAGE_KEYS.completedNotes) || "[]",
        );
        setCompletedCount(Array.isArray(completed) ? completed.length : 0);
      } catch {
        // Ignore storage read failures
      }
      void refreshOfflineList();
    };

    const rafId = window.requestAnimationFrame(sync);
    window.addEventListener("prahlad-notes-updated", sync);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("prahlad-notes-updated", sync);
    };
  }, [refreshOfflineList]);

  return (
    <div className="md:hidden grid grid-cols-3 gap-2">
      <Link
        href="/notes/stats"
        onClick={() => triggerHaptic(6)}
        className="flex items-center gap-2 p-2.5 rounded-2xl border border-border bg-card/90 active:scale-[0.98] transition-transform shadow-2xs"
      >
        <div className="w-7 h-7 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
          <Flame className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <div className="text-xs font-bold tabular-nums leading-tight">
            {streak}d
          </div>
          <div className="text-[10px] text-muted-foreground truncate">
            Streak
          </div>
        </div>
      </Link>

      <Link
        href="/notes/stats"
        onClick={() => triggerHaptic(6)}
        className="flex items-center gap-2 p-2.5 rounded-2xl border border-border bg-card/90 active:scale-[0.98] transition-transform shadow-2xs"
      >
        <div className="w-7 h-7 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0">
          <CheckCircle2 className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <div className="text-xs font-bold tabular-nums leading-tight">
            {completedCount}/{totalNotes}
          </div>
          <div className="text-[10px] text-muted-foreground truncate">Done</div>
        </div>
      </Link>

      <Link
        href="/notes/offline"
        onClick={() => triggerHaptic(6)}
        className="flex items-center gap-2 p-2.5 rounded-2xl border border-border bg-card/90 active:scale-[0.98] transition-transform shadow-2xs"
      >
        <div className="w-7 h-7 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
          <WifiOff className="w-3.5 h-3.5" />
        </div>
        <div className="min-w-0">
          <div className="text-xs font-bold tabular-nums leading-tight">
            {offlineNotesCount}
          </div>
          <div className="text-[10px] text-muted-foreground truncate">
            Offline
          </div>
        </div>
      </Link>
    </div>
  );
}
