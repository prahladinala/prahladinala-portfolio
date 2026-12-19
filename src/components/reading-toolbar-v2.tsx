"use client";
import { STORAGE_KEYS } from "@/config/constants";

import { useState, useEffect } from "react";
import Image from "next/image";
import {
  Download,
  Type,
  Volume2,
  VolumeX,
  Minus,
  Plus,
  Loader2,
  AlertCircle,
  Share2,
  Bookmark,
  CheckCircle,
  Eye,
  Play,
  Pause,
  Radio,
  Keyboard,
  CloudDownload,
  CloudOff,
} from "lucide-react";
import { useTheme } from "next-themes";
import { useNotesPwa } from "@/components/notes/notes-pwa-provider";
import {
  isNotePathBookmarked,
  toggleNotePathBookmark,
} from "@/lib/notes-bookmarks";
import { generateNoteA4Pdf } from "@/lib/notes-pdf";
import { triggerHaptic } from "@/lib/notes-pwa";
import { useBackButtonClose } from "@/lib/overlay-history";
import { toast } from "@/components/ui/toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

type ReadingToolbarProps = {
  targetId: string;
  pdfTargetId?: string;
  title?: string;
};

export function ReadingToolbar({
  targetId,
  pdfTargetId: _pdfTargetId = targetId,
  title = "document",
}: ReadingToolbarProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceIndex, setSelectedVoiceIndex] = useState(0);
  const [currentSentence, setCurrentSentence] = useState("");
  const [currentWordCharIndex, setCurrentWordCharIndex] = useState(0);

  const [fontSize, setFontSize] = useState(16); // Base 16px
  const [speechSynthesisAvailable, setSpeechSynthesisAvailable] =
    useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [errorModalOpen, setErrorModalOpen] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [pdfPageImages, setPdfPageImages] = useState<string[]>([]);
  const [pdfPageCount, setPdfPageCount] = useState<number>(1);
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null);
  const [generatedPdf, setGeneratedPdf] = useState<{
    save: (filename: string) => void;
  } | null>(null);
  const [pdfModalOpen, setPdfModalOpen] = useState(false);

  useBackButtonClose(pdfModalOpen, () => setPdfModalOpen(false));
  useBackButtonClose(errorModalOpen, () => setErrorModalOpen(false));

  const { theme, resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const { offlinePaths, saveOffline, removeOffline } = useNotesPwa();
  const [currentPath, setCurrentPath] = useState("");
  const isSavedOffline = currentPath ? offlinePaths.has(currentPath) : false;

  useEffect(() => {
    const loadState = () => {
      try {
        const path = window.location.pathname;
        setCurrentPath(path);
        setIsBookmarked(isNotePathBookmarked(path));

        const completed = JSON.parse(
          localStorage.getItem(STORAGE_KEYS.completedNotes) || "[]",
        );
        setIsCompleted(completed.includes(path));
      } catch (e) {
        console.error(e);
      }
    };

    const rafId = window.requestAnimationFrame(() => {
      setMounted(true);
      loadState();
      if ("speechSynthesis" in window) {
        setSpeechSynthesisAvailable(true);
      }
    });

    window.addEventListener("prahlad-notes-updated", loadState);

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const updateVoices = () => {
        const vList = window.speechSynthesis.getVoices();
        const enVoices = vList.filter((v) => v.lang.startsWith("en"));
        setVoices(enVoices.length > 0 ? enVoices : vList);
      };
      updateVoices();
      window.speechSynthesis.onvoiceschanged = updateVoices;

      return () => {
        window.cancelAnimationFrame(rafId);
        window.speechSynthesis.cancel();
        window.removeEventListener("prahlad-notes-updated", loadState);
      };
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("prahlad-notes-updated", loadState);
    };
  }, []);

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: title,
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        toast.success("Link copied to clipboard", { icon: "🔗" });
      }
    } catch (err) {
      console.error("Error sharing:", err);
    }
  };

  const toggleBookmark = async () => {
    triggerHaptic(8);
    try {
      const path = window.location.pathname;
      const nowBookmarked = toggleNotePathBookmark(path);
      setIsBookmarked(nowBookmarked);
      if (!nowBookmarked) {
        await removeOffline(path);
        toast.info("Removed from bookmarks");
      } else {
        const cached = await saveOffline(path);
        toast.success(
          cached
            ? "Saved & cached for offline reading"
            : "Saved to your bookmarks",
          { icon: "🔖" },
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  const toggleOfflineSave = async () => {
    if (!currentPath) return;
    triggerHaptic(8);
    if (isSavedOffline) {
      await removeOffline(currentPath);
      toast.info("Removed from offline cache");
    } else {
      const ok = await saveOffline(currentPath);
      if (ok) {
        toast.success("Available offline");
      } else {
        toast.error("Could not cache while offline");
      }
    }
  };

  const toggleComplete = () => {
    triggerHaptic(10);
    try {
      const completed = JSON.parse(
        localStorage.getItem(STORAGE_KEYS.completedNotes) || "[]",
      );
      const path = window.location.pathname;
      if (isCompleted) {
        const newCompleted = completed.filter((p: string) => p !== path);
        localStorage.setItem(
          STORAGE_KEYS.completedNotes,
          JSON.stringify(newCompleted),
        );
        setIsCompleted(false);
        toast.info("Marked note as incomplete");
      } else {
        completed.push(path);
        localStorage.setItem(
          STORAGE_KEYS.completedNotes,
          JSON.stringify(completed),
        );
        setIsCompleted(true);
        toast.success("Marked note as completed! 🎉");
      }
      window.dispatchEvent(new Event("prahlad-notes-updated"));
    } catch (e) {
      console.error(e);
    }
  };

  const handleDownloadPDF = async () => {
    void _pdfTargetId;
    try {
      setIsGeneratingPdf(true);
      const result = await generateNoteA4Pdf();
      setPdfBlob(result.blob);
      setPdfPageCount(result.pageCount);
      setPdfPageImages(result.pageImages);
      setGeneratedPdf(result);
      setPdfModalOpen(true);
    } catch (error) {
      console.error("Failed to generate PDF:", error);
      setErrorModalOpen(true);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleIncreaseFont = () => {
    setFontSize((prev) => Math.min(prev + 2, 24));
  };

  const handleDecreaseFont = () => {
    setFontSize((prev) => Math.max(prev - 2, 12));
  };

  useEffect(() => {
    const target = document.getElementById(targetId);
    if (target) {
      target.style.fontSize = `${fontSize}px`;
    }
  }, [fontSize, targetId]);

  const speakText = (
    startIndex = 0,
    speed = playbackRate,
    voiceIdx = selectedVoiceIndex,
  ) => {
    if (!speechSynthesisAvailable) return;
    const target = document.getElementById(targetId);
    if (!target) return;

    window.speechSynthesis.cancel();

    const text = target.innerText;

    const textToSpeak = startIndex > 0 ? text.slice(startIndex) : text;
    const utterance = new SpeechSynthesisUtterance(textToSpeak);

    utterance.rate = speed;
    if (voices[voiceIdx]) {
      utterance.voice = voices[voiceIdx];
    }

    utterance.onboundary = (e) => {
      const charIndex = startIndex + e.charIndex;
      setCurrentWordCharIndex(charIndex);

      const pre = text.slice(0, charIndex);
      const post = text.slice(charIndex);
      const startOfSentence = Math.max(
        pre.lastIndexOf("."),
        pre.lastIndexOf("!"),
        pre.lastIndexOf("?"),
        0,
      );
      const endOfSentenceRelative = post.search(/[.!?\n]/);
      const endOfSentence =
        endOfSentenceRelative === -1
          ? text.length
          : charIndex + endOfSentenceRelative + 1;
      const sentence = text
        .slice(startOfSentence === 0 ? 0 : startOfSentence + 1, endOfSentence)
        .trim();

      if (sentence && sentence.length > 3) {
        setCurrentSentence(sentence);
      }
    };

    utterance.onend = () => {
      setIsPlaying(false);
      setIsPaused(false);
      setCurrentSentence("");
    };

    utterance.onerror = () => {
      setIsPlaying(false);
      setIsPaused(false);
    };

    window.speechSynthesis.speak(utterance);
    setIsPlaying(true);
    setIsPaused(false);
  };

  const toggleAudio = () => {
    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      setIsPaused(false);
      setCurrentSentence("");
    } else {
      speakText(0, playbackRate, selectedVoiceIndex);
    }
  };

  const handlePauseResume = () => {
    if (!isPlaying) return;
    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    } else {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  };

  const handleSpeedChange = (newRate: number) => {
    setPlaybackRate(newRate);
    if (isPlaying) {
      speakText(currentWordCharIndex, newRate, selectedVoiceIndex);
    }
  };

  const handleVoiceChange = (newVoiceIdx: number) => {
    setSelectedVoiceIndex(newVoiceIdx);
    if (isPlaying) {
      speakText(currentWordCharIndex, playbackRate, newVoiceIdx);
    }
  };

  return (
    <>
      {/* Mobile Native Reader Control Strip */}
      <div className="flex md:hidden items-center gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 py-1 mb-5 print:hidden">
        {speechSynthesisAvailable && (
          <button
            type="button"
            onClick={toggleAudio}
            aria-label={isPlaying ? "Stop Audio" : "Listen to Note"}
            className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-full border text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              isPlaying
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-card/80 backdrop-blur-md text-foreground border-border/80"
            }`}
          >
            {isPlaying ? (
              <VolumeX className="w-3.5 h-3.5" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-primary" />
            )}
            <span>{isPlaying ? "Stop" : "Listen"}</span>
          </button>
        )}

        <div className="inline-flex items-center h-9 rounded-full border border-border/80 bg-card/80 backdrop-blur-md px-1 shrink-0">
          <button
            type="button"
            onClick={handleDecreaseFont}
            aria-label="Decrease Font Size"
            className="w-7 h-7 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <span className="px-1.5 text-[11px] font-bold text-foreground select-none">
            Aa
          </span>
          <button
            type="button"
            onClick={handleIncreaseFont}
            aria-label="Increase Font Size"
            className="w-7 h-7 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        {mounted && (
          <button
            type="button"
            onClick={() => {
              if (theme === "focus" || resolvedTheme === "focus") {
                const prev =
                  localStorage.getItem("prahlad-last-theme") || "system";
                setTheme(prev === "focus" ? "system" : prev);
              } else {
                localStorage.setItem("prahlad-last-theme", theme || "system");
                setTheme("focus");
              }
            }}
            aria-label="Toggle Zen / Focus Mode"
            className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-full border text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              theme === "focus" || resolvedTheme === "focus"
                ? "bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/30"
                : "bg-card/80 backdrop-blur-md text-muted-foreground border-border/80"
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Focus</span>
          </button>
        )}

        {mounted && (
          <button
            type="button"
            onClick={toggleComplete}
            aria-label={isCompleted ? "Completed" : "Mark note as complete"}
            className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-full border text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              isCompleted
                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                : "bg-card/80 backdrop-blur-md text-muted-foreground border-border/80"
            }`}
          >
            <CheckCircle
              className={`w-3.5 h-3.5 ${isCompleted ? "fill-emerald-500/20" : ""}`}
            />
            <span>{isCompleted ? "Completed" : "Mark Done"}</span>
          </button>
        )}

        <button
          type="button"
          onClick={toggleOfflineSave}
          aria-label={
            isSavedOffline ? "Remove offline copy" : "Save for offline reading"
          }
          className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-full border text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            isSavedOffline
              ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
              : "bg-card/80 backdrop-blur-md text-muted-foreground border-border/80"
          }`}
        >
          {isSavedOffline ? (
            <CloudOff className="w-3.5 h-3.5" />
          ) : (
            <CloudDownload className="w-3.5 h-3.5 text-primary" />
          )}
          <span>{isSavedOffline ? "Offline Ready" : "Save Offline"}</span>
        </button>

        <button
          type="button"
          onClick={handleDownloadPDF}
          disabled={isGeneratingPdf}
          aria-label="Download Note as PDF"
          className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full border border-border/80 bg-card/80 backdrop-blur-md text-xs font-semibold text-muted-foreground whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer"
        >
          {isGeneratingPdf ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
          ) : (
            <Download className="w-3.5 h-3.5" />
          )}
          <span>PDF</span>
        </button>
      </div>

      {/* Desktop Reading Toolbar */}
      <div className="hidden md:flex flex-wrap items-center justify-between gap-2 mb-8 py-2 px-3 rounded-xl border border-border/70 bg-muted/30 print:hidden">
        {/* Left Group: Reading Experience Controls */}
        <div className="flex flex-wrap items-center gap-1">
          {mounted && (
            <button
              type="button"
              onClick={() => {
                if (theme === "focus" || resolvedTheme === "focus") {
                  const prev =
                    localStorage.getItem("prahlad-last-theme") || "system";
                  setTheme(prev === "focus" ? "system" : prev);
                } else {
                  localStorage.setItem("prahlad-last-theme", theme || "system");
                  setTheme("focus");
                }
              }}
              className={`px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 text-xs font-medium cursor-pointer ${
                theme === "focus" || resolvedTheme === "focus"
                  ? "bg-amber-500/20 text-amber-700 dark:text-amber-400"
                  : "hover:bg-background hover:text-primary text-muted-foreground"
              }`}
              title="Toggle Zen / Focus Mode (Shortcut: Z)"
              aria-label="Toggle Zen / Focus Mode"
            >
              <Eye className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Focus</span>
            </button>
          )}

          {mounted && (
            <button
              type="button"
              onClick={toggleComplete}
              className={`px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 text-xs font-medium cursor-pointer ${
                isCompleted
                  ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                  : "hover:bg-background hover:text-primary text-muted-foreground"
              }`}
              title="Mark as Complete"
              aria-label={isCompleted ? "Completed" : "Mark note as complete"}
            >
              <CheckCircle
                className={`w-3.5 h-3.5 ${isCompleted ? "fill-emerald-500/20" : ""}`}
              />
              <span className="hidden sm:inline">
                {isCompleted ? "Completed" : "Mark Done"}
              </span>
            </button>
          )}

          <div className="h-4 w-px bg-border mx-1 hidden sm:block" />

          {/* Font Size Stepper */}
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={handleDecreaseFont}
              className="p-1.5 rounded-lg hover:bg-background hover:text-primary transition-colors text-muted-foreground cursor-pointer"
              title="Decrease Font Size"
              aria-label="Decrease Font Size"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span
              aria-hidden="true"
              className="px-1 text-xs font-medium text-muted-foreground select-none"
            >
              <Type className="w-3.5 h-3.5" />
            </span>
            <button
              type="button"
              onClick={handleIncreaseFont}
              className="p-1.5 rounded-lg hover:bg-background hover:text-primary transition-colors text-muted-foreground cursor-pointer"
              title="Increase Font Size"
              aria-label="Increase Font Size"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {speechSynthesisAvailable && (
            <button
              type="button"
              onClick={toggleAudio}
              className={`px-2 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 text-xs font-medium cursor-pointer ${
                isPlaying
                  ? "bg-primary/10 text-primary"
                  : "hover:bg-background hover:text-primary text-muted-foreground"
              }`}
              title={isPlaying ? "Stop Audio" : "Listen to Note"}
              aria-label={isPlaying ? "Stop Audio" : "Listen to Note"}
            >
              {isPlaying ? (
                <VolumeX className="w-3.5 h-3.5" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" />
              )}
              <span className="hidden md:inline">
                {isPlaying ? "Stop" : "Listen"}
              </span>
            </button>
          )}
        </div>

        {/* Right Group: Save, Share, Export & Shortcuts */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={toggleBookmark}
            aria-label={isBookmarked ? "Remove Bookmark" : "Save Bookmark"}
            className={`p-1.5 rounded-lg transition-colors flex items-center justify-center cursor-pointer ${
              isBookmarked
                ? "bg-primary/10 text-primary"
                : "hover:bg-background hover:text-primary text-muted-foreground"
            }`}
            title={isBookmarked ? "Remove Bookmark" : "Save Bookmark"}
          >
            <Bookmark
              className="w-4 h-4"
              fill={isBookmarked ? "currentColor" : "none"}
            />
          </button>

          <button
            type="button"
            onClick={handleShare}
            aria-label="Share Note"
            className="p-1.5 rounded-lg hover:bg-background hover:text-primary transition-colors text-muted-foreground flex items-center justify-center cursor-pointer"
            title="Share Note"
          >
            <Share2 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={toggleOfflineSave}
            aria-label={
              isSavedOffline
                ? "Remove offline copy"
                : "Save for offline reading"
            }
            className={`p-1.5 rounded-lg transition-colors flex items-center justify-center cursor-pointer ${
              isSavedOffline
                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                : "hover:bg-background hover:text-primary text-muted-foreground"
            }`}
            title={
              isSavedOffline
                ? "Saved Offline (Tap to remove)"
                : "Save for Offline Reading"
            }
          >
            {isSavedOffline ? (
              <CloudOff className="w-4 h-4" />
            ) : (
              <CloudDownload className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadPDF}
            disabled={isGeneratingPdf}
            aria-label="Download Note as PDF"
            className="p-1.5 rounded-lg hover:bg-background hover:text-primary transition-colors text-muted-foreground flex items-center justify-center disabled:opacity-50 cursor-pointer"
            title="Download as PDF"
          >
            {isGeneratingPdf ? (
              <Loader2 className="w-4 h-4 animate-spin text-primary" />
            ) : (
              <Download className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() =>
              window.dispatchEvent(new CustomEvent("prahlad-open-shortcuts"))
            }
            aria-label="Keyboard Shortcuts"
            className="p-1.5 rounded-lg hover:bg-background hover:text-primary transition-colors text-muted-foreground flex items-center justify-center cursor-pointer"
            title="Keyboard Shortcuts (Press ?)"
          >
            <Keyboard className="w-4 h-4" />
          </button>
        </div>
      </div>

      <Dialog open={errorModalOpen} onOpenChange={setErrorModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertCircle className="w-5 h-5" />
              PDF Generation Failed
            </DialogTitle>
            <DialogDescription className="pt-2">
              There was an unexpected error while generating the PDF document.
              This could be due to memory limits or formatting conflicts. Please
              try again.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="sm:justify-end">
            <DialogClose render={<Button type="button" variant="secondary" />}>
              Close
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={pdfModalOpen} onOpenChange={setPdfModalOpen}>
        <DialogContent className="sm:max-w-3xl w-[95vw] h-[86dvh] md:h-[90vh] flex flex-col p-4 sm:p-6">
          <DialogHeader className="mb-1 sm:mb-2 shrink-0">
            <div className="flex items-center justify-between gap-2 pr-8">
              <DialogTitle>PDF Preview</DialogTitle>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary tabular-nums">
                {pdfPageCount} {pdfPageCount === 1 ? "page" : "pages"} · A4
              </span>
            </div>
            <DialogDescription>
              A4 print-ready preview with embedded diagrams and formatting.
            </DialogDescription>
          </DialogHeader>

          {/* Rendered A4 Page Previews (reliable across Mobile PWAs & Desktop) */}
          <div className="flex-1 w-full rounded-xl border border-border overflow-y-auto bg-muted/30 p-3 sm:p-4 space-y-4">
            {pdfPageImages.length > 0 ? (
              pdfPageImages.map((imgSrc, idx) => (
                <div
                  key={idx}
                  className="mx-auto max-w-[560px] rounded-lg overflow-hidden border border-border shadow-md bg-background"
                >
                  <Image
                    src={imgSrc}
                    alt={`${title} — A4 Page ${idx + 1}`}
                    width={794}
                    height={1123}
                    unoptimized
                    className="w-full h-auto block"
                  />
                </div>
              ))
            ) : (
              <div className="h-full min-h-[200px] flex items-center justify-center">
                <Loader2 className="w-7 h-7 animate-spin text-muted-foreground" />
              </div>
            )}
          </div>

          <DialogFooter className="mt-3 sm:mt-4 flex flex-col-reverse sm:flex-row gap-2 shrink-0">
            <Button
              variant="outline"
              className="w-full sm:w-auto"
              onClick={() => setPdfModalOpen(false)}
            >
              Cancel
            </Button>
            {pdfBlob && (
              <Button
                variant="outline"
                className="w-full sm:hidden"
                onClick={async () => {
                  const filename = `${title.replace(/[^a-z0-9]/gi, "_").toLowerCase()}.pdf`;
                  const pdfFile = new File([pdfBlob], filename, {
                    type: "application/pdf",
                  });
                  try {
                    if (
                      typeof navigator !== "undefined" &&
                      navigator.canShare?.({ files: [pdfFile] })
                    ) {
                      await navigator.share({
                        files: [pdfFile],
                        title,
                      });
                      setPdfModalOpen(false);
                      return;
                    }
                  } catch (err) {
                    if (err instanceof Error && err.name === "AbortError") {
                      return;
                    }
                  }
                  if (generatedPdf) {
                    generatedPdf.save(filename);
                    toast.success("PDF downloaded");
                    setPdfModalOpen(false);
                  }
                }}
              >
                <Share2 className="w-4 h-4 mr-2" />
                Share / Save to Files
              </Button>
            )}
            <Button
              className="w-full sm:w-auto"
              onClick={() => {
                if (generatedPdf) {
                  const filename = `${title.replace(/[^a-z0-9]/gi, "_").toLowerCase()}.pdf`;
                  generatedPdf.save(filename);
                  toast.success("PDF downloaded");
                  setPdfModalOpen(false);
                }
              }}
            >
              <Download className="w-4 h-4 mr-2" />
              Download PDF
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Floating Smart TTS Player Bar */}
      {isPlaying && (
        <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-[999] max-w-xl w-[92vw] sm:w-auto flex flex-col sm:flex-row items-center gap-3 p-3 px-4 bg-background/95 backdrop-blur-xl border border-border shadow-2xl rounded-2xl animate-in fade-in slide-in-from-bottom-5 duration-300 print:hidden">
          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <div className="relative flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary shrink-0">
              <Radio className="w-4 h-4 animate-pulse" />
            </div>

            <div className="flex-1 min-w-0 pr-2">
              <p className="text-[11px] font-medium text-muted-foreground flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-ping inline-block" />
                Reading Aloud
              </p>
              <p className="text-xs font-semibold truncate max-w-[180px] sm:max-w-[240px] text-foreground">
                {currentSentence || title}
              </p>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={handlePauseResume}
                className="p-1.5 rounded-lg hover:bg-muted text-foreground transition-colors"
                title={isPaused ? "Resume" : "Pause"}
              >
                {isPaused ? (
                  <Play className="w-4 h-4" />
                ) : (
                  <Pause className="w-4 h-4" />
                )}
              </button>
              <button
                onClick={toggleAudio}
                className="p-1.5 rounded-lg hover:bg-destructive/10 text-destructive transition-colors"
                title="Stop Audio"
              >
                <VolumeX className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-start gap-2 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 sm:border-l border-border sm:pl-3">
            {/* Speed Toggles */}
            <div className="flex items-center gap-1 bg-muted/60 p-0.5 rounded-lg border border-border/50">
              {[1, 1.25, 1.5, 2].map((spd) => (
                <button
                  key={spd}
                  onClick={() => handleSpeedChange(spd)}
                  className={`px-1.5 py-0.5 text-[11px] font-bold rounded-md transition-all ${
                    playbackRate === spd
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>

            {/* Voice Dropdown */}
            {voices.length > 1 && (
              <select
                value={selectedVoiceIndex}
                onChange={(e) => handleVoiceChange(Number(e.target.value))}
                className="text-xs bg-muted/60 border border-border/50 text-foreground rounded-lg px-2 py-1 max-w-[120px] truncate focus:outline-hidden"
                title="Select Voice"
              >
                {voices.slice(0, 8).map((v, idx) => (
                  <option key={idx} value={idx}>
                    {v.name
                      .replace(/Microsoft|Google|Apple|English|Desktop/g, "")
                      .trim() || `Voice ${idx + 1}`}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>
      )}
    </>
  );
}
