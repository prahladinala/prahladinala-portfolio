import { getAllNotes } from "@/lib/mdx";
import { NotesStatsClient } from "./stats-client";
import { SITE_CONFIG } from "@/config/constants";

export const metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: "Reading Stats & Learning Streak | Digital Notes",
  description:
    "Track your personal reading streak, completed notes, bookmarks, and learning activity heatmap.",
  alternates: {
    canonical: `${SITE_CONFIG.url}/notes/stats`,
  },
  robots: {
    index: false,
    follow: true,
  },
  openGraph: {
    title: "Reading Stats & Learning Streak | Digital Notes",
    description:
      "Track your personal reading streak, completed notes, bookmarks, and learning activity heatmap.",
    url: `${SITE_CONFIG.url}/notes/stats`,
    type: "website",
    images: [
      {
        url: `${SITE_CONFIG.url}/api/og?title=Learning%20Stats%20%26%20Streaks&topic=Digital%20Notes`,
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "Reading Stats & Learning Streak | Digital Notes",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Reading Stats & Learning Streak | Digital Notes",
    description:
      "Track your personal reading streak, completed notes, bookmarks, and learning activity heatmap.",
    images: [
      `${SITE_CONFIG.url}/api/og?title=Learning%20Stats%20%26%20Streaks&topic=Digital%20Notes`,
    ],
  },
};

export default function NotesStatsPage() {
  const notes = getAllNotes();

  return <NotesStatsClient totalNotes={notes.length} />;
}
