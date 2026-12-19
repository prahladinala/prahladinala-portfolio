"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { WifiOff, RefreshCw } from "lucide-react";
import { toast } from "@/components/ui/toast";
import { STORAGE_KEYS } from "@/config/constants";
import {
  OFFLINE_UPDATED_EVENT,
  getInAppBrowserInfo,
  getOfflineSavedPaths,
  removeNoteOffline,
  saveNoteOffline,
  triggerHaptic,
} from "@/lib/notes-pwa";
import { NotesInstallPopup } from "@/components/notes/notes-install-popup";
import { NotesPullToRefresh } from "@/components/notes/notes-pull-to-refresh";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

interface RelatedApplication {
  platform: string;
  url?: string;
  id?: string;
  version?: string;
}

type NavigatorWithPwa = Navigator & {
  standalone?: boolean;
  getInstalledRelatedApps?: () => Promise<RelatedApplication[]>;
};

export type InstallPlatform = "chromium" | "ios" | "in-app" | "other";

interface NotesPwaContextValue {
  isOnline: boolean;
  canInstall: boolean;
  isInstalled: boolean;
  installChecked: boolean;
  isInstalling: boolean;
  installError: string | null;
  installPlatform: InstallPlatform;
  offlinePaths: Set<string>;
  clearInstallError: () => void;
  promptInstall: () => Promise<void>;
  saveOffline: (path: string) => Promise<boolean>;
  removeOffline: (path: string) => Promise<void>;
  refreshOfflineList: () => Promise<void>;
}

const NotesPwaContext = createContext<NotesPwaContextValue>({
  isOnline: true,
  canInstall: false,
  isInstalled: false,
  installChecked: false,
  isInstalling: false,
  installError: null,
  installPlatform: "other",
  offlinePaths: new Set(),
  clearInstallError: () => {},
  promptInstall: async () => {},
  saveOffline: async () => false,
  removeOffline: async () => {},
  refreshOfflineList: async () => {},
});

export function useNotesPwa() {
  return useContext(NotesPwaContext);
}

function detectInstallPlatform(): InstallPlatform {
  if (typeof navigator === "undefined") return "other";
  const ua = navigator.userAgent || "";
  if (getInAppBrowserInfo(ua).isInApp) {
    return "in-app";
  }
  const isIos = /iPad|iPhone|iPod/i.test(ua) && !/CriOS|FxiOS|EdgiOS/i.test(ua);
  if (isIos) return "ios";
  if (/Chrome|Chromium|Edg|SamsungBrowser|OPR/i.test(ua)) {
    return "chromium";
  }
  return "other";
}

function isStandaloneMode(): boolean {
  if (typeof window === "undefined") return false;
  const nav = navigator as NavigatorWithPwa;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    Boolean(nav.standalone)
  );
}

