"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { MessageSquare, Terminal } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Experience, Project, Socials } from "@/lib/keystatic-data";

const CommandPalette = dynamic(
  () =>
    import("@/components/command-palette").then((mod) => mod.CommandPalette),
  { ssr: false },
);
const TerminalWidget = dynamic(
  () =>
    import("@/components/terminal-widget").then((mod) => mod.TerminalWidget),
  { ssr: false },
);
const AIAssistant = dynamic(
  () => import("@/components/ai-assistant").then((mod) => mod.AIAssistant),
  { ssr: false },
);
const TextSelectionMenu = dynamic(
  () =>
    import("@/components/text-selection-menu").then(
      (mod) => mod.TextSelectionMenu,
    ),
  { ssr: false },
);
const CustomContextMenu = dynamic(
  () =>
    import("@/components/custom-context-menu").then(
      (mod) => mod.CustomContextMenu,
    ),
  { ssr: false },
);
const Toaster = dynamic(
  () => import("@/components/ui/toast").then((mod) => mod.Toaster),
  { ssr: false },
);

interface DeferredWidgetsProps {
  socials: Socials | null;
  experiences: Experience[];
  projects: Project[];
  enableAiAssistant: boolean;
}

export function DeferredWidgets({
  socials,
  experiences,
  projects,
  enableAiAssistant,
}: DeferredWidgetsProps) {
  const pathname = usePathname();
  const isNotes = pathname?.startsWith("/notes");
  const [ready, setReady] = useState(false);
  const [openTarget, setOpenTarget] = useState<
    "ai" | "terminal" | "command" | null
  >(null);

  useEffect(() => {
    const activate = () => setReady(true);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpenTarget("command");
      }
      setReady(true);
    };

    window.addEventListener("pointerdown", activate, {
      once: true,
      passive: true,
    });
    window.addEventListener("keydown", onKeyDown, {
      once: true,
    });
    window.addEventListener("touchstart", activate, {
      once: true,
      passive: true,
    });
    window.addEventListener("wheel", activate, {
      once: true,
      passive: true,
    });

    return () => {
      window.removeEventListener("pointerdown", activate);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("touchstart", activate);
      window.removeEventListener("wheel", activate);
    };
  }, []);

  if (!ready) {
    return (
      <div className="print:hidden">
        {!isNotes && (
          <button
            type="button"
            onClick={() => {
              setOpenTarget("terminal");
              setReady(true);
            }}
            className="fixed bottom-6 left-6 z-40 w-12 h-12 bg-card border border-border rounded-full flex items-center justify-center shadow-lg hover:border-primary/50 hover:text-primary transition-all group"
            title="Open Terminal"
            aria-label="Open Terminal"
          >
            <Terminal className="w-5 h-5 transition-transform group-hover:scale-110" />
          </button>
        )}

        {enableAiAssistant && (
          <div
            className={cn(
              "hidden md:block fixed z-40 w-14 h-14",
              isNotes
                ? "bottom-20 md:bottom-6 left-4 md:left-6"
                : "bottom-6 right-6",
            )}
          >
            <button
              type="button"
              onClick={() => {
                setOpenTarget("ai");
                setReady(true);
              }}
              className="w-14 h-14 bg-primary text-primary-foreground rounded-full flex items-center justify-center shadow-xl hover:scale-110 transition-transform relative"
              title="Ask me about Prahlad"
              aria-label="Ask me about Prahlad"
            >
              <MessageSquare className="w-6 h-6" />
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="print:hidden">
      <TextSelectionMenu />
      <CustomContextMenu />
      <CommandPalette
        socials={socials}
        defaultOpen={openTarget === "command"}
      />
      <TerminalWidget defaultOpen={openTarget === "terminal"} />
      {enableAiAssistant && (
        <div className="hidden md:block">
          <AIAssistant
            experiences={experiences}
            projects={projects}
            defaultOpen={openTarget === "ai"}
          />
        </div>
      )}
      <Toaster />
    </div>
  );
}
