import { MetadataRoute } from "next";
import {
  getAllNotes,
  getAllTags,
  getNoteTopics,
  getNotesByTag,
  MIN_INDEXABLE_WORDS,
} from "@/lib/mdx";
import { getAllPrivacyPolicies } from "@/data/privacy-policies";
import { getProjects } from "@/lib/keystatic-data";
import { SITE_CONFIG } from "@/config/constants";

function safeDate(dateStr?: string): Date {
  if (!dateStr) return new Date();
  const parsed = new Date(dateStr);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SITE_CONFIG.url;

  const allNotes = getAllNotes();
  const indexableNotes = allNotes.filter(
    (note) => note.wordCount >= MIN_INDEXABLE_WORDS,
  );
  const latestNoteDate = indexableNotes.reduce<Date>((latest, note) => {
    const d = safeDate(note.updatedAt || note.date);
    return d > latest ? d : latest;
  }, new Date("2026-01-01"));

  // Base Routes
  const routes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${baseUrl}/resume`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/projects`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/notes`,
      lastModified: indexableNotes.length > 0 ? latestNoteDate : new Date(),
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/notes/tags`,
      lastModified: indexableNotes.length > 0 ? latestNoteDate : new Date(),
      changeFrequency: "weekly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/privacy-policy`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];

  // Projects
  const projects = getProjects();
  projects.forEach((project) => {
    routes.push({
      url: `${baseUrl}/projects/${project.id}`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority:
        project.id === "universal-ai-chat-pdf-exporter" ||
        project.id === "color-picker" ||
        project.id === "devcraft-vscode-theme"
          ? 1.0
          : 0.85,
    });
  });

  // Note Topics (only topics with indexable notes)
  const topics = getNoteTopics();
  topics.forEach((topic) => {
    const topicNotes = indexableNotes.filter((n) => n.topic === topic);
    if (topicNotes.length === 0) return;

    const topicLatest = topicNotes.reduce<Date>((latest, note) => {
      const d = safeDate(note.updatedAt || note.date);
      return d > latest ? d : latest;
    }, new Date("2026-01-01"));

    routes.push({
      url: `${baseUrl}/notes/${topic}`,
      lastModified: topicLatest,
      changeFrequency: "weekly",
      priority: 0.85,
    });
  });

  // Individual Indexable Notes
  indexableNotes.forEach((note) => {
    routes.push({
      url: `${baseUrl}/notes/${note.topic}/${note.slug}`,
      lastModified: safeDate(note.updatedAt || note.date),
      changeFrequency: "weekly",
      priority: 0.9,
    });
  });

  // Tag pages with 2+ indexable notes (prevents thin/duplicate tag bloat)
  const tags = getAllTags();
  tags.forEach((tag) => {
    const taggedNotes = getNotesByTag(tag).filter(
      (n) => n.wordCount >= MIN_INDEXABLE_WORDS,
    );
    if (taggedNotes.length >= 2) {
      routes.push({
        url: `${baseUrl}/notes/tags/${encodeURIComponent(tag)}`,
        lastModified: latestNoteDate,
        changeFrequency: "weekly",
        priority: 0.6,
      });
    }
  });

  // Privacy Policies
  const policies = getAllPrivacyPolicies();
  policies.forEach((policy) => {
    routes.push({
      url: `${baseUrl}/privacy-policy/${policy.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    });
  });

  return routes;
}
