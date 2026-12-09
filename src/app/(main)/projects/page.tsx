import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  ExternalLink,
  Sparkles,
} from "lucide-react";
import { getProjects } from "@/lib/keystatic-data";
import { SITE_CONFIG } from "@/config/constants";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle-v2";
import { ChromeLogo } from "@/components/icons";
import { ProjectsDirectory } from "@/components/projects/projects-directory";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: "Projects & Applications | Prahlad Inala",
  description:
    "Explore developer tools, browser extensions, and full-stack web applications created by Prahlad Inala. Featuring Universal AI Chat PDF Exporter, ToolMate, and more.",
  alternates: {
    canonical: `${SITE_CONFIG.url}/projects`,
  },
  openGraph: {
    title: "Projects & Applications | Prahlad Inala",
    description:
      "Explore developer tools, browser extensions, and web apps built by Prahlad Inala.",
    url: `${SITE_CONFIG.url}/projects`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Projects & Applications | Prahlad Inala",
    description:
      "Explore developer tools, browser extensions, and web apps built by Prahlad Inala.",
  },
};

export default function ProjectsIndexPage() {
  const projects = getProjects();

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Projects & Applications | Prahlad Inala",
    description:
      "Developer tools, browser extensions, and web applications built by Prahlad Inala.",
    url: `${SITE_CONFIG.url}/projects`,
    isPartOf: {
      "@type": "WebSite",
      url: SITE_CONFIG.url,
      name: SITE_CONFIG.name,
    },
  };

  const aiExporterProject = projects.find(
    (p) =>
      p.id === "universal-ai-chat-pdf-exporter" ||
      p.id === "ai-chat-export-pdf" ||
      p.title.toLowerCase().includes("universal ai chat"),
  );

  const otherProjects = projects.filter((p) => p.id !== aiExporterProject?.id);
  const shippedCount = projects.filter((p) => Boolean(p.liveUrl)).length;
  const extensionCount = projects.filter((p) =>
    p.tags.some((t) => t.toLowerCase().includes("extension")),
  ).length;

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 max-w-6xl">
      <script
        id="projects-collection-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />

      {/* Top Bar with Breadcrumbs, Portfolio Shortcut & Theme Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-10 pb-4 border-b border-border/50">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center text-sm font-medium text-muted-foreground"
        >
          <Link href="/" className="hover:text-primary transition-colors">
            Home
          </Link>
          <ChevronRight className="w-4 h-4 mx-2 flex-shrink-0" />
          <span className="text-foreground font-semibold">Projects</span>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Portfolio</span>
          </Link>
          <ThemeToggle />
        </div>
      </div>

      {/* Hero Header */}
      <div className="mb-12 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20 mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Curated Software Works</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-foreground mb-4">
            Projects &amp; Developer Tools
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
            Production web applications, browser extensions, and developer
            utilities built with a focus on speed, clean craft, and user
            privacy.
          </p>
        </div>

        {/* Scannable Directory Summary Strip */}
        <div className="grid grid-cols-3 gap-3 sm:gap-4 shrink-0">
          <div className="rounded-2xl border border-border bg-card px-4 py-3 text-center">
            <div className="text-xl sm:text-2xl font-bold text-foreground tabular-nums">
              {projects.length}
            </div>
            <div className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
              Total Works
            </div>
          </div>
          <div className="rounded-2xl border border-border bg-card px-4 py-3 text-center">
            <div className="text-xl sm:text-2xl font-bold text-foreground tabular-nums">
              {shippedCount}
            </div>
            <div className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
              Shipped Live
            </div>
          </div>
          <div className="rounded-2xl border border-border bg-card px-4 py-3 text-center">
            <div className="text-xl sm:text-2xl font-bold text-foreground tabular-nums">
              {extensionCount}
            </div>
            <div className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
              Extensions
            </div>
          </div>
        </div>
      </div>

      {/* SPOTLIGHT HERO: Universal AI Chat PDF Exporter */}
      <div className="relative w-full rounded-3xl overflow-hidden bg-gradient-to-br from-card via-card to-primary/5 border border-primary/25 p-6 sm:p-10 mb-16 shadow-lg group">
        <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-10">
          <div className="flex-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-primary/15 text-primary border border-primary/25 mb-4">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Featured Launch</span>
              <span className="text-muted-foreground">•</span>
              <span>Chrome Extension</span>
            </div>

            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-foreground mb-3">
              Universal AI Chat PDF Exporter
            </h2>

            <p className="text-base text-muted-foreground leading-relaxed mb-6">
              Export and archive full conversations from ChatGPT, Claude,
              Gemini, DeepSeek, and 12+ platforms into clean, presentation-grade
              PDFs with a zero-loss completeness guarantee. 100% private and
              runs locally in your browser.
            </p>

            <div className="flex flex-wrap gap-2 mb-7">
              <Badge variant="secondary">Chrome Extension</Badge>
              <Badge variant="secondary">TypeScript</Badge>
              <Badge variant="secondary">React</Badge>
              <Badge variant="secondary">Local-First</Badge>
              <Badge variant="secondary">Manifest V3</Badge>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/projects/universal-ai-chat-pdf-exporter"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "rounded-full shadow-md",
                )}
              >
                <span>View Product Landing Page</span>
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
              <a
                href="https://chromewebstore.google.com/detail/universal-ai-chat-pdf-exp/encgjibigfmpfagdialjgobjocaooacd?authuser=0&hl=en"
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "rounded-full flex items-center gap-2",
                )}
              >
                <ChromeLogo className="w-4 h-4" />
                <span>Add to Chrome</span>
                <ExternalLink className="w-3.5 h-3.5 text-muted-foreground ml-1" />
              </a>
            </div>
          </div>

          <Link
            href="/projects/universal-ai-chat-pdf-exporter"
            aria-label="Explore Universal AI Chat PDF Exporter landing page"
            className="w-full lg:w-1/2 aspect-video rounded-2xl overflow-hidden border border-border/80 shadow-xl relative bg-muted group-hover:scale-[1.01] transition-transform duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Image
              src="/images/projects/universal-ai-chat-pdf-exporter/renderer-dark-framed.png"
              alt="Universal AI Chat PDF Exporter Dark Theme"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
              priority
            />
          </Link>
        </div>
      </div>

      {/* Filterable Project Directory */}
      <ProjectsDirectory projects={otherProjects} />
    </div>
  );
}
