import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { cache } from "react";
import { lookupKey, pathToSlug, slugify } from "@/lib/slug";

export type NoteType = "concept" | "entity" | "source" | "synthesis" | "meta";
export type Note = { title: string; slug: string; path: string; type: NoteType; description?: string; tags: string[]; aliases: string[]; created?: string; updated?: string; rawContent: string; frontmatter: Record<string, unknown> };

const DIR_TO_TYPE: Record<string, NoteType> = { concepts: "concept", entities: "entity", sources: "source", synthesis: "synthesis", meta: "meta" };

export function getVaultPath(): string { return path.resolve(/*turbopackIgnore: true*/ process.cwd(), process.env.OBSIDIAN_VAULT_PATH ?? "../tinashe_notes"); }
function warn(message: string) { if (process.env.NODE_ENV !== "production") console.warn(`[content] ${message}`); }
function asString(value: unknown): string | undefined { if (typeof value === "string" && value.trim()) return value.trim(); if (value instanceof Date) return value.toISOString().slice(0, 10); if (typeof value === "number") return String(value); return undefined; }
function asStringArray(value: unknown): string[] { if (Array.isArray(value)) return value.map(asString).filter(Boolean) as string[]; if (typeof value === "string") return value.split(/[#,]/).map((item) => item.trim()).filter(Boolean); return []; }
function noteTypeFromRelative(relativePath: string): NoteType | undefined { const parts = relativePath.split(path.sep); return parts[0] === "wiki" ? DIR_TO_TYPE[parts[1] ?? ""] : undefined; }
function walkMarkdown(dir: string): string[] { if (!fs.existsSync(dir)) return []; return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => { const fullPath = path.join(dir, entry.name); if (entry.isDirectory()) return walkMarkdown(fullPath); return entry.isFile() && /\.mdx?$/i.test(entry.name) ? [fullPath] : []; }); }
function excerptFrom(content: string): string { return content.replace(/```[\s\S]*?```/g, "").replace(/!??\[\[([^\]|#]+)(?:#[^\]|]+)?(?:\|([^\]]+))?\]\]/g, "$2$1").replace(/[#>*_`\-[\]()]/g, " ").replace(/\s+/g, " ").trim().slice(0, 180); }

export const getAllNotes = cache((): Note[] => {
  const vaultPath = getVaultPath();
  const wikiPath = path.join(vaultPath, "wiki");
  if (!fs.existsSync(wikiPath)) { warn("Vault wiki folder not found at configured path."); return []; }
  return walkMarkdown(wikiPath).flatMap((absolutePath): Note[] => {
    const relativePath = path.relative(vaultPath, absolutePath);
    const type = noteTypeFromRelative(relativePath);
    if (!type) return [];
    try {
      const file = fs.readFileSync(absolutePath, "utf8");
      let parsed: { data: Record<string, unknown>; content: string };
      try {
        const result = matter(file);
        parsed = { data: result.data as Record<string, unknown>, content: result.content };
      } catch (error) {
        warn(`Malformed frontmatter in ${relativePath}; rendering with fallback metadata: ${error instanceof Error ? error.message : "unknown error"}`);
        parsed = { data: {}, content: file.replace(/^---[\s\S]*?(?:\n---\n|$)/, "") };
      }
      const frontmatter = parsed.data;
      if (frontmatter.publish === false) return [];
      const title = asString(frontmatter.title) ?? path.basename(absolutePath, path.extname(absolutePath)).replace(/[-_]+/g, " ");
      return [{ title, slug: pathToSlug(relativePath), path: relativePath.split(path.sep).join("/"), type, description: asString(frontmatter.description) ?? asString(frontmatter.summary) ?? excerptFrom(parsed.content), tags: asStringArray(frontmatter.tags), aliases: asStringArray(frontmatter.aliases), created: asString(frontmatter.created) ?? asString(frontmatter.date), updated: asString(frontmatter.updated) ?? asString(frontmatter.date), rawContent: parsed.content, frontmatter }];
    } catch (error) { warn(`Could not read ${relativePath}: ${error instanceof Error ? error.message : "unknown error"}`); return []; }
  }).sort((a, b) => a.title.localeCompare(b.title));
});

export const getSlugMap = cache((): Map<string, string> => {
  const map = new Map<string, string>();
  for (const note of getAllNotes()) {
    const filename = path.basename(note.path, path.extname(note.path));
    for (const key of [filename, note.title, note.slug.replace(/^\/wiki\//, ""), ...note.aliases]) { map.set(lookupKey(key), note.slug); map.set(slugify(key), note.slug); }
  }
  return map;
});
export function getNoteBySlug(slug: string): Note | undefined { const normalized = slug.startsWith("/") ? slug : `/${slug}`; return getAllNotes().find((note) => note.slug === normalized); }
export function getNotesByType(type: NoteType): Note[] { return getAllNotes().filter((note) => note.type === type); }
export function getRecentNotes(limit = 6): Note[] { return [...getAllNotes()].sort((a, b) => (b.updated ?? b.created ?? "").localeCompare(a.updated ?? a.created ?? "")).slice(0, limit); }
export function getRelatedNotes(note: Note, limit = 4): Note[] { const tags = new Set(note.tags); return getAllNotes().filter((candidate) => candidate.slug !== note.slug).map((candidate) => ({ candidate, score: candidate.tags.filter((tag) => tags.has(tag)).length + (candidate.type === note.type ? 0.25 : 0) })).filter((item) => item.score > 0).sort((a, b) => b.score - a.score || a.candidate.title.localeCompare(b.candidate.title)).slice(0, limit).map((item) => item.candidate); }
