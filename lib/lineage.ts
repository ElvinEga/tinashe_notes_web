import { cache } from "react"
import path from "node:path"
import { getAllNotes, getClippings, getRawSources } from "@/lib/content"
import { getSlugMap } from "@/lib/content"
import { slugify } from "@/lib/slug"
import { parseWikilinks } from "@/lib/obsidian"
import { getVaultAssets } from "@/lib/assets"

export type LineageLink = {
  title: string
  slug: string
  type: string
  role: "raw" | "clipping" | "source" | "concept" | "synthesis" | "entity" | "meta" | "asset"
}

export type NoteLineage = {
  derivedFrom: LineageLink[]   // raw / clipping / source upstream
  usedIn: LineageLink[]        // concept / synthesis that cite this
}

function basenameWithoutExt(filePath: string) {
  const base = path.basename(filePath)
  const ext = path.extname(base)
  return ext ? base.slice(0, -ext.length) : base
}

/** Build a full lineage map: slug → { derivedFrom, usedIn } */
export const getLineageMap = cache((): Map<string, NoteLineage> => {
  const map = new Map<string, NoteLineage>()
  const slugMap = getSlugMap()
  const allNotes = getAllNotes()
  const clippings = getClippings()
  const rawSources = getRawSources()
  const assets = getVaultAssets()

  // Helper: ensure entry exists
  function ensureEntry(slug: string) {
    if (!map.has(slug)) map.set(slug, { derivedFrom: [], usedIn: [] })
    return map.get(slug)!
  }

  // Build filename-to-slug maps for clippings and raw
  const clippingByName = new Map(
    clippings.map((c) => [slugify(basenameWithoutExt(c.relativePath)), c])
  )
  const rawByName = new Map(
    rawSources.map((r) => [slugify(basenameWithoutExt(r.relativePath)), r])
  )
  const assetByName = new Map(
    assets.map((a) => [slugify(a.title), a])
  )

  // For each wiki note, find upstream material via:
  //   1. frontmatter `sources` field
  //   2. frontmatter `source` field
  //   3. clipping or raw whose filename matches this note's slug basename
  for (const note of allNotes) {
    const entry = ensureEntry(note.slug)

    // 1. Frontmatter sources (array of slugs or raw text references)
    const rawFmSources = note.frontmatter.sources ?? note.frontmatter.source
    const fmSources: string[] = Array.isArray(rawFmSources)
      ? rawFmSources.filter((s): s is string => typeof s === "string")
      : typeof rawFmSources === "string"
      ? [rawFmSources]
      : []

    for (const ref of fmSources) {
      // Try resolving as a slug
      const resolved = slugMap.get(slugify(ref)) ?? slugMap.get(slugify(ref.replace(/^\/wiki\//, "")))
      if (resolved) {
        const refNote = allNotes.find((n) => n.slug === resolved)
        if (refNote) {
          entry.derivedFrom.push({
            title: refNote.title,
            slug: refNote.slug,
            type: refNote.type,
            role: refNote.type as LineageLink["role"],
          })
          ensureEntry(refNote.slug).usedIn.push({
            title: note.title,
            slug: note.slug,
            type: note.type,
            role: note.type as LineageLink["role"],
          })
        }
        continue
      }

      // Try matching a clipping
      const clipKey = slugify(ref)
      const matchedClip = clippingByName.get(clipKey)
      if (matchedClip) {
        entry.derivedFrom.push({
          title: matchedClip.title,
          slug: matchedClip.slug,
          type: "clipping",
          role: "clipping",
        })
        ensureEntry(matchedClip.slug).usedIn.push({
          title: note.title,
          slug: note.slug,
          type: note.type,
          role: note.type as LineageLink["role"],
        })
        continue
      }

      // Try matching raw
      const rawKey = slugify(ref)
      const matchedRaw = rawByName.get(rawKey)
      if (matchedRaw) {
        entry.derivedFrom.push({
          title: matchedRaw.title,
          slug: matchedRaw.slug,
          type: "raw",
          role: "raw",
        })
        ensureEntry(matchedRaw.slug).usedIn.push({
          title: note.title,
          slug: note.slug,
          type: note.type,
          role: note.type as LineageLink["role"],
        })
      }
    }

    // 2. Match clipping whose filename matches this note's slug basename
    const noteName = slugify(basenameWithoutExt(note.path))
    const clipMatch = clippingByName.get(noteName)
    if (clipMatch && !entry.derivedFrom.some((d) => d.slug === clipMatch.slug)) {
      entry.derivedFrom.push({
        title: clipMatch.title,
        slug: clipMatch.slug,
        type: "clipping",
        role: "clipping",
      })
      ensureEntry(clipMatch.slug).usedIn.push({
        title: note.title,
        slug: note.slug,
        type: note.type,
        role: note.type as LineageLink["role"],
      })
    }

    // 3. Match assets referenced in wikilinks (either as image embed ![[image.png]] or link [[file.pdf]])
    const wikilinks = parseWikilinks(note.rawContent)
    for (const link of wikilinks) {
      const target = link.target
      const targetKey = slugify(target)
      const matchedAsset = assetByName.get(targetKey) || assets.find((a) => slugify(a.relativePath) === targetKey)
      if (matchedAsset) {
        if (!entry.derivedFrom.some((d) => d.slug === matchedAsset.slug)) {
          entry.derivedFrom.push({
            title: matchedAsset.title,
            slug: matchedAsset.slug,
            type: "asset",
            role: "asset",
          })
        }
        const assetEntry = ensureEntry(matchedAsset.slug)
        if (!assetEntry.usedIn.some((u) => u.slug === note.slug)) {
          assetEntry.usedIn.push({
            title: note.title,
            slug: note.slug,
            type: note.type,
            role: note.type as LineageLink["role"],
          })
        }
      }
    }
  }

  return map
})

export function getLineage(slug: string): NoteLineage {
  return getLineageMap().get(slug) ?? { derivedFrom: [], usedIn: [] }
}
