import type { Project } from "@/lib/keystatic-data";

export const PRODUCT_CATEGORIES = [
  "All",
  "Web Apps",
  "Extensions",
  "Dev Tools & UI",
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

/** Core engineering stack tags eligible for the homepage technology filter. */
const CORE_TECH_ORDER = [
  "Next.js",
  "React",
  "TypeScript",
  "Tailwind CSS",
  "MDX",
  "Astro",
  "SCSS",
  "Guidewire",
  "OKLCH",
  "Chrome Extension",
  "VS Code Extension",
] as const;

const TECH_SET = new Set<string>(CORE_TECH_ORDER);

/** Preferred flagship order for the top Featured Showcase card. */
const FLAGSHIP_ORDER = [
  "universal-ai-chat-pdf-exporter",
  "tool-mate",
  "devcraft-vscode-theme",
  "toolmate-ui",
  "color-picker",
  "blogging-platform",
];

/** Select one flagship project for the hero showcase, preferring featured items with media. */
export function selectFeaturedProject(
  projects: Project[],
): Project | undefined {
  const featured = projects.filter((p) => p.featured);
  const pool = featured.length > 0 ? featured : projects;

  return [...pool].sort((a, b) => {
    const idxA = FLAGSHIP_ORDER.indexOf(a.id);
    const idxB = FLAGSHIP_ORDER.indexOf(b.id);
    const rankA = idxA === -1 ? 999 : idxA;
    const rankB = idxB === -1 ? 999 : idxB;
    if (rankA !== rankB) return rankA - rankB;
    return Number(Boolean(b.image)) - Number(Boolean(a.image));
  })[0];
}

/** Order remaining projects so visual, shipped flagship products appear first. */
export function sortProjectsForShowcase(projects: Project[]): Project[] {
  return [...projects].sort((a, b) => {
    const scoreA =
      (a.featured ? 4 : 0) + (a.image ? 2 : 0) + (a.liveUrl ? 1 : 0);
    const scoreB =
      (b.featured ? 4 : 0) + (b.image ? 2 : 0) + (b.liveUrl ? 1 : 0);
    if (scoreA !== scoreB) return scoreB - scoreA;
    const idxA = FLAGSHIP_ORDER.indexOf(a.id);
    const idxB = FLAGSHIP_ORDER.indexOf(b.id);
    const rankA = idxA === -1 ? 999 : idxA;
    const rankB = idxB === -1 ? 999 : idxB;
    if (rankA !== rankB) return rankA - rankB;
    return a.title.localeCompare(b.title);
  });
}

/** Primary display badge describing the type of product for a card. */
export function getProjectKindLabel(project: Project): string {
  const tags = project.tags.map((t) => t.toLowerCase());
  if (tags.includes("chrome extension")) return "Chrome Extension";
  if (tags.includes("vs code extension")) return "VS Code Extension";
  if (tags.includes("ui components")) return "UI Component Library";
  if (tags.includes("developer tools") || tags.includes("web utilities")) {
    return "Developer Suite";
  }
  if (tags.includes("mdx") || tags.includes("technical writing")) {
    return "Publishing Platform";
  }
  return "Web Application";
}

/** Check whether a project belongs to a high-level product category. */
export function matchesProductCategory(
  project: Project,
  category: ProductCategory,
): boolean {
  if (category === "All") return true;
  const tags = project.tags.map((t) => t.toLowerCase());

  if (category === "Extensions") {
    return (
      tags.includes("chrome extension") || tags.includes("vs code extension")
    );
  }

  if (category === "Dev Tools & UI") {
    return (
      tags.includes("developer tools") ||
      tags.includes("design tools") ||
      tags.includes("ui components") ||
      tags.includes("themes") ||
      tags.includes("web utilities") ||
      tags.includes("vs code extension")
    );
  }

  // Web Apps
  const isPureExtensionOnly =
    tags.includes("chrome extension") || tags.includes("vs code extension");
  return !isPureExtensionOnly;
}

/** Extract technology-focused tags sorted by engineering relevance. */
export function getProjectTechTags(project: Project): string[] {
  const tech = project.tags.filter((t) => TECH_SET.has(t));
  const rest = project.tags.filter((t) => !TECH_SET.has(t));
  return [...tech, ...rest];
}

/** Derive clean technology filter chips (only technologies shared across 2+ grid projects). */
export function getFilterableTechTags(projects: Project[]): string[] {
  const counts = new Map<string, number>();
  for (const project of projects) {
    for (const tag of project.tags) {
      if (TECH_SET.has(tag) && !tag.endsWith("Extension")) {
        counts.set(tag, (counts.get(tag) || 0) + 1);
      }
    }
  }

  return CORE_TECH_ORDER.filter(
    (tag) => (counts.get(tag) || 0) >= 2,
  ) as string[];
}
