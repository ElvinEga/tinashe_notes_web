import { cache } from "react";
import { getAllNotes, getSlugMap, type Note } from "@/lib/content";
import { extractOutgoingSlugs } from "@/lib/obsidian";
export type Backlink = Pick<Note, "title" | "slug" | "description" | "type" | "tags" | "updated">;
export const getBacklinksMap = cache((): Map<string, Backlink[]> => {
  const map = new Map<string, Backlink[]>();
  const slugMap = getSlugMap();
  for (const note of getAllNotes()) for (const outgoing of extractOutgoingSlugs(note, slugMap)) map.set(outgoing, [...(map.get(outgoing) ?? []), { title: note.title, slug: note.slug, description: note.description, type: note.type, tags: note.tags, updated: note.updated }]);
  return map;
});
export function getBacklinks(slug: string): Backlink[] { return getBacklinksMap().get(slug) ?? []; }
