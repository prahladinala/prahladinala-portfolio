"use client";

import { useEffect, useRef, useState } from "react";

let overlayCounter = 0;
let currentOverlayId: string | null = null;

function getHistoryOverlayId(): string | undefined {
  if (typeof window === "undefined") return undefined;
  const state = window.history.state as { __overlayId?: string } | null;
  return state?.__overlayId;
}

/**
 * Pops any active overlay history entry before running `callback` so that
 * closing a bottom sheet to navigate never races `history.back()` against `router.push()`.
 */
export function popOverlayAndNavigate(callback: () => void) {
  if (typeof window === "undefined") {
    callback();
    return;
  }

  const activeId = currentOverlayId;
  if (!activeId || getHistoryOverlayId() !== activeId) {
    callback();
    return;
  }

  currentOverlayId = null;
  let settled = false;
  const finish = () => {
    if (settled) return;
    settled = true;
    window.clearTimeout(timer);
    callback();
  };

  const timer = window.setTimeout(finish, 120);
  window.addEventListener("popstate", finish, { once: true });
  window.history.back();
}

/**
 * Tracks the active `window.visualViewport` bounds so mobile sheets/search panels
 * stay sized cleanly above the soft keyboard instead of hiding results beneath it.
 */
export function useVisualViewportBounds(active: boolean) {
  const [bounds, setBounds] = useState<{
    top: number;
    height: number;
    keyboardOffset: number;
  } | null>(null);

  useEffect(() => {
    if (!active || typeof window === "undefined") return;

    const vv = window.visualViewport;
    if (!vv) return;

    const update = () => {
      const keyboardOffset = Math.max(
        0,
        Math.round(window.innerHeight - (vv.offsetTop + vv.height)),
      );
      setBounds({
        top: Math.max(0, Math.round(vv.offsetTop)),
        height: Math.round(vv.height),
        keyboardOffset,
      });
    };

    const rafId = window.requestAnimationFrame(update);
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    window.addEventListener("resize", update);

    return () => {
      window.cancelAnimationFrame(rafId);
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [active]);

  return active ? bounds : null;
}

/**
 * Pushes a lightweight history entry while an overlay (bottom sheet / modal)
 * is open so pressing the browser or device Back button closes the overlay
 * instead of navigating away from the current page.
 */
export function useBackButtonClose(open: boolean, onClose: () => void) {
  const onCloseRef = useRef(onClose);
  const pushedIdRef = useRef<string | null>(null);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if (open) {
      if (!pushedIdRef.current) {
        const id = `overlay-${++overlayCounter}`;
        pushedIdRef.current = id;
        currentOverlayId = id;
        const baseState =
          window.history.state && typeof window.history.state === "object"
            ? window.history.state
            : {};
        window.history.pushState(
          { ...baseState, __overlayId: id },
          "",
          window.location.href,
        );
      }

      const handlePopState = () => {
        const myId = pushedIdRef.current;
        if (!myId) return;
        if (getHistoryOverlayId() !== myId) {
          pushedIdRef.current = null;
          if (currentOverlayId === myId) {
            currentOverlayId = null;
          }
          onCloseRef.current();
        }
      };

      window.addEventListener("popstate", handlePopState);
      return () => {
        window.removeEventListener("popstate", handlePopState);
      };
    }

    const myId = pushedIdRef.current;
    if (myId) {
      pushedIdRef.current = null;
      if (currentOverlayId === myId) {
        currentOverlayId = null;
        if (getHistoryOverlayId() === myId) {
          window.history.back();
        }
      }
    }
  }, [open]);

  useEffect(() => {
    return () => {
      const myId = pushedIdRef.current;
      if (myId) {
        pushedIdRef.current = null;
        if (currentOverlayId === myId) {
          currentOverlayId = null;
          if (getHistoryOverlayId() === myId) {
            window.history.back();
          }
        }
      }
    };
  }, []);
}
