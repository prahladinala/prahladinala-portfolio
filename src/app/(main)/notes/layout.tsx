import type { Metadata, Viewport } from "next";
import {
  getAllNotes,
  getNoteTopics,
  getNotesByTopic,
  getTopicBySlug,
  getTopicName,
} from "@/lib/mdx";
import { NotesSidebar } from "@/components/notes-sidebar-v3";
import { ProgressBar } from "@/components/progress-bar";
import { getSettings } from "@/lib/keystatic-data";
import { ComingSoon } from "@/components/coming-soon";
import { NotesKeyboardShortcuts } from "@/components/notes/keyboard-shortcuts-listener";
import { NotesPwaProvider } from "@/components/notes/notes-pwa-provider";
import { NotesAppBar } from "@/components/notes/notes-app-bar";
import { NotesBottomNav } from "@/components/notes/notes-bottom-nav";
import { NotesInAppBanner } from "@/components/notes/notes-in-app-banner";
import { SITE_ICONS } from "@/config/constants";

export const metadata: Metadata = {
  manifest: "/notes-manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Digital Notes",
    statusBarStyle: "black-translucent",
  },
  icons: SITE_ICONS,
};

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
  ],
};

export default function NotesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = getSettings();
  if (!settings.enableNotes) {
    return (
      <div className="w-full mt-20">
        <ComingSoon
          title="Digital Notes Coming Soon"
          description="I am currently curating and writing my developer notes. Stay tuned for deep dives into React, Next.js, and more!"
          showHomeButton={true}
        />
      </div>
    );
  }

  const topicSlugs = getNoteTopics();
  const allNotes = getAllNotes();
  const topics = topicSlugs.map((slug) => {
    const topicInfo = getTopicBySlug(slug);
    return {
      name: getTopicName(slug),
      slug,
      description: topicInfo?.description,
      notes: getNotesByTopic(slug).map((n) => ({
        title: n.title,
        slug: n.slug,
        readingTime: n.readingTime,
      })),
    };
  });

  return (
    <div data-notes-shell="true">
      <ProgressBar />
      <NotesKeyboardShortcuts />
      <NotesPwaProvider>
        <NotesAppBar topics={topics} />
        <div className="container mx-auto px-4 md:px-6 max-w-7xl pt-[72px] pb-28 md:pt-24 md:pb-12 flex flex-col md:flex-row gap-8">
          <NotesSidebar topics={topics} />
          <main className="flex-1 min-w-0">
            <NotesInAppBanner />
            {children}
          </main>
        </div>
        <NotesBottomNav topics={topics} allNotes={allNotes} />
      </NotesPwaProvider>
    </div>
  );
}
