import {
  formatOgDate,
  getNoteThumbnailIconKey,
  getNoteThumbnailTheme,
  type ThumbnailIconKey,
} from "./note-thumbnail-theme";

function OgSvgIcon({
  iconKey,
  size,
  color,
  strokeWidth = 2,
}: {
  iconKey: ThumbnailIconKey;
  size: number;
  color: string;
  strokeWidth?: number;
}) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: color,
    strokeWidth,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  switch (iconKey) {
    case "code":
      return (
        <svg {...common}>
          <polyline points="16 18 22 12 16 6" />
          <polyline points="8 6 2 12 8 18" />
        </svg>
      );
    case "brain":
      return (
        <svg {...common}>
          <path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z" />
          <path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z" />
          <path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4" />
          <path d="M12 18v-5" />
        </svg>
      );
    case "cpu":
      return (
        <svg {...common}>
          <rect width="16" height="16" x="4" y="4" rx="2" />
          <rect width="6" height="6" x="9" y="9" rx="1" />
          <path d="M15 2v2" />
          <path d="M15 20v2" />
          <path d="M2 15h2" />
          <path d="M2 9h2" />
          <path d="M20 15h2" />
          <path d="M20 9h2" />
          <path d="M9 2v2" />
          <path d="M9 20v2" />
        </svg>
      );
    case "cloud":
      return (
        <svg {...common}>
          <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
        </svg>
      );
    case "database":
      return (
        <svg {...common}>
          <ellipse cx="12" cy="5" rx="9" ry="3" />
          <path d="M3 5V19A9 3 0 0 0 21 19V5" />
          <path d="M3 12A9 3 0 0 0 21 12" />
        </svg>
      );
    case "palette":
      return (
        <svg {...common}>
          <circle cx="13.5" cy="6.5" r=".5" fill={color} />
          <circle cx="17.5" cy="10.5" r=".5" fill={color} />
          <circle cx="8.5" cy="7.5" r=".5" fill={color} />
          <circle cx="6.5" cy="12.5" r=".5" fill={color} />
          <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2Z" />
        </svg>
      );
    case "shield":
      return (
        <svg {...common}>
          <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
        </svg>
      );
    case "server":
      return (
        <svg {...common}>
          <rect width="20" height="8" x="2" y="2" rx="2" ry="2" />
          <rect width="20" height="8" x="2" y="14" rx="2" ry="2" />
          <line x1="6" x2="6.01" y1="6" y2="6" />
          <line x1="6" x2="6.01" y1="18" y2="18" />
        </svg>
      );
    case "globe":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="10" />
          <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
          <path d="M2 12h20" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
        </svg>
      );
  }
}

export interface OgThumbnailOptions {
  title: string;
  subtitle?: string;
  topic?: string;
  date?: string;
  readingTime?: number | string;
  difficulty?: string;
  brandPath?: string;
}

/**
 * Shared 1200x630 OpenGraph / Twitter thumbnail template modeled after
 * local-courses CourseThumbnail (deterministic palette, ambient orbs, dot grid,
 * contextual icon badge, watermark icon, crisp typography, and bottom branding).
 */
