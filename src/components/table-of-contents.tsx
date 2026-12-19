"use client";

import { useEffect, useState } from "react";
import { ChevronDown, ListTree } from "lucide-react";
import { cn } from "@/lib/utils";

type TOCItem = {
  id: string;
  text: string;
  level: number;
};

/** Desktop sticky outline rail ("On this page") for xl+ viewports. */
export function TableOfContents() {
  const [items, setItems] = useState<TOCItem[]>([]);
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    const elements = Array.from(
      document.querySelectorAll("#note-content h2, #note-content h3"),
    ).filter((el) => Boolean(el.id));

    const tocItems = elements.map((el) => ({
      id: el.id,
      text: el.textContent || "",
      level: Number(el.tagName.charAt(1)),
    }));

    const rafId = window.requestAnimationFrame(() => {
      setItems(tocItems);
      if (tocItems.length > 0) {
        setActiveId((prev) => prev || tocItems[0].id);
      }
    });

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: "-10% 0px -75% 0px" },
    );

    elements.forEach((el) => observer.observe(el));

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);

  if (items.length === 0) return null;

  return (
    <aside
      aria-label="Table of contents"
      className="hidden xl:block w-64 shrink-0 print:hidden"
    >
      <div className="sticky top-24">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 pl-3">
          <ListTree className="w-3.5 h-3.5 text-primary" />
          <span>On this page</span>
        </div>
        <ul className="space-y-1 text-sm border-l border-border/60">
          {items.map((item) => {
            const isActive = activeId === item.id;
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className={cn(
                    "block py-1.5 pr-2 -ml-px border-l-2 transition-colors line-clamp-2",
                    item.level === 3 ? "pl-6 text-xs" : "pl-3",
                    isActive
                      ? "border-primary text-primary font-medium"
                      : "border-transparent text-muted-foreground hover:text-foreground hover:border-border",
                  )}
                >
                  {item.text}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
}

/** Compact collapsible section outline shown above article body on <xl screens. */
export function MobileNoteOutline() {
  const [items, setItems] = useState<TOCItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const elements = Array.from(
      document.querySelectorAll("#note-content h2, #note-content h3"),
    ).filter((el) => Boolean(el.id));

    const tocItems = elements.map((el) => ({
      id: el.id,
      text: el.textContent || "",
      level: Number(el.tagName.charAt(1)),
    }));

    const rafId = window.requestAnimationFrame(() => setItems(tocItems));
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  if (items.length < 2) return null;

  const h2Count = items.filter((i) => i.level === 2).length;

  return (
    <div className="xl:hidden mb-5 md:mb-8 rounded-2xl md:rounded-xl border border-border bg-muted/25 overflow-hidden print:hidden">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left text-sm font-semibold text-foreground hover:bg-muted/40 transition-colors cursor-pointer"
      >
        <span className="flex items-center gap-2">
          <ListTree className="w-4 h-4 text-primary" />
          <span>In this note</span>
          <span className="text-xs font-normal text-muted-foreground">
            ({h2Count || items.length} sections)
          </span>
        </span>
        <ChevronDown
          className={cn(
            "w-4 h-4 text-muted-foreground transition-transform duration-200",
            isOpen && "rotate-180",
          )}
        />
      </button>

      {isOpen && (
        <ul className="px-4 pb-3.5 pt-1 border-t border-border/60 space-y-1.5 text-sm">
          {items.map((item) => (
            <li key={item.id} className={item.level === 3 ? "pl-4" : ""}>
              <a
                href={`#${item.id}`}
                onClick={() => setIsOpen(false)}
                className="block py-1 text-muted-foreground hover:text-primary transition-colors line-clamp-1"
              >
                {item.text}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
