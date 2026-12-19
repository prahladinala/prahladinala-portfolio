"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, RefreshCw } from "lucide-react";
import { useNotesPwa } from "@/components/notes/notes-pwa-provider";
import { triggerHaptic } from "@/lib/notes-pwa";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

const PULL_THRESHOLD = 58;
const MAX_PULL_PX = 88;

/**
 * Mobile-only pull-to-refresh handler & floating status indicator for /notes/**.
 */
export function NotesPullToRefresh() {
  const router = useRouter();
  const { isOnline, refreshOfflineList } = useNotesPwa();
  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const armingRef = useRef(false);
  const startYRef = useRef(0);
  const startXRef = useRef(0);
  const thresholdHapticRef = useRef(false);
  const pullDistanceRef = useRef(0);
  const refreshingRef = useRef(false);

  useEffect(() => {
    refreshingRef.current = isRefreshing;
  }, [isRefreshing]);

  useEffect(() => {
    const canStartPull = (target: EventTarget | null) => {
      if (window.innerWidth >= 768) return false;
      if (refreshingRef.current) return false;
      if (window.scrollY > 2) return false;
      if (target instanceof Element) {
        if (
          target.closest(
            '[role="dialog"], [data-slot="sheet-content"], [data-slot="dialog-content"], .overflow-x-auto, .overflow-y-auto, pre, input, textarea',
          )
        ) {
          return false;
        }
      }
      return true;
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      if (!canStartPull(e.target)) {
        armingRef.current = false;
        return;
      }
      armingRef.current = true;
      thresholdHapticRef.current = false;
      startYRef.current = e.touches[0].clientY;
      startXRef.current = e.touches[0].clientX;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!armingRef.current || refreshingRef.current) return;
      if (window.scrollY > 2) {
        armingRef.current = false;
        pullDistanceRef.current = 0;
        setPullDistance(0);
        return;
      }

      const dy = e.touches[0].clientY - startYRef.current;
      const dx = Math.abs(e.touches[0].clientX - startXRef.current);

      if (dy <= 0 || dx > dy) {
        pullDistanceRef.current = 0;
        setPullDistance(0);
        return;
      }

      const damped = Math.min(MAX_PULL_PX, Math.round(dy * 0.45));
      pullDistanceRef.current = damped;
      setPullDistance(damped);

      if (damped >= PULL_THRESHOLD && !thresholdHapticRef.current) {
        thresholdHapticRef.current = true;
        triggerHaptic(8);
      }
    };

    const triggerRefresh = async () => {
      setIsRefreshing(true);
      refreshingRef.current = true;
      setPullDistance(PULL_THRESHOLD);
      triggerHaptic(10);

      try {
        if (!isOnline) {
          await refreshOfflineList();
          window.dispatchEvent(new Event("prahlad-notes-updated"));
          toast.info("Offline mode — refreshed local library");
        } else {
          if ("serviceWorker" in navigator) {
            const reg = await navigator.serviceWorker.getRegistration("/notes");
            await reg?.update().catch(() => {});
          }
          await fetch(window.location.pathname, { cache: "no-store" }).catch(
            () => null,
          );
          await refreshOfflineList();
          window.dispatchEvent(new Event("prahlad-notes-updated"));
          router.refresh();
          toast.success("Notes refreshed");
        }
      } finally {
        window.setTimeout(() => {
          setIsRefreshing(false);
          refreshingRef.current = false;
          pullDistanceRef.current = 0;
          setPullDistance(0);
        }, 550);
      }
    };

    const onTouchEnd = () => {
      if (!armingRef.current) return;
      armingRef.current = false;

      if (pullDistanceRef.current >= PULL_THRESHOLD && !refreshingRef.current) {
        void triggerRefresh();
      } else {
        pullDistanceRef.current = 0;
        setPullDistance(0);
      }
    };

    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [isOnline, refreshOfflineList, router]);

  if (!isRefreshing && pullDistance < 12) {
    return null;
  }

  const ready = pullDistance >= PULL_THRESHOLD;
  const progress = Math.min(1, pullDistance / PULL_THRESHOLD);

  return (
    <div
      role="status"
      aria-live="polite"
      className="md:hidden fixed top-[calc(env(safe-area-inset-top)+10px)] inset-x-0 z-[60] flex justify-center pointer-events-none print:hidden"
      style={{
        transform: `translateY(${Math.round(progress * 10)}px) scale(${0.92 + progress * 0.08})`,
        opacity: Math.min(1, progress * 1.25),
      }}
    >
      <div
        className={cn(
          "inline-flex items-center gap-2 px-4 py-2 rounded-full border shadow-xl text-xs font-semibold transition-colors",
          isRefreshing || ready
            ? "bg-primary text-primary-foreground border-primary"
            : "bg-card text-foreground border-border",
        )}
      >
        {isRefreshing ? (
          <>
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            <span>Refreshing...</span>
          </>
        ) : ready ? (
          <>
            <RefreshCw
              className="w-3.5 h-3.5 transition-transform duration-150"
              style={{ transform: `rotate(${Math.round(progress * 180)}deg)` }}
            />
            <span>Release to refresh</span>
          </>
        ) : (
          <>
            <ArrowDown
              className="w-3.5 h-3.5 transition-transform duration-75"
              style={{ transform: `rotate(${Math.round(progress * 180)}deg)` }}
            />
            <span>Pull to refresh</span>
          </>
        )}
      </div>
    </div>
  );
}
