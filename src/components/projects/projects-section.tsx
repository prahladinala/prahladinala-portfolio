"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowRight } from "lucide-react";
import { FeaturedProject } from "./featured-project";
import { ProjectCard } from "./project-card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Project } from "@/lib/keystatic-data";

const ProjectModal = dynamic(
  () => import("./project-modal").then((mod) => mod.ProjectModal),
  { ssr: false },
);

export function ProjectsSection({ projects }: { projects: Project[] }) {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const projectCategories = useMemo(() => {
    const categories = new Set<string>();
    categories.add("All");
    projects.forEach((p) => p.tags.forEach((t) => categories.add(t)));
    return Array.from(categories);
  }, [projects]);
  const [activeCategory, setActiveCategory] = useState("All");

  const featuredProject = projects.find((p) => p.featured);
  const filteredProjects = projects.filter(
    (p) =>
      !p.featured &&
      (activeCategory === "All" || p.tags.includes(activeCategory)),
  );

  return (
    <section
      id="projects"
      aria-label="Featured Software Projects"
      className="py-24 w-full relative"
    >
      <div className="container px-4 md:px-6 mx-auto">
        <div className="mb-16">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl mb-4">
            Selected Work
          </h2>
          <div className="w-12 h-1 bg-primary rounded-full" />
          <p className="mt-4 text-muted-foreground max-w-2xl">
            A showcase of my recent projects, featuring web applications, tools,
            and technical experiments.
          </p>
        </div>

        {/* Featured Project */}
        {featuredProject && <FeaturedProject project={featuredProject} />}

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 mb-10">
          <span className="text-sm font-medium mr-2 text-muted-foreground">
            Filter by:
          </span>
          {projectCategories.map((category) => (
            <Badge
              key={category}
              variant={activeCategory === category ? "default" : "outline"}
              className="cursor-pointer hover:bg-primary/80 transition-colors text-sm py-1 px-3"
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </Badge>
          ))}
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
          <div className="text-center py-20 text-muted-foreground">
            No projects found in this category.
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
