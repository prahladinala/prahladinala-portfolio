import {
  getNoteTopics,
  getNotesByTopic,
  getTopicName,
  getTopicBySlug,
  MIN_INDEXABLE_WORDS,
} from "@/lib/mdx";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { NotesList } from "@/components/notes-list";
import { SITE_CONFIG } from "@/config/constants";

export async function generateStaticParams() {
  const topics = getNoteTopics();
  return topics.map((topic) => ({ topic }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ topic: string }>;
}) {
  const { topic } = await params;
  const notes = getNotesByTopic(topic);
  if (notes.length === 0) {
    return {
      title: "Topic Not Found",
      robots: { index: false, follow: false },
    };
  }

  const topicInfo = getTopicBySlug(topic);
  const topicName = getTopicName(topic);
  const canonicalUrl = `${SITE_CONFIG.url}/notes/${topic}`;
  const title = `${topicName} Notes & Tutorials`;
  const description =
    topicInfo?.description ||
    `Read my technical notes, documentation, and deep dives specifically focused on ${topicName}.`;
  const ogImage = `${SITE_CONFIG.url}/api/og?title=${encodeURIComponent(topicName + " Notes")}&topic=${encodeURIComponent(topicName)}`;

  return {
    metadataBase: new URL(SITE_CONFIG.url),
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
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
      title: `${title} | ${SITE_CONFIG.name}`,
      description,
      url: canonicalUrl,
      type: "website",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          type: "image/png",
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE_CONFIG.name}`,
      description,
      creator: SITE_CONFIG.twitterHandle,
      images: [ogImage],
    },
  };
}

export default async function TopicPage({
  params,
}: {
  params: Promise<{ topic: string }>;
}) {
  const { topic } = await params;
  const notes = getNotesByTopic(topic);
  const topicName = getTopicName(topic);
  const topicInfo = getTopicBySlug(topic);

  if (notes.length === 0) {
    notFound();
  }

  const indexableNotes = notes.filter(
    (n) => n.wordCount >= MIN_INDEXABLE_WORDS,
  );
  const topicDescription =
    topicInfo?.description ||
    `All notes and documentation related to ${topicName}.`;

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${SITE_CONFIG.url}/notes/${topic}#collection`,
    name: `${topicName} Notes`,
    description: topicDescription,
    url: `${SITE_CONFIG.url}/notes/${topic}`,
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

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: `${SITE_CONFIG.url}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Notes",
        item: `${SITE_CONFIG.url}/notes`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: topicName,
        item: `${SITE_CONFIG.url}/notes/${topic}`,
      },
    ],
  };

  return (
    <div className="max-w-4xl">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <div id="ai-summary" className="sr-only" aria-hidden="true">
        This page filters Prahlad Inala&apos;s digital notes to only show
        tutorials and documentation related to {topicName}.
      </div>

      <nav className="flex items-center text-sm font-medium text-muted-foreground mb-4">
        <Link href="/notes" className="hover:text-primary transition-colors">
          Notes
        </Link>
        <ChevronRight className="w-4 h-4 mx-2 flex-shrink-0" />
        <span className="text-foreground">{topicName}</span>
      </nav>

      <h1 className="text-4xl font-bold mb-4">{topicName} Notes</h1>
      <p className="text-lg text-muted-foreground mb-8">{topicDescription}</p>

      <NotesList notes={notes} />
    </div>
  );
}
