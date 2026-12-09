import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { getTopicName, getTopicBySlug } from "./keystatic-data";

export { getTopicName, getTopicBySlug };

const NOTES_PATH = path.join(process.cwd(), "src/content/notes");

export const MIN_INDEXABLE_WORDS = 25;

export type DifficultyLevel = "Beginner" | "Intermediate" | "Advanced";

export type NoteMeta = {
  title: string;
  date: string;
  description: string;
  slug: string;
  topic: string;
  topicName?: string;
  readingTime: number;
  wordCount: number;
  difficulty: DifficultyLevel;
  tags?: string[];
  draft?: boolean;
  updatedAt?: string;
  images?: string[];
};

function normalizeDate(value: unknown): string {
  if (!value) return "";
  if (value instanceof Date) {
    return Number.isNaN(value.getTime())
      ? ""
      : value.toISOString().split("T")[0];
  }
  const str = String(value).trim();
  if (!str) return "";
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
    return str.slice(0, 10);
  }
  const parsed = new Date(str);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().split("T")[0];
  }
  return str;
}

function extractExcerpt(content: string, maxLen = 160): string {
  const plain = content
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`~|-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!plain) return "";
  return plain.length > maxLen
    ? `${plain.slice(0, maxLen - 1).trim()}…`
    : plain;
}

function extractImages(content: string): string[] {
  const matches = Array.from(
    content.matchAll(/!\[[^\]]*\]\(([^)\s]+)[^)]*\)/g),
  );
  return matches.map((m) => m[1]).filter(Boolean);
}

function countWords(content: string): number {
  const trimmed = content.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function calculateDifficulty(
  content: string,
  explicit?: string,
): DifficultyLevel {
  if (explicit && ["Beginner", "Intermediate", "Advanced"].includes(explicit)) {
    return explicit as DifficultyLevel;
  }
  const lower = content.toLowerCase();
  const advancedKeywords = [
    "fiber",
    "reconciliation",
    "concurrency",
    "ast",
    "internals",
    "memory leak",
    "race condition",
    "microtask",
    "profiling",
    "optimization",
  ];
  const beginnerKeywords = [
    "introduction",
    "basics",
    "getting started",
    "what is",
    "hello world",
    "fundamental",
    "quick start",
  ];

  const hasAdvanced = advancedKeywords.some((k) => lower.includes(k));
  const hasBeginner = beginnerKeywords.some((k) => lower.includes(k));

  if (hasAdvanced) return "Advanced";
  if (hasBeginner) return "Beginner";
  return "Intermediate";
}

export type Note = {
  meta: NoteMeta;
  content: string;
};

function getAllFiles(dirPath: string, arrayOfFiles: string[] = []): string[] {
  if (!fs.existsSync(dirPath)) return [];
  const files = fs.readdirSync(dirPath);
  files.forEach((file) => {
    const fullPath = path.join(dirPath, file);
    if (fs.statSync(fullPath).isDirectory()) {
      arrayOfFiles = getAllFiles(fullPath, arrayOfFiles);
    } else {
      arrayOfFiles.push(fullPath);
    }
  });
  return arrayOfFiles;
}

export function getAllNotes(): NoteMeta[] {
  if (!fs.existsSync(NOTES_PATH)) return [];
  const files = getAllFiles(NOTES_PATH).filter(
    (file) => file.endsWith(".mdx") || file.endsWith(".md"),
  );

  const notes = files.map((filePath) => {
    const fileName = path.basename(filePath);
    const slug = fileName.replace(/\.mdx?$/, "");
    const fileContent = fs.readFileSync(filePath, "utf-8");
    const { data, content } = matter(fileContent);

    const wordCount = countWords(content);
    const readingTime = Math.max(1, Math.ceil(wordCount / 200));
    const difficulty = calculateDifficulty(content, data.difficulty);

    const topicSlug = data.topic || "general";
    const description =
      (typeof data.description === "string" && data.description.trim()) ||
      extractExcerpt(content);

    return {
      title: data.title || slug,
      date: normalizeDate(data.date),
      description,
      slug,
      topic: topicSlug,
      topicName: getTopicName(topicSlug),
      readingTime,
      wordCount,
      difficulty,
      tags: Array.isArray(data.tags) ? data.tags : [],
      draft: data.draft === true,
      updatedAt: normalizeDate(data.updatedAt),
      images: extractImages(content),
    };
  });

  const finalNotes =
    process.env.NODE_ENV === "production"
      ? notes.filter((n) => !n.draft)
      : notes;
  return finalNotes.sort((a, b) => (a.date > b.date ? 1 : -1));
}

export function getNoteTopics(): string[] {
  const notes = getAllNotes();
  const topics = new Set<string>();
  notes.forEach((note) => {
    if (note.topic) topics.add(note.topic);
  });
  return Array.from(topics).sort();
}

export function getNotesByTopic(topic: string): NoteMeta[] {
  return getAllNotes().filter((note) => note.topic === topic);
}

export function getNoteBySlug(topic: string, slug: string): Note | null {
  const allFiles = getAllFiles(NOTES_PATH).filter(
    (file) => file.endsWith(".mdx") || file.endsWith(".md"),
  );
  const filePath = allFiles.find(
    (f) => path.basename(f).replace(/\.mdx?$/, "") === slug,
  );

  if (!filePath) return null;

  const fileContent = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(fileContent);

  if (data.topic !== topic && topic !== "general") return null;

  const wordCount = countWords(content);
  const readingTime = Math.max(1, Math.ceil(wordCount / 200));
  const difficulty = calculateDifficulty(content, data.difficulty);

  if (data.draft && process.env.NODE_ENV === "production") return null;

  const topicSlug = data.topic || "general";
  const description =
    (typeof data.description === "string" && data.description.trim()) ||
    extractExcerpt(content);

  return {
    meta: {
      title: data.title || slug,
      date: normalizeDate(data.date),
      description,
      slug,
      topic: topicSlug,
      topicName: getTopicName(topicSlug),
      readingTime,
      wordCount,
      difficulty,
      tags: Array.isArray(data.tags) ? data.tags : [],
      draft: data.draft === true,
      updatedAt: normalizeDate(data.updatedAt),
      images: extractImages(content),
    },
    content,
  };
}

export function getAllTags(): string[] {
  const notes = getAllNotes();
  const tags = new Set<string>();
  notes.forEach((note) => {
    if (note.tags) {
      note.tags.forEach((tag) => tags.add(tag.toLowerCase()));
    }
  });
  return Array.from(tags).sort();
}

export function getNotesByTag(tag: string): NoteMeta[] {
  const notes = getAllNotes();
  return notes.filter((note) =>
    note.tags?.some((t) => t.toLowerCase() === tag.toLowerCase()),
  );
}

export function getRelatedNotes(currentMeta: NoteMeta, limit = 3) {
  const all = getAllNotes().filter((n) => n.slug !== currentMeta.slug);

  const scored = all.map((note) => {
    let score = 0;
    if (note.topic === currentMeta.topic) score += 2;
    if (note.tags && currentMeta.tags) {
      const common = note.tags.filter((t) => currentMeta.tags?.includes(t));
      score += common.length;
    }
    return { note, score };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => s.note);
}
