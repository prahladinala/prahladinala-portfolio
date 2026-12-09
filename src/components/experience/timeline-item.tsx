"use client";

import { useState } from "react";
import { ChevronDown, MapPin, Calendar, Building2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Experience } from "@/lib/keystatic-data";

export function TimelineItem({
  experience,
  isLast,
}: {
  experience: Experience;
  isLast: boolean;
}) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="relative pl-8 md:pl-0">
      {/* Timeline Line (Desktop: center, Mobile: left) */}
      <div className="md:hidden absolute left-[11px] top-8 bottom-0 w-[2px] bg-border" />
      <div
        className={`hidden md:block absolute left-1/2 top-8 bottom-0 w-[2px] bg-border -translate-x-1/2 ${isLast ? "hidden" : ""}`}
      />

      <div className="md:flex items-center justify-between w-full mb-8">
        {/* Timeline Dot */}
        <div className="absolute left-0 md:left-1/2 w-6 h-6 rounded-full bg-background border-4 border-primary z-10 md:-translate-x-1/2 mt-1.5 md:mt-0" />

        {/* Content Card */}
        <div
          className="md:w-[calc(50%-2rem)] md:ml-auto w-full bg-card rounded-xl border border-border p-5 hover:border-primary/50 transition-colors cursor-pointer text-left"
          onClick={() => setIsExpanded(!isExpanded)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setIsExpanded(!isExpanded);
            }
          }}
          role="button"
          tabIndex={0}
          aria-expanded={isExpanded}
        >
          <div className="flex justify-between items-start mb-2">
            <div>
              <h3 className="text-xl font-bold">{experience.role}</h3>
              <div className="flex items-center gap-2 text-primary font-medium mt-1">
                <Building2 className="w-4 h-4" />
                <span>{experience.company}</span>
              </div>
            </div>
            <div
              className={`text-muted-foreground p-1 transition-transform duration-200 ${isExpanded ? "rotate-180" : ""}`}
            >
              <ChevronDown className="w-5 h-5" />
            </div>
          </div>

          <div className="flex flex-wrap gap-3 text-sm text-muted-foreground mb-4 mt-3">
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4" /> {experience.duration}
            </div>
            <div className="flex items-center gap-1">
              <MapPin className="w-4 h-4" /> {experience.location}
            </div>
          </div>

          <p className="text-muted-foreground">{experience.shortDescription}</p>

          <div
            className={`grid transition-all duration-300 ease-out ${
              isExpanded
                ? "grid-rows-[1fr] opacity-100 pt-4 mt-4 border-t border-border"
                : "grid-rows-[0fr] opacity-0"
            }`}
          >
            <div className="overflow-hidden">
              <h4 className="font-semibold mb-2">Key Responsibilities:</h4>
              <ul className="list-disc pl-5 space-y-1 mb-4 text-muted-foreground text-sm">
                {experience.responsibilities.map((resp, i) => (
                  <li key={i}>{resp}</li>
                ))}
              </ul>

              <div className="flex flex-wrap gap-2 mt-4">
                {experience.technologies.map((tech) => (
                  <Badge key={tech} variant="secondary">
                    {tech}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
