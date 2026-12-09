export type ThumbnailIconKey =
  | "code"
  | "brain"
  | "cpu"
  | "cloud"
  | "database"
  | "palette"
  | "shield"
  | "server"
  | "globe"
  | "sparkles";

export interface NoteThumbnailTheme {
  id: string;
  // Tailwind classes for UI card covers (mirrored from local-courses CourseThumbnail)
  from: string;
  via: string;
  to: string;
  accent: string;
  orb: string;
  badge: string;
  badgeText: string;
  // Exact colors for Satori / next/og ImageResponse
  fromHex: string;
  viaHex: string;
  toHex: string;
  accentHex: string;
  orbRgba: string;
  badgeBgRgba: string;
  badgeBorderRgba: string;
  badgeTextHex: string;
}

const THUMBNAIL_THEMES: NoteThumbnailTheme[] = [
  {
    id: "cyan-blue",
    from: "from-cyan-950/90",
    via: "via-zinc-950",
    to: "to-blue-950/80",
    accent: "text-cyan-400",
    orb: "bg-cyan-500/25",
    badge: "bg-cyan-500/10 border-cyan-500/25",
    badgeText: "text-cyan-300",
    fromHex: "#083344",
    viaHex: "#09090b",
    toHex: "#172554",
    accentHex: "#22d3ee",
    orbRgba: "rgba(6, 182, 212, 0.28)",
    badgeBgRgba: "rgba(6, 182, 212, 0.14)",
    badgeBorderRgba: "rgba(34, 211, 238, 0.35)",
    badgeTextHex: "#67e8f9",
  },
  {
    id: "purple-indigo",
    from: "from-purple-950/90",
    via: "via-zinc-950",
    to: "to-indigo-950/80",
    accent: "text-purple-400",
    orb: "bg-purple-500/25",
    badge: "bg-purple-500/10 border-purple-500/25",
    badgeText: "text-purple-300",
    fromHex: "#3b0764",
    viaHex: "#09090b",
    toHex: "#1e1b4b",
    accentHex: "#c084fc",
    orbRgba: "rgba(168, 85, 247, 0.28)",
    badgeBgRgba: "rgba(168, 85, 247, 0.14)",
    badgeBorderRgba: "rgba(192, 132, 252, 0.35)",
    badgeTextHex: "#d8b4fe",
  },
  {
    id: "emerald-teal",
    from: "from-emerald-950/90",
    via: "via-zinc-950",
    to: "to-teal-950/80",
    accent: "text-emerald-400",
    orb: "bg-emerald-500/25",
    badge: "bg-emerald-500/10 border-emerald-500/25",
    badgeText: "text-emerald-300",
    fromHex: "#022c22",
    viaHex: "#09090b",
    toHex: "#042f2e",
    accentHex: "#34d399",
    orbRgba: "rgba(16, 185, 129, 0.28)",
    badgeBgRgba: "rgba(16, 185, 129, 0.14)",
    badgeBorderRgba: "rgba(52, 211, 153, 0.35)",
    badgeTextHex: "#6ee7b7",
  },
  {
    id: "amber-rose",
    from: "from-amber-950/90",
    via: "via-zinc-950",
    to: "to-rose-950/80",
    accent: "text-amber-400",
    orb: "bg-amber-500/25",
    badge: "bg-amber-500/10 border-amber-500/25",
    badgeText: "text-amber-300",
    fromHex: "#451a03",
    viaHex: "#09090b",
    toHex: "#4c0519",
    accentHex: "#fbbf24",
    orbRgba: "rgba(245, 158, 11, 0.26)",
    badgeBgRgba: "rgba(245, 158, 11, 0.14)",
    badgeBorderRgba: "rgba(251, 191, 36, 0.35)",
    badgeTextHex: "#fcd34d",
  },
  {
    id: "rose-fuchsia",
    from: "from-rose-950/90",
    via: "via-zinc-950",
    to: "to-fuchsia-950/80",
    accent: "text-rose-400",
    orb: "bg-rose-500/25",
    badge: "bg-rose-500/10 border-rose-500/25",
    badgeText: "text-rose-300",
    fromHex: "#4c0519",
    viaHex: "#09090b",
    toHex: "#4a044e",
    accentHex: "#fb7185",
    orbRgba: "rgba(244, 63, 94, 0.26)",
    badgeBgRgba: "rgba(244, 63, 94, 0.14)",
    badgeBorderRgba: "rgba(251, 113, 133, 0.35)",
    badgeTextHex: "#fda4af",
  },
  {
    id: "blue-violet",
    from: "from-blue-950/90",
    via: "via-zinc-950",
    to: "to-violet-950/80",
    accent: "text-sky-400",
    orb: "bg-blue-500/25",
    badge: "bg-blue-500/10 border-blue-500/25",
    badgeText: "text-sky-300",
    fromHex: "#172554",
    viaHex: "#09090b",
    toHex: "#2e1065",
    accentHex: "#38bdf8",
    orbRgba: "rgba(59, 130, 246, 0.28)",
    badgeBgRgba: "rgba(59, 130, 246, 0.14)",
    badgeBorderRgba: "rgba(56, 189, 248, 0.35)",
    badgeTextHex: "#7dd3fc",
  },
  {
    id: "teal-emerald",
    from: "from-teal-950/90",
    via: "via-zinc-950",
    to: "to-emerald-950/80",
    accent: "text-teal-400",
    orb: "bg-teal-500/25",
    badge: "bg-teal-500/10 border-teal-500/25",
    badgeText: "text-teal-300",
    fromHex: "#042f2e",
    viaHex: "#09090b",
    toHex: "#022c22",
    accentHex: "#2dd4bf",
    orbRgba: "rgba(20, 184, 166, 0.26)",
    badgeBgRgba: "rgba(20, 184, 166, 0.14)",
    badgeBorderRgba: "rgba(45, 212, 191, 0.35)",
    badgeTextHex: "#5eead4",
  },
  {
    id: "fuchsia-pink",
    from: "from-fuchsia-950/90",
    via: "via-zinc-950",
    to: "to-pink-950/80",
    accent: "text-fuchsia-400",
    orb: "bg-fuchsia-500/25",
    badge: "bg-fuchsia-500/10 border-fuchsia-500/25",
    badgeText: "text-fuchsia-300",
    fromHex: "#4a044e",
    viaHex: "#09090b",
    toHex: "#500724",
    accentHex: "#e879f9",
    orbRgba: "rgba(217, 70, 239, 0.26)",
    badgeBgRgba: "rgba(217, 70, 239, 0.14)",
    badgeBorderRgba: "rgba(232, 121, 249, 0.35)",
    badgeTextHex: "#f0abfc",
  },
];

