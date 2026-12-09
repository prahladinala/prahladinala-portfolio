import { getAllNotes, MIN_INDEXABLE_WORDS } from "@/lib/mdx";
import RSS from "rss";
import { SITE_CONFIG } from "@/config/constants";

export async function GET() {
  const notes = getAllNotes()
    .filter((note) => note.wordCount >= MIN_INDEXABLE_WORDS)
    .slice()
    .sort((a, b) => (a.date < b.date ? 1 : -1));
  const site_url = SITE_CONFIG.url;

  const feedOptions = {
    title: "Prahlad Inala | Digital Notes",
    description:
      "Technical deep dives, guides, and notes on Artificial Intelligence, React, Next.js, and Software Engineering.",
    site_url: site_url,
    feed_url: `${site_url}/rss.xml`,
    image_url: `${site_url}/avatar.webp`,
    pubDate: new Date(),
    copyright: `All rights reserved ${new Date().getFullYear()}, Prahlad Inala`,
  };

  const feed = new RSS(feedOptions);

  notes.forEach((note) => {
    feed.item({
      title: note.title,
      description: note.description || "",
      url: `${site_url}/notes/${note.topic}/${note.slug}`,
      guid: `${site_url}/notes/${note.topic}/${note.slug}`,
      date: note.updatedAt || note.date,
      categories:
        note.tags && note.tags.length > 0
          ? note.tags
          : [note.topicName || note.topic],
      author: "Prahlad Inala",
    });
  });

  return new Response(feed.xml({ indent: true }), {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
