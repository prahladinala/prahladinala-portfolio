import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";
import { getNoteBySlug, getTopicName } from "@/lib/mdx";
import { renderOgThumbnail } from "@/lib/og-renderer";

export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function NoteOpenGraphImage({
  params,
}: {
  params: Promise<{ topic: string; slug: string }>;
}) {
  const { topic, slug } = await params;
  const note = getNoteBySlug(topic, slug);
  if (!note) {
    notFound();
  }
  const topicName = getTopicName(topic);

  return new ImageResponse(
    renderOgThumbnail({
      title: note.meta.title || slug,
      topic: topicName,
      date: note.meta.date,
      readingTime: note.meta.readingTime,
      difficulty: note.meta.difficulty,
      brandPath: `prahladinala.in/notes/${topic}`,
    }),
    size,
  );
}
