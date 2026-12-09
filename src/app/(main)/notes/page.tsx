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
import { getSettings } from "@/lib/keystatic-data";
import { SITE_CONFIG } from "@/config/constants";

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
    <div className="max-w-4xl space-y-10">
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

      {/* Editorial Header & Quick Utility Pills */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 pb-6 border-b border-border/60">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-primary uppercase tracking-wider mb-2">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Digital Garden</span>
            <span className="text-border">•</span>
            <span className="text-muted-foreground font-medium normal-case">
              {notes.length} {notes.length === 1 ? "note" : "notes"} ·{" "}
              {totalMinutes} min reading
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight mb-2">
            Digital Notes
          </h1>
          <p className="text-base text-muted-foreground max-w-xl leading-relaxed">
            Structured study guides, engineering deep dives, and practical
            tutorials across AI, React, and modern web architecture.
          </p>
        </div>

        <NotesActionButtons />
      </header>

      <ResumeReadingBanner />

      {/* Topics Overview Cards */}
      {topics.length > 0 && (
        <section aria-label="Topics overview">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Browse by Topic
            </h2>
            <span className="text-xs text-muted-foreground">
              {topics.length}{" "}
              {topics.length === 1 ? "collection" : "collections"}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {topics.map((topicSlug) => {
              const topicNotes = notes.filter((n) => n.topic === topicSlug);
              const topicInfo = getTopicBySlug(topicSlug);
              const topicMinutes = topicNotes.reduce(
                (sum, n) => sum + (n.readingTime || 0),
                0,
              );

              return (
                <Link
                  key={topicSlug}
                  href={`/notes/${topicSlug}`}
                  className="group p-5 rounded-2xl border border-border bg-card hover:border-primary/50 hover:shadow-sm transition-all flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="inline-flex items-center gap-2 text-base font-bold text-foreground group-hover:text-primary transition-colors">
                        <Folder className="w-4 h-4 text-primary" />
                        {getTopicName(topicSlug)}
                      </span>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary tabular-nums">
                        {topicNotes.length}{" "}
                        {topicNotes.length === 1 ? "note" : "notes"}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {topicInfo?.description ||
                        `Technical guides and notes on ${getTopicName(topicSlug)}.`}
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-xs text-muted-foreground pt-3 border-t border-border/50">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {topicMinutes} min total
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-primary group-hover:gap-1.5 transition-all">
                      Explore series <ArrowRight className="w-3.5 h-3.5" />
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
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">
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
    </div>
  );
}
