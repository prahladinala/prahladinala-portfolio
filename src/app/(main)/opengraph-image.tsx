import { ImageResponse } from "next/og";
import { renderOgThumbnail } from "@/lib/og-renderer";

export const alt = "Prahlad Inala | Software Engineer & Frontend Developer";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function OpenGraphImage() {
  return new ImageResponse(
    renderOgThumbnail({
      title: "Prahlad Inala",
      subtitle:
        "Engineering scalable web apps with React, Next.js, TypeScript, and Guidewire Jutro.",
      topic: "Software Engineer & Frontend Developer",
      brandPath: "prahladinala.in",
    }),
    size,
  );
}
