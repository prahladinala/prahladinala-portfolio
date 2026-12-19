"use client";

import { useState, useRef, useEffect } from "react";
import { MessageSquare, X } from "lucide-react";
import { motion, AnimatePresence, useDragControls } from "framer-motion";
import { useTheme } from "next-themes";
import { useSectionTitle } from "@/hooks/use-section-title";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Experience, Project } from "@/lib/keystatic-data";
import { AI_QUICK_ACTIONS, STORAGE_KEYS } from "@/config/constants";
import knowledgeData from "@/content/ai-knowledge-base.json";

import { Message } from "./types";
import { generateResponse } from "./ai-logic";
import { ChatHeader } from "./chat-header";
import { ChatMessage } from "./chat-message";
import { ChatInput } from "./chat-input";

interface AIAssistantProps {
  experiences: Experience[];
  projects: Project[];
  defaultOpen?: boolean;
}

interface SpeechRecognitionAlternative {
  transcript: string;
}

interface SpeechRecognitionResult {
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionEventLike {
  results: {
    [index: number]: SpeechRecognitionResult;
  };
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

interface BrowserWindow extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
  AudioContext?: typeof AudioContext;
  webkitAudioContext?: typeof AudioContext;
}

function getGreeting(index = 0): string {
  const list = knowledgeData.greetings;
  return list[index % list.length] || "Hi! How can I help you today?";
}

function getInitialMessages(): Message[] {
  if (typeof window !== "undefined") {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.aiChat);
      if (saved) {
        const parsed = JSON.parse(saved) as Message[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Fallback to default greeting
    }
  }
  return [{ id: "msg-0", text: getGreeting(0), sender: "ai" }];
}

export function AIAssistant({
  experiences,
  projects,
  defaultOpen = false,
}: AIAssistantProps) {
  const pathname = usePathname();
  const isNotes = pathname?.startsWith("/notes");
  const activeSection = useSectionTitle();
  const { setTheme } = useTheme();
  const dragControls = useDragControls();

  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>(getInitialMessages);
  const [isTyping, setIsTyping] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const [lastTopic, setLastTopic] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const msgCounterRef = useRef(1);

  // Initialize Speech Recognition
  useEffect(() => {
    if (typeof window !== "undefined") {
      const win = window as BrowserWindow;
      const SpeechRecognition =
        win.SpeechRecognition || win.webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = false;
        recognitionRef.current.interimResults = false;
        recognitionRef.current.lang = "en-US";

        recognitionRef.current.onresult = (
          event: SpeechRecognitionEventLike,
        ) => {
          const transcript = event.results[0][0].transcript;
          setInput(transcript);
          setIsListening(false);
        };

        recognitionRef.current.onerror = () => setIsListening(false);
        recognitionRef.current.onend = () => setIsListening(false);
      }
    }
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current)
      return alert("Speech recognition is not supported in this browser.");

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const handleDismissTooltip = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowTooltip(false);
    try {
      localStorage.setItem("prahlad-ai-tooltip-dismissed", "true");
    } catch {
      // Ignore storage errors
    }
  };

  useEffect(() => {
    let timerId: ReturnType<typeof setTimeout> | undefined;
    try {
      const isDismissed =
        localStorage.getItem("prahlad-ai-tooltip-dismissed") === "true";
      if (!isDismissed) {
        timerId = setTimeout(() => setShowTooltip(true), 2000);
      }
    } catch {
      timerId = setTimeout(() => setShowTooltip(true), 2000);
    }
    return () => {
      if (timerId !== undefined) clearTimeout(timerId);
    };
  }, []);

  const contextualGreeting =
    messages.length === 1 &&
    messages[0].id === "msg-0" &&
    messages[0].sender === "ai"
      ? activeSection === "projects"
        ? `I see you're looking at my projects! Want to know which one I'm most proud of? ${getGreeting(0)}`
        : activeSection === "experience"
          ? `Reviewing my work history? I learned a lot at Guidewire. ${getGreeting(0)}`
          : messages[0].text
      : null;