export function hashThumbnailSeed(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

/** Deterministic palette picker matching local-courses CourseThumbnail behavior. */
export function getNoteThumbnailTheme(seed: string): NoteThumbnailTheme {
  const normalized = (seed || "digital-notes").trim();
  const idx = hashThumbnailSeed(normalized) % THUMBNAIL_THEMES.length;
  return THUMBNAIL_THEMES[idx];
}

/** Pick contextual icon key from title/topic keywords. */
export function getNoteThumbnailIconKey(text: string): ThumbnailIconKey {
  const lower = (text || "").toLowerCase();
  if (
    lower.includes("react") ||
    lower.includes("next") ||
    lower.includes("frontend") ||
    lower.includes("typescript") ||
    lower.includes("hook")
  ) {
    return "code";
  }
  if (
    lower.includes("ai") ||
    lower.includes("intelligence") ||
    lower.includes("machine") ||
    lower.includes("deep") ||
    lower.includes("nlp") ||
    lower.includes("transformer") ||
    lower.includes("neural") ||
    lower.includes("turing") ||
    lower.includes("gpt")
  ) {
    return "brain";
  }
  if (
    lower.includes("rust") ||
    lower.includes("system") ||
    lower.includes("kernel") ||
    lower.includes("cpu")
  ) {
    return "cpu";
  }
  if (
    lower.includes("docker") ||
    lower.includes("cloud") ||
    lower.includes("aws") ||
    lower.includes("devops") ||
    lower.includes("kubernetes")
  ) {
    return "cloud";
  }
  if (
    lower.includes("database") ||
    lower.includes("sql") ||
    lower.includes("mongo") ||
    lower.includes("postgres") ||
    lower.includes("redis")
  ) {
    return "database";
  }
  if (
    lower.includes("css") ||
    lower.includes("tailwind") ||
    lower.includes("design") ||
    lower.includes("figma") ||
    lower.includes("ui") ||
    lower.includes("ux")
  ) {
    return "palette";
  }
  if (
    lower.includes("security") ||
    lower.includes("auth") ||
    lower.includes("privacy")
  ) {
    return "shield";
  }
  if (
    lower.includes("api") ||
    lower.includes("server") ||
    lower.includes("node") ||
    lower.includes("network")
  ) {
    return "server";
  }
  if (
    lower.includes("web") ||
    lower.includes("seo") ||
    lower.includes("browser")
  ) {
    return "globe";
  }
  return "sparkles";
}

/** Format raw ISO or JS date strings into concise "Dec 6, 2026" for cards & OG images. */
export function formatOgDate(rawDate?: string): string {
  if (!rawDate) return "";
  const trimmed = rawDate.trim();
  if (!trimmed) return "";
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    return trimmed.slice(0, 24);
  }
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}
