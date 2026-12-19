import { getAllNotes, getAllTags, getNotesByTag } from "@/lib/mdx";
import { TagsDirectoryClient } from "@/components/notes/tags-directory-client";
import { SITE_CONFIG } from "@/config/constants";

export const metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: "All Tags | Digital Notes",
  description: "Browse all tags across my digital notes",
  alternates: {
    canonical: `${SITE_CONFIG.url}/notes/tags`,
  },
  openGraph: {
    title: "All Tags | Digital Notes",
    description: "Browse all tags across my digital notes",
    url: `${SITE_CONFIG.url}/notes/tags`,
    siteName: SITE_CONFIG.name,
    images: [
      {
        url: `${SITE_CONFIG.url}/api/og?title=${encodeURIComponent("Topics & Tags")}&topic=${encodeURIComponent("Notes")}`,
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
    title: "All Tags | Digital Notes",
    description: "Browse all tags across my digital notes",
    creator: SITE_CONFIG.twitterHandle,
    images: [
      `${SITE_CONFIG.url}/api/og?title=${encodeURIComponent("Topics & Tags")}&topic=${encodeURIComponent("Notes")}`,
    ],
  },
};

export default function TagsPage() {
  const allNotes = getAllNotes();
  const tagsWithCounts = getAllTags()
    .map((tag) => ({
      tag,
      count: getNotesByTag(tag).length,
    }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));

  return (
    <TagsDirectoryClient tags={tagsWithCounts} totalNotes={allNotes.length} />
  );
}
