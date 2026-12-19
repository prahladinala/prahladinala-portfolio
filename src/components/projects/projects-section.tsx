"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowRight } from "lucide-react";
import { FeaturedProject } from "./featured-project";
import { ProjectCard } from "./project-card";
import { ProjectsFilterBar } from "./projects-filter-bar";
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

const MAX_HOMEPAGE_GRID_PROJECTS = 3;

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

  const visibleProjects = filteredProjects.slice(0, MAX_HOMEPAGE_GRID_PROJECTS);
  const hasMoreProjects =
    projects.length > visibleProjects.length + (featuredProject ? 1 : 0) ||
    filteredProjects.length > visibleProjects.length;

  const resetFilters = () => {
    setActiveCategory("All");
    setActiveTech(null);
  };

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

        <ProjectsFilterBar
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          categoryCounts={categoryCounts}
          techTags={techTags}
          activeTech={activeTech}
          onTechToggle={(tech) =>
            setActiveTech((prev) => (prev === tech ? null : tech))
          }
          onReset={resetFilters}
        />

        {/* Project Grid (Capped to 1 balanced row on landing page) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleProjects.map((project) => (
            <div key={project.id} className="animate-in fade-in duration-200">
              <ProjectCard
                project={project}
                onSelect={() => setSelectedProject(project)}
              />
            </div>
          ))}
        </div>

        {visibleProjects.length === 0 && (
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
              onClick={resetFilters}
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "rounded-full cursor-pointer",
              )}
            >
              Show All Projects
            </button>
          </div>
        )}

        {/* View All Projects Directory CTA */}
        <div className="mt-12 flex flex-col items-center gap-3 text-center">
          {filteredProjects.length > visibleProjects.length && (
            <p className="text-xs text-muted-foreground">
              Showing {visibleProjects.length} of {filteredProjects.length}{" "}
              matching projects on the homepage
            </p>
          )}
          <Link
            href="/projects"
            prefetch={false}
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "rounded-full px-8 py-5 border-border hover:border-primary/50 text-foreground shadow-xs gap-2",
            )}
          >
            <span>
              {hasMoreProjects
                ? `View All ${projects.length} Projects & Landing Pages`
                : "Explore All Projects & Landing Pages"}
            </span>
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
