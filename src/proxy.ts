import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const GONE_PATHS = new Set([
  "/notes/node",
  "/notes/node/demo-test",
  "/notes/node/de-mo-t-est",
  "/notes/react/introduction-to-react-mdx",
  "/notes/nextjs",
  "/notes/nextjs/next-js-app-router-basics",
  "/notes/nextjs/mastering-server-components",
]);

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname.replace(/\/+$/, "").toLowerCase();

  // 301 Permanent Redirect for renamed topic: namaste-ai -> artificial-intelligence
  if (pathname === "/notes/namaste-ai") {
    const url = request.nextUrl.clone();
    url.pathname = "/notes/artificial-intelligence";
    return NextResponse.redirect(url, 301);
  }

  if (pathname.startsWith("/notes/namaste-ai/")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.replace(
      /^\/notes\/namaste-ai\//,
      "/notes/artificial-intelligence/",
    );
    return NextResponse.redirect(url, 301);
  }

  // 410 Gone for permanently deleted demo/legacy notes so search engines drop them fast
  const isGone = Array.from(GONE_PATHS).some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );

  if (isGone) {
    return new NextResponse(
      `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><title>410 Gone</title></head><body><h1>410 Gone</h1><p>This note has been permanently removed. Browse current notes at <a href="/notes">/notes</a>.</p></body></html>`,
      {
        status: 410,
        statusText: "Gone",
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "X-Robots-Tag": "noindex, nofollow",
          "Cache-Control": "public, max-age=86400, s-maxage=86400",
        },
      },
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/notes/:path*"],
};
