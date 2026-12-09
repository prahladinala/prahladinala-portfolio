"use client";

import { RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { PRODUCT_CATEGORIES, type ProductCategory } from "./project-helpers";

interface ProjectsFilterBarProps {
  activeCategory: ProductCategory;
  onCategoryChange: (category: ProductCategory) => void;
  categoryCounts: Map<ProductCategory, number>;
  techTags: string[];
  activeTech: string | null;
  onTechToggle: (tech: string) => void;
  onReset: () => void;
}

export function ProjectsFilterBar({
  activeCategory,
  onCategoryChange,
  categoryCounts,
  techTags,
  activeTech,
  onTechToggle,
  onReset,
}: ProjectsFilterBarProps) {
  const hasActiveFilter = activeCategory !== "All" || activeTech !== null;

  return (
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
              onClick={() => onCategoryChange(category)}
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
                onClick={() => onTechToggle(tech)}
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
          {hasActiveFilter && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-muted-foreground hover:text-primary transition-colors cursor-pointer ml-1"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          )}
        </div>
      )}
    </div>
  );
}
