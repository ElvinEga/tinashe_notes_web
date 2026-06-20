import fs from "node:fs"
import path from "node:path"
import { cache } from "react"

import { getAllNotes, getClippings, getRawSources, getSlugMap, getVaultPath } from "@/lib/content"
import { getVaultAssets } from "@/lib/assets"
import { parseWikilinks, resolveWikilink } from "@/lib/obsidian"
import { getBacklinks } from "@/lib/backlinks"
import { getLineage } from "@/lib/lineage"

export type BrokenLinkItem = {
  noteTitle: string
  noteSlug: string
  target: string
  raw: string
}

export type OrphanItem = {
  title: string
  slug: string
  type: string
}

export type MissingMetadataItem = {
  title: string
  slug: string
  missing: string[]
}

export type DuplicateTitleItem = {
  title: string
  notes: { slug: string; path: string }[]
}

export type UnprocessedClippingItem = {
  title: string
  slug: string
  relativePath: string
}

export type UnreferencedAssetItem = {
  title: string
  slug: string
  relativePath: string
  kind: string
  size: number
}

export type LargeFileItem = {
  title: string
  path: string
  size: number
  kind: "note" | "asset" | "clipping" | "raw"
}

export type MaintenanceReport = {
  brokenLinks: BrokenLinkItem[]
  orphans: OrphanItem[]
  missingMetadata: MissingMetadataItem[]
  duplicateTitles: DuplicateTitleItem[]
  unprocessedClippings: UnprocessedClippingItem[]
  unreferencedAssets: UnreferencedAssetItem[]
  largeFiles: LargeFileItem[]
  summary: {
    totalNotes: number
    totalClippings: number
    totalRaw: number
    totalAssets: number
    warningsCount: number
  }
}