export function NotesPwaProvider({ children }: { children: React.ReactNode }) {
  const [isOnline, setIsOnline] = useState(true);
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [installChecked, setInstallChecked] = useState(false);
  const [isInstalling, setIsInstalling] = useState(false);
  const [installError, setInstallError] = useState<string | null>(null);
  const [installPlatform, setInstallPlatform] =
    useState<InstallPlatform>("other");
  const [offlinePaths, setOfflinePaths] = useState<Set<string>>(new Set());
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(
    null,
  );
  const justInstalledUntilRef = useRef<number>(0);

  const refreshOfflineList = useCallback(async () => {
    const paths = await getOfflineSavedPaths();
    setOfflinePaths(new Set(paths));
  }, []);

  const syncInstallStatus = useCallback(async () => {
    if (isStandaloneMode()) {
      try {
        localStorage.setItem(STORAGE_KEYS.notesPwaInstalled, "1");
      } catch {
        // Ignore storage errors
      }
      setIsInstalled(true);
      setInstallChecked(true);
      setInstallError(null);
      return;
    }

    // Avoid overriding state right after appinstalled before browser registers WebAPK.
    if (Date.now() < justInstalledUntilRef.current) {
      setInstallChecked(true);
      return;
    }

    const nav = navigator as NavigatorWithPwa;
    if (typeof nav.getInstalledRelatedApps === "function") {
      try {
        const apps = await nav.getInstalledRelatedApps();
        if (Array.isArray(apps) && apps.length > 0) {
          localStorage.setItem(STORAGE_KEYS.notesPwaInstalled, "1");
          setIsInstalled(true);
          setInstallChecked(true);
          setInstallError(null);
          return;
        }
        // Only clear fallback flag when Chrome explicitly reports 0 installed apps
        // and we aren't running on a local dev/test origin without WebAPK mapping.
        const isProdOrigin =
          window.location.hostname === "www.prahladinala.in" ||
          window.location.hostname === "prahladinala.in";
        if (isProdOrigin) {
          localStorage.removeItem(STORAGE_KEYS.notesPwaInstalled);
          setIsInstalled(false);
          setInstallChecked(true);
          return;
        }
      } catch {
        // Fall through to localStorage fallback
      }
    }

    try {
      setIsInstalled(
        localStorage.getItem(STORAGE_KEYS.notesPwaInstalled) === "1",
      );
    } catch {
      setIsInstalled(false);
    } finally {
      setInstallChecked(true);
    }
  }, []);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      setIsOnline(navigator.onLine);
      setInstallPlatform(detectInstallPlatform());
      void syncInstallStatus();
      void refreshOfflineList();
    });

    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);

    // Chromium fires beforeinstallprompt ONLY when the PWA is not currently installed.
    // Receiving it after an uninstall automatically re-enables the install prompt.
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      justInstalledUntilRef.current = 0;
      try {
        localStorage.removeItem(STORAGE_KEYS.notesPwaInstalled);
      } catch {
        // Ignore storage errors
      }
      setIsInstalled(false);
      setInstallError(null);
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };

    const onAppInstalled = () => {
      justInstalledUntilRef.current = Date.now() + 8000;
      try {
        localStorage.setItem(STORAGE_KEYS.notesPwaInstalled, "1");
      } catch {
        // Ignore storage errors
      }
      setInstallPrompt(null);
      setIsInstalling(false);
      setInstallError(null);
      setIsInstalled(true);
      toast.success(
        "Digital Notes installed! Notes links now open in the app.",
      );
    };

    const onVisibilityOrFocus = () => {
      if (document.visibilityState === "visible") {
        void syncInstallStatus();
      }
    };

    const displayModeMq = window.matchMedia("(display-mode: standalone)");
    const onDisplayModeChange = () => {
      void syncInstallStatus();
    };

    const onOfflineUpdated = () => {
      void refreshOfflineList();
    };

    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onAppInstalled);
    window.addEventListener("focus", onVisibilityOrFocus);
    document.addEventListener("visibilitychange", onVisibilityOrFocus);
    displayModeMq.addEventListener("change", onDisplayModeChange);
    window.addEventListener(OFFLINE_UPDATED_EVENT, onOfflineUpdated);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw-notes.js", { scope: "/notes", updateViaCache: "none" })
        .then((registration) => {
          void registration.update();
          if (registration.waiting) {
            setWaitingWorker(registration.waiting);
          }
          registration.addEventListener("updatefound", () => {
            const newWorker = registration.installing;
            if (!newWorker) return;
            newWorker.addEventListener("statechange", () => {
              if (
                newWorker.state === "installed" &&
                navigator.serviceWorker.controller
              ) {
                setWaitingWorker(newWorker);
              }
            });
          });
        })
        .catch(() => {
          // Graceful no-op in unsupported/private modes
        });
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onAppInstalled);
      window.removeEventListener("focus", onVisibilityOrFocus);
      document.removeEventListener("visibilitychange", onVisibilityOrFocus);
      displayModeMq.removeEventListener("change", onDisplayModeChange);
      window.removeEventListener(OFFLINE_UPDATED_EVENT, onOfflineUpdated);
    };
  }, [refreshOfflineList, syncInstallStatus]);

  const clearInstallError = useCallback(() => {
    setInstallError(null);
  }, []);

  const promptInstall = useCallback(async () => {
    triggerHaptic(10);
    setInstallError(null);

    if (installPrompt) {
      setIsInstalling(true);
      try {
        await installPrompt.prompt();
        const result = await installPrompt.userChoice;
        setInstallPrompt(null);
        if (result.outcome === "accepted") {
          justInstalledUntilRef.current = Date.now() + 8000;
          try {
            localStorage.setItem(STORAGE_KEYS.notesPwaInstalled, "1");
          } catch {
            // Ignore storage errors
          }
          setIsInstalled(true);
        } else {
          toast.info("Install cancelled — tap Install App anytime to retry.");
        }
      } catch (err) {
        console.error("PWA install prompt failed:", err);
        setInstallPrompt(null);
        const msg =
          "Could not trigger the automatic install dialog. Please try your browser menu → 'Install app' or 'Add to Home screen'.";
        setInstallError(msg);
        toast.error("Install failed — see instructions in the popup.");
      } finally {
        setIsInstalling(false);
      }
      return;
    }

    // Fallback error handling when native install prompt is not available
    const platform = detectInstallPlatform();
    setInstallPlatform(platform);
    if (platform === "in-app") {
      setInstallError(
        "In-app browsers (LinkedIn / WhatsApp) block direct installs. Tap the menu (⋮ / Share) → 'Open in Chrome / Safari', then tap Install.",
      );
      return;
    }
    if (platform === "ios") {
      setInstallError(
        "On iPhone/iPad: tap Safari's Share icon (⎋) and select 'Add to Home Screen' to install Digital Notes.",
      );
      return;
    }
    setInstallError(
      "Automatic install isn't ready yet in this browser. Open your browser menu (⋮) and choose 'Install Digital Notes' or 'Add to Home screen'.",
    );
  }, [installPrompt]);

  const saveOffline = useCallback(
    async (path: string) => {
      const ok = await saveNoteOffline(path);
      if (ok) {
        await refreshOfflineList();
      }
      return ok;
    },
    [refreshOfflineList],
  );

  const removeOffline = useCallback(
    async (path: string) => {
      await removeNoteOffline(path);
      await refreshOfflineList();
    },
    [refreshOfflineList],
  );

  const applyUpdate = () => {
    if (!waitingWorker) return;
    waitingWorker.postMessage({ type: "SKIP_WAITING" });
    window.location.reload();
  };

  return (
    <NotesPwaContext.Provider
      value={{
        isOnline,
        canInstall: Boolean(installPrompt) && !isInstalled,
        isInstalled,
        installChecked,
        isInstalling,
        installError,
        installPlatform,
        offlinePaths,
        clearInstallError,
        promptInstall,
        saveOffline,
        removeOffline,
        refreshOfflineList,
      }}
    >
      {/* Subtle Offline Status Banner */}
      {!isOnline && (
        <div
          role="status"
          className="mb-4 px-3.5 py-2 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs font-medium flex items-center gap-2 print:hidden"
        >
          <WifiOff className="w-3.5 h-3.5 shrink-0" />
          <span>
            You&apos;re offline — cached and saved notes remain available.
          </span>
        </div>
      )}

      {/* Subtle App Update Banner */}
      {waitingWorker && isOnline && (
        <div className="mb-4 px-3.5 py-2 rounded-xl border border-primary/30 bg-primary/10 text-foreground text-xs font-medium flex items-center justify-between gap-3 print:hidden">
          <span>New notes update is ready.</span>
          <button
            type="button"
            onClick={applyUpdate}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-primary text-primary-foreground text-xs font-semibold cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" />
            Refresh
          </button>
        </div>
      )}

      <NotesPullToRefresh />
      {children}
      <NotesInstallPopup />
    </NotesPwaContext.Provider>
  );
}
