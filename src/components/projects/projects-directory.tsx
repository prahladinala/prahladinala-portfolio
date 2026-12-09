"use client";

import { useState, useMemo } from "react";
import dynamic from "next/dynamic";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Project } from "@/lib/keystatic-data";
import { ProjectCard } from "./project-card";
import { ProjectsFilterBar } from "./projects-filter-bar";
import {
  PRODUCT_CATEGORIES,
  type ProductCategory,
  getFilterableTechTags,
  matchesProductCategory,
  sortProjectsForShowcase,
} from "./project-helpers";

const ProjectModal = dynamic(
  () => import("./project-modal").then((mod) => mod.ProjectModal),
  { ssr: false },
);

export function ProjectsDirectory({ projects }: { projects: Project[] }) {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [activeCategory, setActiveCategory] = useState<ProductCategory>("All");
  const [activeTech, setActiveTech] = useState<string | null>(null);

  const sortedProjects = useMemo(
    () => sortProjectsForShowcase(projects),
    [projects],
  );

  const categoryCounts = useMemo(() => {
    const counts = new Map<ProductCategory, number>();
    for (const category of PRODUCT_CATEGORIES) {
      counts.set(
        category,
        sortedProjects.filter((p) => matchesProductCategory(p, category))
          .length,
      );
    }
    return counts;
  }, [sortedProjects]);

  const techTags = useMemo(
    () => getFilterableTechTags(sortedProjects),
    [sortedProjects],
  );

  const filteredProjects = useMemo(
    () =>
      sortedProjects.filter((p) => {
        if (!matchesProductCategory(p, activeCategory)) return false;
        if (activeTech && !p.tags.includes(activeTech)) return false;
        return true;
      }),
    [sortedProjects, activeCategory, activeTech],
  );

  const resetFilters = () => {
    setActiveCategory("All");
    setActiveTech(null);
  };

  return (
    <section aria-label="All Applications and Tools">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 mb-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            All Applications &amp; Tools
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Browse by product category or filter by technology stack. Click any
            project for its dedicated page or preview.
          </p>
        </div>
        <span className="text-xs font-medium text-muted-foreground tabular-nums">
          Showing {filteredProjects.length} of {sortedProjects.length}
        </span>
      </div>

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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProjects.map((project) => (
          <div key={project.id} className="animate-in fade-in duration-200">
            <ProjectCard
              project={project}
              primaryHref={`/projects/${project.id}`}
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

      {selectedProject && (
        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
        />
      )}
    </section>
  );
}
