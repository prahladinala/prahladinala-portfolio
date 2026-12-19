import { NextResponse } from "next/server";
import { getAllNotes } from "@/lib/mdx";

export const dynamic = "force-static";

export async function GET() {
  const notes = getAllNotes();
  return NextResponse.json(notes, {
    headers: {
      "Cache-Control":
        "public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400",
    },
  });
}
