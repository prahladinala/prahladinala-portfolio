import {
  Brain,
  Cloud,
  Code,
  Cpu,
  Database,
  Globe,
  Palette,
  Server,
  Shield,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  getNoteThumbnailIconKey,
  getNoteThumbnailTheme,
  hashThumbnailSeed,
  type ThumbnailIconKey,
} from "@/lib/note-thumbnail-theme";

function ThumbnailLucideIcon({
  iconKey,
  className,
}: {
  iconKey: ThumbnailIconKey;
  className?: string;
}) {
  switch (iconKey) {
    case "code":
      return <Code className={className} />;
    case "brain":
      return <Brain className={className} />;
    case "cpu":
      return <Cpu className={className} />;
    case "cloud":
      return <Cloud className={className} />;
    case "database":
      return <Database className={className} />;
    case "palette":
      return <Palette className={className} />;
    case "shield":
      return <Shield className={className} />;
    case "server":
      return <Server className={className} />;
    case "globe":
      return <Globe className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}

interface NoteThumbnailProps {
  title: string;
  topicName: string;
  readingTime?: number;
  className?: string;
}

/**
 * Generated card thumbnail matching local-courses CourseThumbnail:
 * deterministic topic/title gradient theme, dotted SVG background, ambient orbs,
 * watermark icon, top badge, display title, and clean brand footer.
 */
export function NoteThumbnail({
  title,
  topicName,
  readingTime,
  className,
}: NoteThumbnailProps) {
  const theme = getNoteThumbnailTheme(title || topicName);
  const iconKey = getNoteThumbnailIconKey(`${title} ${topicName}`);
  const patternId = `note-grid-${hashThumbnailSeed(title || topicName)}`;

  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative w-full aspect-video overflow-hidden select-none bg-gradient-to-br flex flex-col justify-between p-4",
        theme.from,
        theme.via,
        theme.to,
        className,
      )}
    >
      {/* Subtle Dotted Pattern */}
      <svg
        className="absolute inset-0 w-full h-full opacity-10 pointer-events-none text-white"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id={patternId}
            width="20"
            height="20"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="2" cy="2" r="1" fill="currentColor" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>

      {/* Ambient Gradient Glow Orbs (zero-blur radial gradients for fast painting) */}
      <div
        className="absolute -top-10 -right-10 w-40 h-40 rounded-full pointer-events-none transition-transform duration-700 group-hover:scale-125"
        style={{
          backgroundImage: `radial-gradient(circle, ${theme.orbRgba} 0%, transparent 70%)`,
        }}
      />
      <div
        className="absolute -bottom-10 -left-10 w-36 h-36 rounded-full pointer-events-none opacity-60"
        style={{
          backgroundImage: `radial-gradient(circle, ${theme.orbRgba} 0%, transparent 70%)`,
        }}
      />

      {/* Decorative Rotated Watermark Icon */}
      <div className="absolute right-2 bottom-1 pointer-events-none opacity-[0.07] rotate-12 scale-125">
        <ThumbnailLucideIcon
          iconKey={iconKey}
          className="w-24 h-24 stroke-[1.2] text-white"
        />
      </div>

      {/* Top Header: Icon Tile + Topic Badge */}
      <div className="relative z-10 flex items-center gap-1.5">
        <div
          className={cn(
            "w-6 h-6 rounded-md flex items-center justify-center border shadow-xs",
            theme.badge,
            theme.accent,
          )}
        >
          <ThumbnailLucideIcon iconKey={iconKey} className="w-3.5 h-3.5" />
        </div>
        <span
          className={cn(
            "text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded-md border max-w-[160px] truncate",
            theme.badge,
            theme.badgeText,
          )}
        >
          {topicName}
        </span>
      </div>

      {/* Center Display Title */}
      <div className="relative z-10 my-auto py-1">
        <p className="font-extrabold tracking-tight text-white text-sm leading-snug line-clamp-2 drop-shadow-sm">
          {title}
        </p>
      </div>

      {/* Footer Brand Line */}
      <div className="relative z-10 flex items-center justify-between text-[10px] font-mono text-zinc-400">
        <span className="flex items-center gap-1.5 font-semibold text-zinc-300">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
          prahladinala.in
        </span>
        {readingTime ? <span>{readingTime} min</span> : null}
      </div>
    </div>
  );
}

/**
 * Compact square cover artwork for mobile feed cards, matching the
 * deterministic gradient theme and topic icon of NoteThumbnail without
 * duplicating the title text inside a small thumbnail.
 */
export function NoteMiniCover({
  title,
  topicName,
  className,
}: {
  title: string;
  topicName: string;
  className?: string;
}) {
  const theme = getNoteThumbnailTheme(title || topicName);
  const iconKey = getNoteThumbnailIconKey(`${title} ${topicName}`);
  const patternId = `note-mini-${hashThumbnailSeed(title || topicName)}`;

  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative w-[76px] h-[76px] rounded-xl overflow-hidden select-none bg-gradient-to-br flex items-center justify-center border border-white/10 shadow-xs",
        theme.from,
        theme.via,
        theme.to,
        className,
      )}
    >
      <svg
        className="absolute inset-0 w-full h-full opacity-15 pointer-events-none text-white"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id={patternId}
            width="14"
            height="14"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="2" cy="2" r="1" fill="currentColor" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
      <div
        className="absolute -top-6 -right-6 w-20 h-20 rounded-full pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle, ${theme.orbRgba} 0%, transparent 70%)`,
        }}
      />
      <div
        className={cn(
          "relative z-10 w-10 h-10 rounded-xl flex items-center justify-center border shadow-xs",
          theme.badge,
          theme.accent,
        )}
      >
        <ThumbnailLucideIcon iconKey={iconKey} className="w-5 h-5" />
      </div>
    </div>
  );
}
