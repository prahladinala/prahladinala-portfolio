"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowRight, RotateCcw } from "lucide-react";
import { FeaturedProject } from "./featured-project";
import { ProjectCard } from "./project-card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Project } from "@/lib/keystatic-data";
import {
  PRODUCT_CATEGORIES,
  type ProductCategory,
  getFilterableTechTags,
  matchesProductCategory,
  selectFeaturedProject,
  sortProjectsForShowcase,
} from "./project-helpers";

const ProjectModal = dynamic(
  () => import("./project-modal").then((mod) => mod.ProjectModal),
  { ssr: false },
);

export function ProjectsSection({ projects }: { projects: Project[] }) {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [activeCategory, setActiveCategory] = useState<ProductCategory>("All");
  const [activeTech, setActiveTech] = useState<string | null>(null);

  const featuredProject = useMemo(
    () => selectFeaturedProject(projects),
    [projects],
  );

  const gridPool = useMemo(
    () =>
      sortProjectsForShowcase(
        projects.filter((p) => p.id !== featuredProject?.id),
      ),
    [projects, featuredProject],
  );

  const categoryCounts = useMemo(() => {
    const counts = new Map<ProductCategory, number>();
    for (const category of PRODUCT_CATEGORIES) {
      counts.set(
        category,
        gridPool.filter((p) => matchesProductCategory(p, category)).length,
      );
    }
    return counts;
  }, [gridPool]);

  const techTags = useMemo(() => getFilterableTechTags(gridPool), [gridPool]);

  const filteredProjects = useMemo(
    () =>
      gridPool.filter((p) => {
        if (!matchesProductCategory(p, activeCategory)) return false;
        if (activeTech && !p.tags.includes(activeTech)) return false;
        return true;
      }),
    [gridPool, activeCategory, activeTech],
  );

  return (
    <section
      id="projects"
      aria-label="Featured Software Projects"
      className="py-24 w-full relative"
    >
      <div className="container px-4 md:px-6 mx-auto">
        <div className="mb-14">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl mb-4">
            Selected Work
          </h2>
          <div className="w-12 h-1 bg-primary rounded-full" />
          <p className="mt-4 text-muted-foreground max-w-2xl">
            Production web applications, browser extensions, and open-source
            developer tools crafted for speed, craft, and everyday usefulness.
          </p>
        </div>

        {/* Flagship Featured Showcase */}
        {featuredProject && <FeaturedProject project={featuredProject} />}

        {/* Clean Dual-Axis Filter Bar: Product Category + Core Technology */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-10 pb-5 border-b border-border/60">
          {/* Primary Segmented Product Type Filter */}
          <div
            role="group"
            aria-label="Filter projects by product type"
            className="inline-flex flex-wrap items-center gap-1.5 bg-muted/50 p-1.5 rounded-xl border border-border/60 self-start"
          >
            {PRODUCT_CATEGORIES.map((category) => {
              const count = categoryCounts.get(category) ?? 0;
              const isSelected = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setActiveCategory(category)}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all cursor-pointer",
                    isSelected
                      ? "bg-background text-foreground shadow-xs border border-border/60"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <span>{category}</span>
                  <span
                    className={cn(
                      "text-[11px] px-1.5 py-0.2 rounded-full tabular-nums",
                      isSelected
                        ? "bg-primary/15 text-primary font-semibold"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Secondary Compact Core Tech Filter */}
          {techTags.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-medium text-muted-foreground mr-1">
                Tech:
              </span>
              {techTags.map((tech) => {
                const isSelected = activeTech === tech;
                return (
                  <button
                    key={tech}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() =>
                      setActiveTech((prev) => (prev === tech ? null : tech))
                    }
                    className={cn(
                      "px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer",
                      isSelected
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-card text-muted-foreground border-border hover:border-primary/50 hover:text-foreground",
                    )}
                  >
                    {tech}
                  </button>
                );
              })}
              {(activeCategory !== "All" || activeTech !== null) && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory("All");
                    setActiveTech(null);
                  }}
                  className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-muted-foreground hover:text-primary transition-colors cursor-pointer ml-1"
                  aria-label="Reset project filters"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              )}
            </div>
          )}
        </div>

        {/* Project Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => (
            <div key={project.id} className="animate-in fade-in duration-200">
              <ProjectCard
                project={project}
                onSelect={() => setSelectedProject(project)}
              />
            </div>
          ))}
        </div>

        {filteredProjects.length === 0 && (
          <div className="text-center py-16 px-4 rounded-2xl border border-dashed border-border bg-muted/20">
            <p className="text-muted-foreground mb-4">
              No projects match both{" "}
              <span className="font-medium text-foreground">
                {activeCategory}
              </span>{" "}
              and{" "}
              <span className="font-medium text-foreground">{activeTech}</span>.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory("All");
                setActiveTech(null);
              }}
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "rounded-full cursor-pointer",
              )}
            >
              Show All Projects
            </button>
          </div>
        )}

        {/* View All Projects Landing Pages Link */}
        <div className="mt-14 text-center">
          <Link
            href="/projects"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "rounded-full px-8 py-5 border-border hover:border-primary/50 text-foreground shadow-xs gap-2",
            )}
          >
            <span>Explore All Projects &amp; Landing Pages</span>
            <ArrowRight className="w-4 h-4 text-primary" />
          </Link>
        </div>

        {/* Quick View & Case Study Modal */}
        {selectedProject && (
          <ProjectModal
            project={selectedProject}
            onClose={() => setSelectedProject(null)}
          />
        )}
      </div>
    </section>
  );
}
