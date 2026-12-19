import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, PlayCircle } from "lucide-react";
import { Github } from "@/components/icons";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import type { Project } from "@/lib/keystatic-data";
import { getProjectKindLabel, getProjectTechTags } from "./project-helpers";

export function FeaturedProject({ project }: { project: Project }) {
  const kindLabel = getProjectKindLabel(project);
  const displayTags = getProjectTechTags(project).slice(0, 5);

  return (
    <div className="relative w-full rounded-3xl overflow-hidden bg-card border border-border/80 group mb-14 shadow-sm">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-purple-500/10 opacity-60 transition-opacity duration-300 group-hover:opacity-100" />

      <div className="relative flex flex-col lg:flex-row items-stretch">
        {/* Content Side */}
        <div className="flex-1 p-7 sm:p-10 lg:p-12 lg:pr-8 z-10 flex flex-col justify-center">
          <div className="flex flex-wrap items-center gap-2.5 mb-4">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-primary tracking-wider uppercase">
              <span className="flex h-2 w-2 rounded-full bg-primary animate-pulse" />
              Featured Showcase
            </span>
            <span className="text-border">•</span>
            <span className="text-xs font-medium text-muted-foreground">
              {kindLabel}
            </span>
          </div>

          <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight mb-4">
            {project.title}
          </h3>

          <p className="text-muted-foreground text-base sm:text-lg mb-6 leading-relaxed">
            {project.longDescription || project.description}
          </p>

          {project.metrics && project.metrics.length > 0 && (
            <div className="flex flex-wrap gap-6 mb-6 py-4 border-y border-border/60">
              {project.metrics.map((metric, i) => (
                <div key={i}>
                  <div className="text-2xl font-bold text-foreground">
                    {metric.value}
                  </div>
                  <div className="text-xs text-muted-foreground uppercase tracking-wider">
                    {metric.label}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap gap-2 mb-8">
            {displayTags.map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
                className="bg-secondary/60 font-medium"
              >
                {tag}
              </Badge>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 mt-auto">
            <Link
              href={`/projects/${project.id}`}
              prefetch={false}
              className={cn(buttonVariants(), "rounded-full shadow-sm")}
            >
              View Case Study <ArrowUpRight className="ml-2 w-4 h-4" />
            </Link>
            {project.liveUrl &&
              !project.liveUrl.includes(`/projects/${project.id}`) && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    buttonVariants({ variant: "outline" }),
                    "rounded-full",
                  )}
                >
                  Open Live <ArrowUpRight className="ml-2 w-4 h-4" />
                </a>
              )}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "rounded-full",
                )}
              >
                <Github className="mr-2 w-4 h-4" /> Source Code
              </a>
            )}
          </div>
        </div>

        {/* Media Side */}
        <div className="flex-1 w-full lg:w-1/2 p-5 sm:p-8 pt-0 lg:pt-8 flex items-center justify-center">
          <Link
            href={`/projects/${project.id}`}
            prefetch={false}
            aria-label={`Explore ${project.title} case study`}
            className="relative w-full aspect-video rounded-2xl overflow-hidden border border-border/60 shadow-xl group-hover:scale-[1.015] transition-transform duration-500 bg-muted flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {project.image ? (
              <Image
                src={project.image}
                alt={project.title}
                fill
                className="object-cover object-center"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-tr from-muted to-background flex flex-col items-center justify-center">
                <PlayCircle className="w-14 h-14 text-muted-foreground/50 mb-3" />
                <p className="text-muted-foreground font-mono text-sm">
                  {project.title}
                </p>
              </div>
            )}
          </Link>
        </div>
      </div>
    </div>
  );
}
