import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";
import { renderOgThumbnail } from "@/lib/og-renderer";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);

    const hasTitle = searchParams.has("title");
    const title = hasTitle
      ? searchParams.get("title")?.slice(0, 110) ||
        "Prahlad Inala | Digital Notes"
      : "Prahlad Inala | Portfolio & Digital Notes";
    const topic = searchParams.get("topic") || "Digital Notes";
    const date = searchParams.get("date") || "";
    const readingTime = searchParams.get("readingTime") || undefined;
    const difficulty = searchParams.get("difficulty") || undefined;

    return new ImageResponse(
      renderOgThumbnail({
        title,
        topic,
        date,
        readingTime,
        difficulty,
        brandPath: "prahladinala.in/notes",
      }),
      {
        width: 1200,
        height: 630,
        headers: {
          "Content-Type": "image/png",
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      },
    );
  } catch (error) {
    console.error("OG Image generation failed:", error);
    return new Response("Failed to generate OG image", { status: 500 });
  }
}
