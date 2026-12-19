import { getAllTags, getNotesByTag, MIN_INDEXABLE_WORDS } from "@/lib/mdx";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Clock, Hash } from "lucide-react";
import { NotesList } from "@/components/notes-list";
import { getSettings } from "@/lib/keystatic-data";
import { SITE_CONFIG } from "@/config/constants";

export async function generateStaticParams() {
  const tags = getAllTags();
  return tags.map((tag) => ({ tag }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tag: string }>;
}) {
  const { tag } = await params;
  const decodedTag = decodeURIComponent(tag).toLowerCase();
  const notes = getNotesByTag(decodedTag);
  if (notes.length === 0) {
    return {
      title: "Tag Not Found",
      robots: { index: false, follow: false },
    };
  }
  const indexableCount = notes.filter(
    (n) => n.wordCount >= MIN_INDEXABLE_WORDS,
  ).length;
  const canonicalUrl = `${SITE_CONFIG.url}/notes/tags/${encodeURIComponent(decodedTag)}`;
  const title = `#${decodedTag} Notes | Digital Notes`;
  const description = `All notes tagged with ${decodedTag}`;
  const ogImage = `${SITE_CONFIG.url}/api/og?title=${encodeURIComponent(`#${decodedTag}`)}&topic=${encodeURIComponent("Tagged Notes")}`;

  return {
    metadataBase: new URL(SITE_CONFIG.url),
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    robots:
      indexableCount >= 2
        ? { index: true, follow: true }
        : { index: false, follow: true },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: SITE_CONFIG.name,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          type: "image/png",
        },
      ],
      locale: "en_US",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      creator: SITE_CONFIG.twitterHandle,
      images: [ogImage],
    },
  };
}

export default async function TagPage({
  params,
}: {
  params: Promise<{ tag: string }>;
}) {
  const { tag } = await params;
  const decodedTag = decodeURIComponent(tag).toLowerCase();
  const notes = getNotesByTag(decodedTag);
  const settings = getSettings();

  if (notes.length === 0) {
    notFound();
  }

  const totalMinutes = notes.reduce((sum, n) => sum + (n.readingTime || 0), 0);

  return (
    <div className="max-w-4xl pb-24 space-y-5 md:space-y-7">
      <Link
        href="/notes/tags"
        className="hidden md:inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
      >
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to all tags
      </Link>

      <header className="flex items-center gap-3 pb-3 md:pb-6 md:border-b border-border/60">
        <div className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-primary/15 text-primary border border-primary/20 flex items-center justify-center shrink-0">
          <Hash className="w-5 h-5 md:w-6 md:h-6" />
        </div>
        <div className="min-w-0">
          <h1 className="text-2xl md:text-3xl font-black tracking-tight leading-tight capitalize truncate">
            {decodedTag}
          </h1>
          <div className="flex items-center gap-2 text-xs md:text-sm text-muted-foreground mt-0.5 tabular-nums">
            <span>
              {notes.length} {notes.length === 1 ? "guide" : "guides"}
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {totalMinutes} min
            </span>
          </div>
        </div>
      </header>

      <NotesList
        notes={notes}
        showTopicFilter={true}
        showThumbnails={settings.showNoteThumbnails}
      />
    </div>
  );
}
