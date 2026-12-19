"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { ArrowUp } from "lucide-react";
import { smoothScrollToTop, triggerHaptic } from "@/lib/notes-pwa";
import { cn } from "@/lib/utils";

export function ScrollToTop() {
  const pathname = usePathname();
  const isNotes = pathname?.startsWith("/notes");
  const [isVisible, setIsVisible] = useState(false);

  const scrollToTop = () => {
    triggerHaptic(6);
    smoothScrollToTop(480);
  };

  useEffect(() => {
    const toggleVisibility = () => {
      setIsVisible(window.scrollY > 300);
    };

    window.addEventListener("scroll", toggleVisibility, { passive: true });
    return () => window.removeEventListener("scroll", toggleVisibility);
  }, []);

  return (
    <button
      type="button"
      onClick={scrollToTop}
      className={cn(
        "fixed right-4 md:right-6 p-3 rounded-full bg-primary text-primary-foreground shadow-lg hover:shadow-xl transition-all duration-300 z-40 print:hidden cursor-pointer",
        isNotes ? "bottom-[84px] md:bottom-6" : "bottom-6",
        isVisible
          ? "opacity-100 translate-y-0"
          : "opacity-0 translate-y-10 pointer-events-none",
      )}
      aria-label="Scroll to top"
    >
      <ArrowUp className="w-5 h-5" />
    </button>
  );
}
