export const OFFLINE_CACHE_NAME = "prahlad-notes-offline-v1";
export const OFFLINE_UPDATED_EVENT = "prahlad-notes-offline-updated";

/** Detect social in-app browsers (e.g. LinkedIn, Instagram, Facebook) that trap links inside a WebView. */
export function getInAppBrowserInfo(userAgent?: string): {
  isInApp: boolean;
  appName: string | null;
  isAndroid: boolean;
  isIos: boolean;
} {
  const ua =
    userAgent ??
    (typeof navigator !== "undefined" ? navigator.userAgent || "" : "");
  const isAndroid = /Android/i.test(ua);
  const isIos = /iPad|iPhone|iPod/i.test(ua);

  let appName: string | null = null;
  if (/LinkedInApp|com\.linkedin\.android/i.test(ua)) appName = "LinkedIn";
  else if (/WhatsApp/i.test(ua)) appName = "WhatsApp";
  else if (/FBAN|FBAV/i.test(ua)) appName = "Facebook";
  else if (/Instagram/i.test(ua)) appName = "Instagram";
  else if (/Twitter/i.test(ua)) appName = "X";
  else if (/Line\//i.test(ua)) appName = "LINE";

  return {
    isInApp: appName !== null,
    appName,
    isAndroid,
    isIos,
  };
}

/**
 * Builds an Android Intent URI targeting Chrome so tapping it inside an in-app
 * WebView breaks out to Chrome / the installed Digital Notes WebAPK.
 */
export function buildAndroidChromeIntentUrl(pageUrl: string): string {
  const withoutScheme = pageUrl.replace(/^https?:\/\//i, "");
  return `intent://${withoutScheme}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(pageUrl)};end;`;
}

/** Trigger subtle native-like haptic tap where supported (Android/Chromium). */
export function triggerHaptic(durationMs = 8) {
  if (
    typeof navigator !== "undefined" &&
    typeof navigator.vibrate === "function"
  ) {
    try {
      navigator.vibrate(durationMs);
    } catch {
      // Ignore permission or unsupported browser errors
    }
  }
}

/** Smoothly scroll the page to top with a subtle cubic ease-out animation. */
export function smoothScrollToTop(durationMs = 460): void {
  if (typeof window === "undefined") return;
  const startY = window.scrollY;
  if (startY <= 0) return;

  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    window.scrollTo(0, 0);
    return;
  }

  let startTime: number | null = null;
  const step = (timestamp: number) => {
    if (startTime === null) startTime = timestamp;
    const elapsed = timestamp - startTime;
    const progress = Math.min(1, elapsed / durationMs);
    const eased = 1 - Math.pow(1 - progress, 3);
    window.scrollTo(0, Math.round(startY * (1 - eased)));
    if (progress < 1) {
      window.requestAnimationFrame(step);
    }
  };
  window.requestAnimationFrame(step);
}

/** Save a /notes path into CacheStorage for guaranteed offline reading. */
export async function saveNoteOffline(notePath: string): Promise<boolean> {
  if (typeof window === "undefined" || !("caches" in window)) return false;
  try {
    const cleanPath = notePath.split("?")[0].split("#")[0];
    const res = await fetch(cleanPath, { cache: "no-cache" });
    if (!res.ok) return false;
    const cache = await caches.open(OFFLINE_CACHE_NAME);
    await cache.put(cleanPath, res);
    window.dispatchEvent(new Event(OFFLINE_UPDATED_EVENT));
    return true;
  } catch {
    return false;
  }
}

/** Remove a saved /notes path from offline CacheStorage. */
export async function removeNoteOffline(notePath: string): Promise<void> {
  if (typeof window === "undefined" || !("caches" in window)) return;
  try {
    const cleanPath = notePath.split("?")[0].split("#")[0];
    const cache = await caches.open(OFFLINE_CACHE_NAME);
    await cache.delete(cleanPath);
    window.dispatchEvent(new Event(OFFLINE_UPDATED_EVENT));
  } catch {
    // Ignore cleanup failures
  }
}

/** Return normalized pathnames currently cached for offline reading. */
export async function getOfflineSavedPaths(): Promise<string[]> {
  if (typeof window === "undefined" || !("caches" in window)) return [];
  try {
    const cache = await caches.open(OFFLINE_CACHE_NAME);
    const keys = await cache.keys();
    const paths = new Set<string>();
    for (const req of keys) {
      const url = new URL(req.url);
      const clean = url.pathname.replace(/\/+$/, "");
      if (clean.startsWith("/notes/") && !url.searchParams.has("_rsc")) {
        paths.add(clean);
      }
    }
    return Array.from(paths);
  } catch {
    return [];
  }
}
