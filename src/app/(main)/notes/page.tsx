import {
  getAllNotes,
  getNoteTopics,
  getTopicName,
  MIN_INDEXABLE_WORDS,
} from "@/lib/mdx";
import { NotesList } from "@/components/notes-list";
import Link from "next/link";
import { Folder, Hash } from "lucide-react";
import { ResumeReadingBanner } from "@/components/notes/resume-reading-banner";
import { NotesActionButtons } from "@/components/notes/notes-action-buttons";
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
  const notes = getAllNotes();
  const topics = getNoteTopics();
  const indexableNotes = notes.filter(
    (n) => n.wordCount >= MIN_INDEXABLE_WORDS,
  );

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
    <div className="max-w-4xl">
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

      <h1 className="text-4xl font-bold mb-4">Digital Notes</h1>
      <p className="text-lg text-muted-foreground mb-6">
        Welcome to my digital notes. Here you&apos;ll find a collection of my
        technical documentation and deep dives on various topics.
      </p>

      {/* Topic Hubs for clear navigation & mobile-first crawling */}
      {topics.length > 0 && (
        <nav
          aria-label="Note topics"
          className="flex flex-wrap items-center gap-2 mb-6"
        >
          {topics.map((topicSlug) => {
            const count = notes.filter((n) => n.topic === topicSlug).length;
            return (
              <Link
                key={topicSlug}
                href={`/notes/${topicSlug}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-muted/50 hover:bg-primary/10 border border-border hover:border-primary/40 text-foreground hover:text-primary transition-colors"
              >
                <Folder className="w-3.5 h-3.5 text-primary" />
                <span>{getTopicName(topicSlug)}</span>
                <span className="text-muted-foreground">({count})</span>
              </Link>
            );
          })}
          <Link
            href="/notes/tags"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-muted/30 hover:bg-primary/10 border border-dashed border-border hover:border-primary/40 text-muted-foreground hover:text-primary transition-colors"
          >
            <Hash className="w-3.5 h-3.5" />
            <span>All Tags</span>
          </Link>
        </nav>
      )}

      <NotesActionButtons />
      <ResumeReadingBanner />

      {notes.length === 0 ? (
        <div className="p-8 text-center bg-muted/50 rounded-2xl border border-border">
          <p className="text-muted-foreground">No notes published yet.</p>
        </div>
      ) : (
        <NotesList notes={notes} />
      )}
    </div>
  );
}
