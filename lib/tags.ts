import { cache } from "react"
import { getAllNotes, getClippings } from "@/lib/content"

export type TagEntry = {
  tag: string
  count: number
  types: string[]
}

export type TaggedItem = {
  title: string
  slug: string
  type: string
  description?: string
  updated?: string
}

/** Returns a sorted list of all unique tags with counts and note types. */
export const getAllTags = cache((): TagEntry[] => {
  const tagMap = new Map<string, { count: number; types: Set<string> }>()

  const addTags = (tags: string[], type: string) => {
    for (const tag of tags) {
      const t = tag.toLowerCase().trim()
      if (!t) continue
      if (!tagMap.has(t)) tagMap.set(t, { count: 0, types: new Set() })
      const entry = tagMap.get(t)!
      entry.count += 1
      entry.types.add(type)
    }
  }

  for (const note of getAllNotes()) {
    addTags(note.tags, note.type)
  }
  for (const clip of getClippings()) {
    addTags(clip.tags, "clipping")
  }

  return Array.from(tagMap.entries())
    .map(([tag, { count, types }]) => ({
      tag,
      count,
      types: Array.from(types),
    }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
})

/** Returns all notes and clippings with the given tag. */
export function getItemsByTag(tag: string): TaggedItem[] {
  const t = tag.toLowerCase().trim()
  const items: TaggedItem[] = []

  for (const note of getAllNotes()) {
    if (note.tags.some((nt) => nt.toLowerCase().trim() === t)) {
      items.push({
        title: note.title,
        slug: note.slug,
        type: note.type,
        description: note.description,
        updated: note.updated,
      })
    }
  }

  for (const clip of getClippings()) {
    if (clip.tags.some((ct) => ct.toLowerCase().trim() === t)) {
      items.push({
        title: clip.title,
        slug: clip.slug,
        type: "clipping",
        description: clip.description ?? clip.excerpt,
        updated: clip.created,
      })
    }
  }

  return items.sort((a, b) => a.title.localeCompare(b.title))
}