export const getMaintenanceReport = cache((): MaintenanceReport => {
  const notes = getAllNotes()
  const clippings = getClippings()
  const rawSources = getRawSources()
  const assets = getVaultAssets()
  const slugMap = getSlugMap()
  const vaultPath = getVaultPath()

  const brokenLinks: BrokenLinkItem[] = []
  const orphans: OrphanItem[] = []
  const missingMetadata: MissingMetadataItem[] = []
  const duplicateTitlesMap = new Map<string, { slug: string; path: string }[]>()
  const unprocessedClippings: UnprocessedClippingItem[] = []
  const unreferencedAssets: UnreferencedAssetItem[] = []
  const largeFiles: LargeFileItem[] = []

  // Helper: check if target is an asset name or path
  const assetNames = new Set(assets.map(a => a.title.toLowerCase()))
  const assetPaths = new Set(assets.map(a => a.relativePath.toLowerCase()))

  function isAssetTarget(target: string): boolean {
    const cleanTarget = target.trim().toLowerCase()
    return assetNames.has(cleanTarget) || assetPaths.has(cleanTarget)
  }

  // 1. Scan Wiki Notes for Broken Links, Missing Metadata, Orphans, Duplicates, and Large Sizes
  for (const note of notes) {
    // A. Broken Wikilinks
    const wikilinks = parseWikilinks(note.rawContent)
    for (const link of wikilinks) {
      const target = link.target
      if (!target) continue

      // Resolve wikilink
      const resolved = resolveWikilink(target, slugMap)
      if (!resolved && !isAssetTarget(target)) {
        // Double check: if it has an extension (like pdf/jpg) that might have been missed
        brokenLinks.push({
          noteTitle: note.title,
          noteSlug: note.slug,
          target,
          raw: link.raw,
        })
      }
    }

    // B. Orphans (exclude meta notes)
    if (note.type !== "meta") {
      const incoming = getBacklinks(note.slug)
      if (incoming.length === 0) {
        orphans.push({
          title: note.title,
          slug: note.slug,
          type: note.type,
        })
      }
    }

    // C. Missing Metadata
    const missing: string[] = []
    if (!note.frontmatter.title) missing.push("title")
    if (!note.frontmatter.description && !note.frontmatter.summary) missing.push("description")
    if (!note.tags || note.tags.length === 0) missing.push("tags")
    if (missing.length > 0) {
      missingMetadata.push({
        title: note.title,
        slug: note.slug,
        missing,
      })
    }

    // D. Duplicate Titles Map
    const titleKey = note.title.toLowerCase().trim()
    const list = duplicateTitlesMap.get(titleKey) ?? []
    list.push({ slug: note.slug, path: note.path })
    duplicateTitlesMap.set(titleKey, list)

    // E. Large Files (Note sizes in bytes)
    try {
      const absPath = path.join(vaultPath, note.path)
      if (fs.existsSync(absPath)) {
        const stat = fs.statSync(absPath)
        if (stat.size > 100_000) { // > 100KB for a markdown note is huge
          largeFiles.push({
            title: note.title,
            path: note.path,
            size: stat.size,
            kind: "note",
          })
        }
      }
    } catch {
      // ignore
    }
  }

  // Filter out non-duplicate titles
  const duplicateTitles: DuplicateTitleItem[] = []
  for (const [title, list] of duplicateTitlesMap.entries()) {
    if (list.length > 1) {
      // Find the proper capitalized title from list
      const actualTitle = notes.find(n => n.title.toLowerCase() === title)?.title ?? title
      duplicateTitles.push({
        title: actualTitle,
        notes: list,
      })
    }
  }

  // 2. Scan Clippings for unprocessed status and large sizes
  for (const clip of clippings) {
    if (clip.tags.length === 0) {
      unprocessedClippings.push({
        title: clip.title,
        slug: clip.slug,
        relativePath: clip.relativePath,
      })
    }

    // Check size
    try {
      const absPath = path.join(vaultPath, clip.path)
      if (fs.existsSync(absPath)) {
        const stat = fs.statSync(absPath)
        if (stat.size > 250_000) { // > 250KB for clipping
          largeFiles.push({
            title: clip.title,
            path: clip.path,
            size: stat.size,
            kind: "clipping",
          })
        }
      }
    } catch {
      // ignore
    }
  }

  // 3. Scan Raw Sources for large size
  for (const raw of rawSources) {
    try {
      const absPath = path.join(vaultPath, raw.path)
      if (fs.existsSync(absPath)) {
        const stat = fs.statSync(absPath)
        if (stat.size > 5_000_000) { // > 5MB for raw source
          largeFiles.push({
            title: raw.title,
            path: raw.path,
            size: stat.size,
            kind: "raw",
          })
        }
      }
    } catch {
      // ignore
    }
  }

  // 4. Scan Assets for unreferenced status and large sizes
  for (const asset of assets) {
    // Check if referenced in lineage
    const lineage = getLineage(asset.slug)
    if (lineage.usedIn.length === 0) {
      unreferencedAssets.push({
        title: asset.title,
        slug: asset.slug,
        relativePath: asset.relativePath,
        kind: asset.kind,
        size: asset.size ?? 0,
      })
    }

    // Check size
    if (asset.size && asset.size > 10_000_000) { // > 10MB
      largeFiles.push({
        title: asset.title,
        path: asset.path,
        size: asset.size,
        kind: "asset",
      })
    }
  }

  const warningsCount =
    brokenLinks.length +
    orphans.length +
    missingMetadata.length +
    duplicateTitles.length +
    unprocessedClippings.length +
    unreferencedAssets.length +
    largeFiles.length

  return {
    brokenLinks,
    orphans,
    missingMetadata,
    duplicateTitles,
    unprocessedClippings,
    unreferencedAssets,
    largeFiles,
    summary: {
      totalNotes: notes.length,
      totalClippings: clippings.length,
      totalRaw: rawSources.length,
      totalAssets: assets.length,
      warningsCount,
    },
  }
})
