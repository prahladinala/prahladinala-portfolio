import type { Metadata } from "next";
import { getAllNotes } from "@/lib/mdx";
import { OfflineLibraryClient } from "./offline-client";

export const metadata: Metadata = {
  title: "Offline Library | Digital Notes",
  description: "Access your saved and cached Digital Notes offline.",
  robots: { index: false, follow: false },
};

export default function NotesOfflinePage() {
  const allNotes = getAllNotes();
  return <OfflineLibraryClient allNotes={allNotes} />;
}
