import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ExternalLink, Eye } from "lucide-react";
import { Github } from "@/components/icons";
import type { Project } from "@/lib/keystatic-data";
import { getProjectKindLabel, getProjectTechTags } from "./project-helpers";

type ProjectCardProps = {
  project: Project;
  onSelect?: () => void;
  /** When set, card preview and title navigate directly to the project page. */
  primaryHref?: string;
};

export function ProjectCard({
  project,
  onSelect,
  primaryHref,
}: ProjectCardProps) {
  const kindLabel = getProjectKindLabel(project);
  const techTags = getProjectTechTags(project);
  const initials = project.title
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("");

  const previewContent = (
    <>
      <span className="sr-only">
        {primaryHref
          ? `View ${project.title} details`
          : `Quick view ${project.title}`}
      </span>
      {project.image ? (
        <Image
          src={project.image}
          alt={project.title}
          fill
          className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-muted/80 via-background to-primary/10 flex flex-col items-center justify-center p-6 text-center group-hover:scale-105 transition-transform duration-500"
        >
          <div className="w-12 h-12 rounded-xl border border-primary/25 bg-primary/10 text-primary font-bold text-base flex items-center justify-center mb-2.5 tracking-wider">
            {initials}
          </div>
          <span className="text-xs font-medium text-muted-foreground tracking-wide uppercase">
            {kindLabel}
          </span>
        </div>
      )}

      {/* Desktop Hover Affordance */}
      <span
        aria-hidden="true"
        className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-background/85 backdrop-blur-sm border border-border text-xs font-semibold text-foreground shadow-sm absolute bottom-3 right-3 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 pointer-events-none"
      >
        {primaryHref ? (
          <>
            View Details
            <ArrowUpRight className="w-3.5 h-3.5 text-primary" />
          </>
        ) : (
          <>
            <Eye className="w-3.5 h-3.5 text-primary" />
            Quick View
          </>
        )}
      </span>
    </>
  );

  const previewClassName =
    "relative block aspect-video w-full text-left bg-muted overflow-hidden border-b border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary cursor-pointer";

  return (
    <article className="group flex flex-col h-full bg-card rounded-2xl border border-border overflow-hidden hover:border-primary/50 hover:shadow-md transition-all duration-300 hover:-translate-y-1 shadow-xs">
      {/* Visual Preview Trigger */}
      {primaryHref ? (
        <Link href={primaryHref} prefetch={false} className={previewClassName}>
          {previewContent}
        </Link>
      ) : (
        <button type="button" onClick={onSelect} className={previewClassName}>
          {previewContent}
        </button>
      )}

      {/* Card Body */}
      <div className="p-5 sm:p-6 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-primary/90">
            {kindLabel}
          </span>
          {project.liveUrl && (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Shipped
            </span>
          )}
        </div>

        <h3 className="text-lg sm:text-xl font-bold mb-2 leading-snug line-clamp-2 group-hover:text-primary transition-colors">
          {primaryHref ? (
            <Link
              href={primaryHref}
              prefetch={false}
              className="hover:underline underline-offset-4 decoration-primary/50 focus-visible:outline-none focus-visible:text-primary"
            >
              {project.title}
            </Link>
          ) : (
            <button
              type="button"
              onClick={onSelect}
              className="text-left hover:underline underline-offset-4 decoration-primary/50 focus-visible:outline-none focus-visible:text-primary cursor-pointer"
            >
              {project.title}
            </button>
          )}
        </h3>

        <p className="text-muted-foreground text-sm leading-relaxed mb-5 flex-1 line-clamp-3">
          {project.description}
        </p>

        {/* Technology Stack Chips */}
        {techTags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {techTags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="text-[11px] font-medium px-2.5 py-0.5 bg-secondary/80 text-secondary-foreground rounded-md border border-border/50"
              >
                {tag}
              </span>
            ))}
            {techTags.length > 3 && (
              <span className="text-[11px] font-medium px-2 py-0.5 bg-muted text-muted-foreground rounded-md">
                +{techTags.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Touch-Friendly Footer Actions */}
        <div className="pt-3.5 mt-auto border-t border-border/60 flex items-center justify-between gap-2">
          <Link
            href={`/projects/${project.id}`}
            prefetch={false}
            className="inline-flex items-center gap-1 text-xs font-semibold text-foreground hover:text-primary transition-colors"
          >
            Case Study
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>

          <div className="flex items-center gap-1.5">
            {onSelect && (
              <button
                type="button"
                onClick={onSelect}
                className={
                  primaryHref
                    ? "px-2.5 py-1 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-colors cursor-pointer"
                    : "px-2.5 py-1 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-colors cursor-pointer sm:hidden"
                }
              >
                Preview
              </button>
            )}
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 text-muted-foreground hover:text-primary hover:bg-muted rounded-md transition-colors"
                title={`View ${project.title} live`}
                aria-label={`View ${project.title} live`}
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 text-muted-foreground hover:text-primary hover:bg-muted rounded-md transition-colors"
                title={`View ${project.title} source code on GitHub`}
                aria-label={`View ${project.title} source code on GitHub`}
              >
                <Github className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