export function renderOgThumbnail({
  title,
  subtitle,
  topic = "Digital Notes",
  date,
  readingTime,
  difficulty,
  brandPath = "prahladinala.in/notes",
}: OgThumbnailOptions) {
  const safeTitle = (title || "Prahlad Inala").slice(0, 110);
  const theme = getNoteThumbnailTheme(safeTitle || topic);
  const iconKey = getNoteThumbnailIconKey(`${safeTitle} ${topic}`);
  const formattedDate = formatOgDate(date);
  const titleFontSize =
    safeTitle.length > 62 ? 52 : safeTitle.length > 40 ? 60 : 68;

  return (
    <div
      style={{
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        position: "relative",
        overflow: "hidden",
        backgroundColor: "#09090b",
        backgroundImage: `linear-gradient(135deg, ${theme.fromHex} 0%, ${theme.viaHex} 54%, ${theme.toHex} 100%)`,
        padding: "64px 72px",
        fontFamily: "sans-serif",
      }}
    >
      {/* Subtle Dotted Matrix Overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "radial-gradient(circle at 2px 2px, rgba(255,255,255,0.09) 1.5px, transparent 0)",
          backgroundSize: "32px 32px",
          display: "flex",
        }}
      />

      {/* Ambient Top-Right Gradient Glow Orb */}
      <div
        style={{
          position: "absolute",
          top: -120,
          right: -120,
          width: 460,
          height: 460,
          borderRadius: 9999,
          backgroundImage: `radial-gradient(circle, ${theme.orbRgba} 0%, transparent 70%)`,
          display: "flex",
        }}
      />

      {/* Ambient Bottom-Left Gradient Glow Orb */}
      <div
        style={{
          position: "absolute",
          bottom: -140,
          left: -100,
          width: 380,
          height: 380,
          borderRadius: 9999,
          backgroundImage: `radial-gradient(circle, ${theme.orbRgba} 0%, transparent 70%)`,
          display: "flex",
          opacity: 0.7,
        }}
      />

      {/* Decorative Large Rotated Watermark Icon */}
      <div
        style={{
          position: "absolute",
          right: 40,
          bottom: 50,
          opacity: 0.08,
          transform: "rotate(-12deg)",
          display: "flex",
        }}
      >
        <OgSvgIcon
          iconKey={iconKey}
          size={300}
          color="#ffffff"
          strokeWidth={1.25}
        />
      </div>

      {/* Top Bar: Contextual Icon + Topic Pill + Meta */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          width: "100%",
          position: "relative",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 14,
              backgroundColor: theme.badgeBgRgba,
              border: `1.5px solid ${theme.badgeBorderRgba}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <OgSvgIcon iconKey={iconKey} size={28} color={theme.accentHex} />
          </div>

          <div
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: theme.badgeTextHex,
              backgroundColor: theme.badgeBgRgba,
              border: `1.5px solid ${theme.badgeBorderRgba}`,
              padding: "10px 22px",
              borderRadius: 12,
              textTransform: "uppercase",
              letterSpacing: "1.4px",
              whiteSpace: "nowrap",
              display: "flex",
            }}
          >
            {topic}
          </div>

          {readingTime ? (
            <div
              style={{
                fontSize: 20,
                fontWeight: 600,
                color: "#d4d4d8",
                backgroundColor: "rgba(24, 24, 27, 0.72)",
                border: "1px solid rgba(255, 255, 255, 0.12)",
                padding: "10px 18px",
                borderRadius: 12,
                whiteSpace: "nowrap",
                display: "flex",
              }}
            >
              {readingTime} min read
            </div>
          ) : null}

          {difficulty ? (
            <div
              style={{
                fontSize: 20,
                fontWeight: 600,
                color: "#d4d4d8",
                backgroundColor: "rgba(24, 24, 27, 0.72)",
                border: "1px solid rgba(255, 255, 255, 0.12)",
                padding: "10px 18px",
                borderRadius: 12,
                whiteSpace: "nowrap",
                display: "flex",
              }}
            >
              {difficulty}
            </div>
          ) : null}
        </div>

        {formattedDate ? (
          <div
            style={{
              fontSize: 22,
              fontWeight: 500,
              color: "#a1a1aa",
              whiteSpace: "nowrap",
              display: "flex",
            }}
          >
            {formattedDate}
          </div>
        ) : null}
      </div>

      {/* Middle Main Typography */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          marginTop: "auto",
          marginBottom: "auto",
          position: "relative",
          maxWidth: "92%",
        }}
      >
        <div
          style={{
            fontSize: titleFontSize,
            fontWeight: 800,
            color: "#ffffff",
            lineHeight: 1.18,
            letterSpacing: "-0.8px",
            display: "flex",
          }}
        >
          {safeTitle}
        </div>
        {subtitle ? (
          <div
            style={{
              fontSize: 28,
              fontWeight: 500,
              color: "#a1a1aa",
              lineHeight: 1.4,
              marginTop: 18,
              display: "flex",
            }}
          >
            {subtitle}
          </div>
        ) : null}
      </div>

      {/* Footer Branding Line */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
          borderTop: "1px solid rgba(255, 255, 255, 0.12)",
          paddingTop: 28,
          position: "relative",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 26,
              backgroundColor: theme.accentHex,
              color: "#09090b",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 24,
              fontWeight: 900,
            }}
          >
            PI
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                fontSize: 26,
                fontWeight: 700,
                color: "#f4f4f5",
                display: "flex",
              }}
            >
              Prahlad Inala
            </div>
            <div
              style={{
                fontSize: 19,
                color: "#a1a1aa",
                display: "flex",
              }}
            >
              Software Engineer & Frontend Developer
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            fontSize: 22,
            fontWeight: 600,
            color: theme.badgeTextHex,
            whiteSpace: "nowrap",
          }}
        >
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: 5,
              backgroundColor: "#34d399",
              display: "flex",
            }}
          />
          {brandPath}
        </div>
      </div>
    </div>
  );
}