  const displayedMessages =
    contextualGreeting !== null
      ? [{ ...messages[0], text: contextualGreeting }, ...messages.slice(1)]
      : messages;

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
    if (messages.length > 0) {
      try {
        localStorage.setItem(STORAGE_KEYS.aiChat, JSON.stringify(messages));
      } catch {
        // Ignore storage errors
      }
    }
  }, [messages, isTyping]);

  const clearChat = () => {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }
    setIsTyping(false);
    const id = `msg-${msgCounterRef.current++}`;
    const initialMsg: Message = {
      id,
      text: getGreeting(msgCounterRef.current),
      sender: "ai",
    };
    setMessages([initialMsg]);
    try {
      localStorage.setItem(STORAGE_KEYS.aiChat, JSON.stringify([initialMsg]));
    } catch {
      // Ignore storage errors
    }
    setLastTopic(null);
  };

  const playPopSound = () => {
    try {
      const win = window as BrowserWindow;
      const AudioCtx = win.AudioContext || win.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = "sine";
      osc.frequency.setValueAtTime(600, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.05);
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.1);
    } catch {
      // Audio not supported
    }
  };

  const handleSend = (e?: React.FormEvent, overrideInput?: string) => {
    if (e) e.preventDefault();
    const textToSend = overrideInput || input;
    if (!textToSend.trim()) return;

    if (textToSend.trim() === "/clear") {
      setInput("");
      clearChat();
      return;
    }

    const userMsg: Message = {
      id: `user-${msgCounterRef.current++}`,
      text: textToSend,
      sender: "user",
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);
    setShowTooltip(false);

    const matchProject = projects.find((p) =>
      textToSend.toLowerCase().includes(p.title.toLowerCase()),
    );
    if (matchProject) setLastTopic(matchProject.id.toLowerCase());

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

    typingTimeoutRef.current = setTimeout(() => {
      const response = generateResponse(
        textToSend,
        lastTopic,
        experiences,
        projects,
      );

      // Handle UI side-effects
      if (response.themeCommand) setTheme(response.themeCommand);
      if (response.printCommand) setTimeout(() => window.print(), 1500);
      if (response.scrollTarget) {
        const el = document.getElementById(response.scrollTarget);
        if (el)
          setTimeout(() => el.scrollIntoView({ behavior: "smooth" }), 300);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${msgCounterRef.current++}`,
          text: response.text,
          actionLink: response.actionLink,
          game: response.game,
          sender: "ai",
        },
      ]);
      setIsTyping(false);
      typingTimeoutRef.current = null;
      playPopSound();
    }, 1200);
  };

  return (
    <>
      <div
        className={cn(
          "hidden md:block fixed z-40 w-14 h-14",
          isNotes
            ? "bottom-20 md:bottom-6 left-4 md:left-6"
            : "bottom-6 right-6",
        )}
      >
        <AnimatePresence>
          {showTooltip && !isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className={cn(
                "group absolute bottom-full mb-3 bg-primary text-primary-foreground text-sm pl-4 pr-2 py-2 rounded-2xl shadow-lg whitespace-nowrap cursor-pointer flex items-center gap-2",
                isNotes ? "left-0 rounded-bl-sm" : "right-0 rounded-br-sm",
              )}
              onClick={() => setIsOpen(true)}
            >
              <span>👋 Hi! I&apos;m Prahlad&apos;s AI. Ask me anything!</span>
              <button
                type="button"
                onClick={handleDismissTooltip}
                className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 rounded-full hover:bg-black/20 text-primary-foreground/80 hover:text-primary-foreground"
                title="Dismiss message"
                aria-label="Dismiss message"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          onClick={() => setIsOpen(true)}
          className="w-14 h-14 bg-primary text-primary-foreground rounded-full flex items-center justify-center shadow-xl hover:scale-110 transition-transform relative"
          title="Ask me about Prahlad"
          aria-label="Ask me about Prahlad"
        >
          <MessageSquare className="w-6 h-6" />
          {showTooltip && !isOpen && (
            <span
              className={cn(
                "absolute top-0 w-3 h-3 bg-red-500 rounded-full border-2 border-background animate-pulse",
                isNotes ? "left-0" : "right-0",
              )}
            />
          )}
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            drag
            dragControls={dragControls}
            dragListener={false}
            dragMomentum={false}
            className={cn(
              "hidden md:flex fixed z-50 w-[calc(100vw-2rem)] sm:w-[380px] h-[500px] bg-card border border-border rounded-2xl shadow-2xl flex-col overflow-hidden",
              isNotes
                ? "bottom-36 md:bottom-24 left-4 md:left-6"
                : "bottom-24 right-4 sm:right-6",
            )}
          >
            <ChatHeader
              dragControls={dragControls}
              onClear={clearChat}
              onClose={() => setIsOpen(false)}
            />

            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-muted/30 relative">
              {displayedMessages.map((msg, index) => (
                <div key={msg.id} className="w-full">
                  <ChatMessage msg={msg} />

                  {index === 0 &&
                    msg.sender === "ai" &&
                    displayedMessages.length === 1 &&
                    !isTyping && (
                      <div className="flex flex-wrap gap-2 mt-3 pl-1">
                        {AI_QUICK_ACTIONS.map((action) => (
                          <button
                            key={action}
                            onClick={() => handleSend(undefined, action)}
                            className="text-xs font-medium px-3 py-1.5 rounded-full border border-primary/20 bg-primary/5 hover:bg-primary/10 text-primary transition-colors"
                          >
                            {action}
                          </button>
                        ))}
                      </div>
                    )}
                </div>
              ))}

              {isTyping && (
                <div className="flex justify-start">
                  <div className="max-w-[85%] p-3 px-4 rounded-2xl bg-card border border-border text-foreground rounded-bl-sm flex items-center gap-1 h-10">
                    <motion.div
                      className="w-1.5 h-1.5 bg-foreground/50 rounded-full"
                      animate={{ y: [0, -3, 0] }}
                      transition={{
                        duration: 0.6,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                    />
                    <motion.div
                      className="w-1.5 h-1.5 bg-foreground/50 rounded-full"
                      animate={{ y: [0, -3, 0] }}
                      transition={{
                        duration: 0.6,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: 0.15,
                      }}
                    />
                    <motion.div
                      className="w-1.5 h-1.5 bg-foreground/50 rounded-full"
                      animate={{ y: [0, -3, 0] }}
                      transition={{
                        duration: 0.6,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: 0.3,
                      }}
                    />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <ChatInput
              input={input}
              setInput={setInput}
              isTyping={isTyping}
              isListening={isListening}
              onSend={handleSend}
              toggleListening={toggleListening}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
