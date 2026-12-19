import { NextResponse } from "next/server";
import { SITE_CONFIG } from "@/config/constants";

export const dynamic = "force-static";

export function GET() {
  const manifest = {
    id: "/notes",
    name: "Digital Notes — Prahlad Inala",
    short_name: "Notes",
    description:
      "Offline-ready technical study guides, engineering deep dives, and AI/React notes by Prahlad Inala.",
    start_url: "/notes",
    scope: "/notes",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: "#09090b",
    theme_color: "#09090b",
    categories: ["education", "books", "developer tools"],
    launch_handler: {
      client_mode: ["navigate-existing", "auto"],
    },
    handle_links: "preferred",
    prefer_related_applications: false,
    related_applications: [
      {
        platform: "webapp",
        url: `${SITE_CONFIG.url}/notes-manifest.webmanifest`,
      },
    ],
    icons: [
      {
        src: "/icons/notes-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/notes-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/notes-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Bookmarked Notes",
        short_name: "Saved",
        description: "Open saved and offline-ready notes",
        url: "/notes/bookmarks",
        icons: [{ src: "/icons/notes-192.png", sizes: "192x192" }],
      },
      {
        name: "Learning Stats",
        short_name: "Stats",
        description: "Check streaks and reading progress",
        url: "/notes/stats",
        icons: [{ src: "/icons/notes-192.png", sizes: "192x192" }],
      },
      {
        name: "Browse Tags",
        short_name: "Tags",
        description: "Explore notes by topic tag",
        url: "/notes/tags",
        icons: [{ src: "/icons/notes-192.png", sizes: "192x192" }],
      },
    ],
  };

  return NextResponse.json(manifest, {
    headers: {
      "Content-Type": "application/manifest+json; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
