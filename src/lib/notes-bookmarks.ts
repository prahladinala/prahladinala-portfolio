import { STORAGE_KEYS } from "@/config/constants";
import type { NoteMeta } from "@/lib/mdx";

/** Normalize a note route path for reliable bookmark comparison. */
export function normalizeNotePath(rawPath: string): string {
  const withoutHashOrQuery = rawPath.split(/[?#]/)[0]?.trim() || "";
  const trimmed = withoutHashOrQuery.replace(/\/+$/, "");
  return trimmed || "/";
}

function readJsonArray(key: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is string => typeof item === "string")
      .map(normalizeNotePath)
      .filter((item) => item.length > 1);
  } catch {
    return [];
  }
}

/** Return unique normalized bookmark paths from current and legacy storage keys. */
export function getStoredBookmarkPaths(): string[] {
  const current = readJsonArray(STORAGE_KEYS.bookmarkedNotes);
  const legacy = readJsonArray(STORAGE_KEYS.oldBookmarks);
  return Array.from(new Set([...current, ...legacy]));
}

/** Check whether a stored bookmark path matches a valid existing note. */
export function doesBookmarkMatchNote(
  storedPath: string,
  note: Pick<NoteMeta, "topic" | "slug">,
): boolean {
  const norm = normalizeNotePath(storedPath).toLowerCase();
  const topic = note.topic.toLowerCase();
  const slug = note.slug.toLowerCase();
  return norm === `/notes/${topic}/${slug}` || norm.endsWith(`/${slug}`);
}

/** Return only existing notes that are currently bookmarked in localStorage. */
export function getBookmarkedNotes<T extends Pick<NoteMeta, "topic" | "slug">>(
  allNotes: T[],
): T[] {
  const storedPaths = getStoredBookmarkPaths();
  if (storedPaths.length === 0) return [];
  return allNotes.filter((note) =>
    storedPaths.some((storedPath) => doesBookmarkMatchNote(storedPath, note)),
  );
}

/** Check whether a specific route path is currently bookmarked. */
export function isNotePathBookmarked(path: string): boolean {
  const target = normalizeNotePath(path).toLowerCase();
  return getStoredBookmarkPaths().some(
    (stored) => stored.toLowerCase() === target,
  );
}

/** Toggle bookmark state for a path, migrating any legacy bookmark entries. */
export function toggleNotePathBookmark(path: string): boolean {
  const target = normalizeNotePath(path);
  const targetLower = target.toLowerCase();
  const merged = getStoredBookmarkPaths();
  const exists = merged.some((p) => p.toLowerCase() === targetLower);

  const next = exists
    ? merged.filter((p) => p.toLowerCase() !== targetLower)
    : [...merged, target];

  localStorage.setItem(STORAGE_KEYS.bookmarkedNotes, JSON.stringify(next));
  if (localStorage.getItem(STORAGE_KEYS.oldBookmarks) !== null) {
    localStorage.removeItem(STORAGE_KEYS.oldBookmarks);
  }
  window.dispatchEvent(new Event("prahlad-notes-updated"));
  return !exists;
}

/** Remove bookmark entries that no longer correspond to any published note. */
export function clearStaleBookmarks(
  allNotes: Pick<NoteMeta, "topic" | "slug">[],
): void {
  const storedPaths = getStoredBookmarkPaths();
  const validOnly = storedPaths.filter((storedPath) =>
    allNotes.some((note) => doesBookmarkMatchNote(storedPath, note)),
  );
  localStorage.setItem(STORAGE_KEYS.bookmarkedNotes, JSON.stringify(validOnly));
  if (localStorage.getItem(STORAGE_KEYS.oldBookmarks) !== null) {
    localStorage.removeItem(STORAGE_KEYS.oldBookmarks);
  }
  window.dispatchEvent(new Event("prahlad-notes-updated"));
}
