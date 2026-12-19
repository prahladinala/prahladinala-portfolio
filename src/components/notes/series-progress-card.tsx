"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, CloudDownload, Loader2, Play } from "lucide-react";
import { useNotesPwa } from "@/components/notes/notes-pwa-provider";
import { STORAGE_KEYS } from "@/config/constants";
import { triggerHaptic } from "@/lib/notes-pwa";
import { toast } from "@/components/ui/toast";

interface SeriesNoteItem {
  slug: string;
  title: string;
}

interface SeriesProgressCardProps {
  topicSlug: string;
  notes: SeriesNoteItem[];
}

/**
 * Interactive series progress & one-tap offline download bar for /notes/[topic].
 */
export function SeriesProgressCard({
  topicSlug,
  notes,
}: SeriesProgressCardProps) {
  const { offlinePaths, saveOffline, isOnline } = useNotesPwa();
  const [completedPaths, setCompletedPaths] = useState<string[]>([]);
  const [savingAll, setSavingAll] = useState(false);

  const seriesPaths = notes.map((n) => `/notes/${topicSlug}/${n.slug}`);

  useEffect(() => {
    const sync = () => {
      try {
        const completed = JSON.parse(
          localStorage.getItem(STORAGE_KEYS.completedNotes) || "[]",
        );
        setCompletedPaths(Array.isArray(completed) ? completed : []);
      } catch {
        setCompletedPaths([]);
      }
    };

    const rafId = window.requestAnimationFrame(sync);
    window.addEventListener("prahlad-notes-updated", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("prahlad-notes-updated", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const completedInSeries = seriesPaths.filter((p) =>
    completedPaths.includes(p),
  ).length;
  const offlineInSeries = seriesPaths.filter((p) => offlinePaths.has(p)).length;
  const allOfflineReady =
    seriesPaths.length > 0 && offlineInSeries === seriesPaths.length;
  const percent =
    seriesPaths.length > 0
      ? Math.round((completedInSeries / seriesPaths.length) * 100)
      : 0;

  // Next unread note in series (or first note if all completed)
  const nextNoteIndex = seriesPaths.findIndex(
    (p) => !completedPaths.includes(p),
  );
  const nextHref =
    seriesPaths[nextNoteIndex >= 0 ? nextNoteIndex : 0] ||
    `/notes/${topicSlug}`;

  const handleSaveSeriesOffline = async () => {
    if (!isOnline) {
      toast.info("Connect to the internet to cache this series offline.");
      return;
    }
    triggerHaptic(10);
    setSavingAll(true);
    let saved = 0;
    for (const p of seriesPaths) {
      if (offlinePaths.has(p)) {
        saved++;
        continue;
      }
      const ok = await saveOffline(p);
      if (ok) saved++;
    }
    setSavingAll(false);
    toast.success(`Saved ${saved} of ${seriesPaths.length} notes offline`);
  };

  return (
    <div className="p-3.5 sm:p-4 rounded-2xl border border-border bg-card/90 shadow-2xs space-y-3 mb-5 md:mb-7">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-foreground tabular-nums">
          {completedInSeries} of {seriesPaths.length} completed
        </span>
        <span className="text-muted-foreground font-medium tabular-nums">
          {percent}%
        </span>
      </div>

      <div className="w-full h-2 rounded-full bg-muted overflow-hidden border border-border/40">
        <div
          className="h-full bg-primary rounded-full transition-all duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>

      <div className="flex items-center justify-between gap-2 pt-0.5">
        <Link
          href={nextHref}
          onClick={() => triggerHaptic(6)}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-primary text-primary-foreground text-xs font-semibold shadow-xs hover:bg-primary/90 active:scale-[0.98] transition-all"
        >
          <Play className="w-3 h-3 fill-current" />
          <span>
            {completedInSeries > 0 && completedInSeries < seriesPaths.length
              ? "Continue Series"
              : completedInSeries === seriesPaths.length &&
                  seriesPaths.length > 0
                ? "Review Series"
                : "Start Reading"}
          </span>
        </Link>

        {allOfflineReady ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-xs font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            All Offline
          </span>
        ) : (
          <button
            type="button"
            disabled={savingAll}
            onClick={() => void handleSaveSeriesOffline()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border bg-muted/50 hover:bg-muted text-foreground text-xs font-semibold transition-colors disabled:opacity-60 cursor-pointer"
          >
            {savingAll ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <CloudDownload className="w-3.5 h-3.5 text-primary" />
                <span>Save Series Offline</span>
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
