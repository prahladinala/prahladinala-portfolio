import {
  getAllNotes,
  getNoteTopics,
  getTopicBySlug,
  getTopicName,
  MIN_INDEXABLE_WORDS,
} from "@/lib/mdx";
import { NotesList } from "@/components/notes-list";
import Link from "next/link";
import { ArrowRight, BookOpen, Clock, Folder } from "lucide-react";
import { ResumeReadingBanner } from "@/components/notes/resume-reading-banner";
import { NotesActionButtons } from "@/components/notes/notes-action-buttons";
import { NotesMobileStats } from "@/components/notes/notes-mobile-hero";
import { getNoteThumbnailTheme } from "@/lib/note-thumbnail-theme";
import { cn } from "@/lib/utils";
import { getSettings, getSocials } from "@/lib/keystatic-data";
import { SITE_CONFIG } from "@/config/constants";
import { ShareButtons } from "@/components/notes/share-buttons";
import { NotesConnectCard } from "@/components/notes/notes-connect-card";
import { NotesSharePopup } from "@/components/notes/notes-share-popup";

export const metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: "Digital Notes & Tutorials",
  description:
    "A comprehensive collection of my technical notes, coding tutorials, and deep dives into Artificial Intelligence, React, Next.js, and software engineering.",
  alternates: {
    canonical: `${SITE_CONFIG.url}/notes`,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large" as const,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: "Digital Notes & Tutorials | Prahlad Inala",
    description:
      "A comprehensive collection of my technical notes, coding tutorials, and deep dives into Artificial Intelligence, React, Next.js, and software engineering.",
    url: `${SITE_CONFIG.url}/notes`,
    type: "website",
    images: [
      {
        url: `${SITE_CONFIG.url}/api/og?title=Digital%20Notes%20%26%20Tutorials&topic=Software%20Engineering`,
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "Digital Notes & Tutorials | Prahlad Inala",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Digital Notes & Tutorials | Prahlad Inala",
    description:
      "A comprehensive collection of my technical notes, coding tutorials, and deep dives into Artificial Intelligence, React, Next.js, and software engineering.",
    images: [
      `${SITE_CONFIG.url}/api/og?title=Digital%20Notes%20%26%20Tutorials&topic=Software%20Engineering`,
    ],
  },
};

export default function NotesIndexPage() {
  const settings = getSettings();
  const socials = getSocials();
  const notesUrl = `${SITE_CONFIG.url}/notes`;
  const whatsappUrl = SITE_CONFIG.links.whatsapp;
  const linkedinUrl = socials?.linkedin || SITE_CONFIG.links.linkedin;
  const notes = getAllNotes();
  const topics = getNoteTopics();
  const indexableNotes = notes.filter(
    (n) => n.wordCount >= MIN_INDEXABLE_WORDS,
  );
  const totalMinutes = notes.reduce((sum, n) => sum + (n.readingTime || 0), 0);

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${SITE_CONFIG.url}/notes#collection`,
    name: "Digital Notes & Tutorials",
    description:
      "A comprehensive collection of technical notes, coding tutorials, and deep dives into Artificial Intelligence, React, Next.js, and software engineering.",
    url: `${SITE_CONFIG.url}/notes`,
    inLanguage: "en-US",
    isPartOf: {
      "@type": "WebSite",
      "@id": `${SITE_CONFIG.url}/#website`,
      url: SITE_CONFIG.url,
    },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: indexableNotes.length,
      itemListElement: indexableNotes.map((note, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: `${SITE_CONFIG.url}/notes/${note.topic}/${note.slug}`,
        name: note.title,
      })),
    },
  };

  return (
    <div className="max-w-4xl space-y-6 md:space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />

      <div id="ai-summary" className="sr-only" aria-hidden="true">
        This is the main directory for Prahlad Inala&apos;s digital notes and
        programming tutorials. It contains educational content on software
        engineering, artificial intelligence, frontend development, React,
        Next.js, and related technologies.
      </div>

      {/* Responsive Header: compact native app welcome on mobile, full editorial header on desktop */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 md:gap-5 pb-3 md:pb-6 md:border-b border-border/60">
        <div className="w-full md:w-auto">
          <div className="hidden md:inline-flex items-center gap-2 text-xs font-semibold text-primary uppercase tracking-wider mb-2">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Digital Garden</span>
            <span className="text-border">•</span>
            <span className="text-muted-foreground font-medium normal-case">
              {notes.length} {notes.length === 1 ? "note" : "notes"} ·{" "}
              {totalMinutes} min reading
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-3 md:block">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight md:mb-2">
              Digital Notes
            </h1>
            <span className="md:hidden text-xs font-medium text-muted-foreground tabular-nums shrink-0">
              {notes.length} {notes.length === 1 ? "guide" : "guides"} ·{" "}
              {totalMinutes} min
            </span>
          </div>
          <p className="hidden md:block text-base text-muted-foreground max-w-xl leading-relaxed">
            Structured study guides, engineering deep dives, and practical
            tutorials across AI, React, and modern web architecture.
          </p>
        </div>

        <div className="hidden md:block">
          <NotesActionButtons />
        </div>
      </header>

      <NotesMobileStats
        totalNotes={notes.length}
        notePaths={notes.map((n) => `/notes/${n.topic}/${n.slug}`)}
      />

      <ResumeReadingBanner />

      {/* Topics Overview Cards */}
      {topics.length > 0 && (
        <section aria-label="Topics overview">
          <div className="flex items-center justify-between mb-3 md:mb-4">
            <h2 className="text-xs md:text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Study Series
            </h2>
            <span className="text-xs text-muted-foreground tabular-nums">
              {topics.length}{" "}
              {topics.length === 1 ? "collection" : "collections"}
            </span>
          </div>
          <div className="flex md:grid md:grid-cols-2 overflow-x-auto md:overflow-visible snap-x snap-mandatory gap-3 md:gap-4 pb-1 md:pb-0 -mx-4 px-4 md:mx-0 md:px-0 no-scrollbar">
            {topics.map((topicSlug) => {
              const topicNotes = notes.filter((n) => n.topic === topicSlug);
              const topicInfo = getTopicBySlug(topicSlug);
              const topicName = getTopicName(topicSlug);
              const topicTheme = getNoteThumbnailTheme(topicName);
              const topicMinutes = topicNotes.reduce(
                (sum, n) => sum + (n.readingTime || 0),
                0,
              );

              return (
                <Link
                  key={topicSlug}
                  href={`/notes/${topicSlug}`}
                  className="group min-w-[215px] sm:min-w-[250px] md:min-w-0 snap-start p-3.5 md:p-5 rounded-2xl border border-border bg-card hover:border-primary/50 hover:shadow-sm transition-all active:scale-[0.98] md:active:scale-100 flex flex-col justify-between gap-2.5 md:gap-4 shrink-0 md:shrink"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5 md:mb-2.5">
                      <span className="inline-flex items-center gap-2 text-sm md:text-base font-bold text-foreground group-hover:text-primary transition-colors truncate">
                        <span
                          className={cn(
                            "w-7 h-7 md:w-auto md:h-auto rounded-lg md:rounded-none bg-gradient-to-br md:bg-none flex items-center justify-center shrink-0",
                            topicTheme.from,
                            topicTheme.to,
                          )}
                        >
                          <Folder className="w-3.5 h-3.5 md:w-4 md:h-4 text-white md:text-primary" />
                        </span>
                        <span className="truncate">{topicName}</span>
                      </span>
                      <span className="text-[11px] md:text-xs font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary tabular-nums shrink-0">
                        {topicNotes.length}{" "}
                        {topicNotes.length === 1 ? "note" : "notes"}
                      </span>
                    </div>
                    <p className="text-xs md:text-sm text-muted-foreground line-clamp-1 md:line-clamp-2">
                      {topicInfo?.description ||
                        `Technical guides and notes on ${topicName}.`}
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-[11px] md:text-xs text-muted-foreground pt-2 md:pt-3 border-t border-border/50">
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="w-3 h-3 md:w-3.5 md:h-3.5" />
                      {topicMinutes} min
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-primary group-hover:gap-1.5 transition-all">
                      Explore <span className="hidden md:inline">series</span>{" "}
                      <ArrowRight className="w-3 h-3 md:w-3.5 md:h-3.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Searchable All Notes Feed */}
      <section aria-label="All notes">
        <h2 className="text-xs md:text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3 md:mb-4">
          All Articles &amp; Guides
        </h2>
        {notes.length === 0 ? (
          <div className="p-8 text-center bg-muted/50 rounded-2xl border border-border">
            <p className="text-muted-foreground">No notes published yet.</p>
          </div>
        ) : (
          <NotesList
            notes={notes}
            showTopicFilter={true}
            showThumbnails={settings.showNoteThumbnails}
          />
        )}
      </section>

      {settings.showShareButtons && (
        <div className="pt-4 border-t border-border/60 print:hidden">
          <ShareButtons
            title="Digital Notes & Tutorials | Prahlad Inala"
            url={notesUrl}
          />
        </div>
      )}

      <NotesConnectCard
        whatsappUrl={whatsappUrl}
        description="Have a question, feedback, or topic request? Message me directly on WhatsApp."
      />

      <NotesSharePopup
        title="Digital Notes & Tutorials"
        url={notesUrl}
        whatsappUrl={whatsappUrl}
        linkedinUrl={linkedinUrl}
        promptHeading="Enjoying Digital Notes?"
        closeAllPopupsOnDismiss={settings.closeAllPopupsOnDismiss}
      />
    </div>
  );
}
