"use client";

import { ReactNode, useEffect, useState } from "react";

// Keep initial SSR paint visible (opacity: 1) so LCP is never blocked by hydration;
// only animate on subsequent client-side route transitions.
let isInitialLoad = true;

export default function Template({ children }: { children: ReactNode }) {
  const [shouldAnimate] = useState(() => !isInitialLoad);

  useEffect(() => {
    isInitialLoad = false;
  }, []);

  return (
    <div
      className={
        shouldAnimate
          ? "flex flex-col flex-1 animate-in fade-in slide-in-from-bottom-2 duration-200"
          : "flex flex-col flex-1"
      }
    >
      {children}
    </div>
  );
}
