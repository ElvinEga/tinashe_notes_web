import fs from "node:fs"
import path from "node:path"
import matter from "gray-matter"
import { cache } from "react"

import { lookupKey, pathToSlug, slugify } from "@/lib/slug"

export type NoteType = "concept" | "entity" | "source" | "synthesis" | "meta"
export type WikiNote = {
  title: string
  slug: string
  path: string
  type: NoteType
  description?: string
  tags: string[]
  aliases: string[]
  created?: string
  updated?: string
  rawContent: string
  frontmatter: Record<string, unknown>
}
export type Note = WikiNote

export type RawSource = {
  title: string
  slug: string
  path: string
  relativePath: string
  extension: string
  size?: number
  modified?: string
  excerpt?: string
  rawContent?: string
}

export type Clipping = {
  title: string
  slug: string
  path: string
  relativePath: string
  sourceUrl?: string
  author?: string | string[]
  published?: string
  created?: string
  description?: string
  tags: string[]
  excerpt?: string
  rawContent: string
  frontmatter: Record<string, unknown>
}

const DIR_TO_TYPE: Record<string, NoteType> = {
  concepts: "concept",
  entities: "entity",
  sources: "source",
  synthesis: "synthesis",
  meta: "meta",
}

const SAFE_TEXT_EXTENSIONS = new Set([
  ".md",
  ".mdx",
  ".txt",
  ".json",
  ".csv",
  ".tsv",
  ".xml",
  ".html",
  ".htm",
  ".yaml",
  ".yml",
  ".log",
])
const MAX_TEXT_READ_BYTES = 1_000_000
const MAX_LISTED_FILE_BYTES = 50_000_000

export function getVaultPath(): string {
  return path.resolve(/*turbopackIgnore: true*/ process.cwd(), process.env.OBSIDIAN_VAULT_PATH ?? "../tinashe_notes")
}

export function archivePagesEnabled(): boolean {
  if (process.env.ENABLE_ARCHIVE_PAGES !== undefined) {
    return process.env.ENABLE_ARCHIVE_PAGES === "true"
  }

  return process.env.NODE_ENV !== "production"
}

function warn(message: string) {
  if (process.env.NODE_ENV !== "production") console.warn(`[content] ${message}`)
}

function asString(value: unknown): string | undefined {
  if (typeof value === "string" && value.trim()) return value.trim()
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  if (typeof value === "number") return String(value)
  return undefined
}

function asStringArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(asString).filter(Boolean) as string[]
  if (typeof value === "string") return value.split(/[#,]/).map((item) => item.trim()).filter(Boolean)
  return []
}

function asAuthor(value: unknown): string | string[] | undefined {
  if (Array.isArray(value)) return value.map(asString).filter(Boolean) as string[]
  return asString(value)
}

function noteTypeFromRelative(relativePath: string): NoteType | undefined {
  const parts = relativePath.split(path.sep)
  return parts[0] === "wiki" ? DIR_TO_TYPE[parts[1] ?? ""] : undefined
}

function isUnsafeName(name: string): boolean {
  return (
    name.startsWith(".") ||
    name === "node_modules" ||
    name === "cache" ||
    name === "tmp" ||
    name === "temp"
  )
}

function isDeniedPath(relativePath: string): boolean {
  const normalized = relativePath.split(path.sep).join("/")
  const parts = normalized.split("/")
  return (
    parts.some(isUnsafeName) ||
    /(^|\/)\.env(\.|$)/.test(normalized) ||
    normalized.includes("/.git/") ||
    normalized.includes("/.obsidian/") ||
    normalized.endsWith(".DS_Store")
  )
}

function walkFiles(dir: string, root = dir): string[] {
  if (!fs.existsSync(dir)) return []

  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (isUnsafeName(entry.name)) return []

    const fullPath = path.join(dir, entry.name)
    const relativePath = path.relative(root, fullPath)
    if (isDeniedPath(relativePath)) return []
    if (entry.isDirectory()) return walkFiles(fullPath, root)
    return entry.isFile() ? [fullPath] : []
  })
}

function walkMarkdown(dir: string): string[] {
  return walkFiles(dir).filter((file) => /\.mdx?$/i.test(file))
}

function excerptFrom(content: string, limit = 180): string {
  return content
    .replace(/```[\s\S]*?```/g, "")
    .replace(/!??\[\[([^\]|#]+)(?:#[^\]|]+)?(?:\|([^\]]+))?\]\]/g, "$2$1")
    .replace(/[#>*_`\-[\](){}]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, limit)
}

function parseMarkdownFile(file: string, relativePath: string) {
  try {
    const result = matter(file)
    return { data: result.data as Record<string, unknown>, content: result.content }
  } catch (error) {
    warn(`Malformed frontmatter in ${relativePath}; rendering with fallback metadata: ${error instanceof Error ? error.message : "unknown error"}`)
    return { data: {}, content: file.replace(/^---[\s\S]*?(?:\n---\n|$)/, "") }
  }
}

function readTextFile(absolutePath: string, stat: fs.Stats): string | undefined {
  if (stat.size > MAX_TEXT_READ_BYTES) return undefined
  const extension = path.extname(absolutePath).toLowerCase()
  if (!SAFE_TEXT_EXTENSIONS.has(extension)) return undefined
  return fs.readFileSync(absolutePath, "utf8")
}

function displayTitleFromPath(absolutePath: string): string {
  return path.basename(absolutePath, path.extname(absolutePath)).replace(/[-_]+/g, " ")
}

function isoModified(stat: fs.Stats): string {
  return stat.mtime.toISOString().slice(0, 10)
}

export const getAllNotes = cache((): WikiNote[] => {
  const vaultPath = getVaultPath()
  const wikiPath = path.join(vaultPath, "wiki")
  if (!fs.existsSync(wikiPath)) {
    warn("Vault wiki folder not found at configured path.")
    return []
  }

  return walkMarkdown(wikiPath)
    .flatMap((absolutePath): WikiNote[] => {
      const relativePath = path.relative(vaultPath, absolutePath)
      const type = noteTypeFromRelative(relativePath)
      if (!type) return []

      try {
        const file = fs.readFileSync(absolutePath, "utf8")
        const parsed = parseMarkdownFile(file, relativePath)
        const frontmatter = parsed.data
        if (frontmatter.publish === false) return []
        const title = asString(frontmatter.title) ?? displayTitleFromPath(absolutePath)

        return [
          {
            title,
            slug: pathToSlug(relativePath),
            path: relativePath.split(path.sep).join("/"),
            type,
            description: asString(frontmatter.description) ?? asString(frontmatter.summary) ?? excerptFrom(parsed.content),
            tags: asStringArray(frontmatter.tags),
            aliases: asStringArray(frontmatter.aliases),
            created: asString(frontmatter.created) ?? asString(frontmatter.date),
            updated: asString(frontmatter.updated) ?? asString(frontmatter.date),
            rawContent: parsed.content,
            frontmatter,
          },
        ]
      } catch (error) {
        warn(`Could not read ${relativePath}: ${error instanceof Error ? error.message : "unknown error"}`)
        return []
      }
    })
    .sort((a, b) => a.title.localeCompare(b.title))
})

export const getRawSources = cache((): RawSource[] => {
  if (!archivePagesEnabled()) return []

  const vaultPath = getVaultPath()
  const rawPath = path.join(vaultPath, "raw")
  if (!fs.existsSync(rawPath)) return []

  return walkFiles(rawPath)
    .flatMap((absolutePath): RawSource[] => {
      const relativeFromRaw = path.relative(rawPath, absolutePath)
      const relativePath = path.join("raw", relativeFromRaw)
      if (isDeniedPath(relativePath)) return []

      try {
        const stat = fs.statSync(absolutePath)
        if (stat.size > MAX_LISTED_FILE_BYTES) return []
        const rawContent = readTextFile(absolutePath, stat)
        const extension = path.extname(absolutePath).toLowerCase().replace(/^\./, "") || "file"
        return [
          {
            title: displayTitleFromPath(absolutePath),
            slug: pathToSlug(relativePath),
            path: relativePath.split(path.sep).join("/"),
            relativePath: relativeFromRaw.split(path.sep).join("/"),
            extension,
            size: stat.size,
            modified: isoModified(stat),
            excerpt: rawContent ? excerptFrom(rawContent, 220) : undefined,
            rawContent,
          },
        ]
      } catch (error) {
        warn(`Could not read raw file ${relativePath}: ${error instanceof Error ? error.message : "unknown error"}`)
        return []
      }
    })
    .sort((a, b) => a.relativePath.localeCompare(b.relativePath))
})

export const getClippings = cache((): Clipping[] => {
  if (!archivePagesEnabled()) return []

  const vaultPath = getVaultPath()
  const clippingsPath = path.join(vaultPath, "Clippings")
  if (!fs.existsSync(clippingsPath)) return []

  return walkMarkdown(clippingsPath)
    .flatMap((absolutePath): Clipping[] => {
      const relativeFromClippings = path.relative(clippingsPath, absolutePath)
      const relativePath = path.join("Clippings", relativeFromClippings)
      if (isDeniedPath(relativePath)) return []

      try {
        const stat = fs.statSync(absolutePath)
        const file = fs.readFileSync(absolutePath, "utf8")
        const parsed = parseMarkdownFile(file, relativePath)
        const frontmatter = parsed.data
        const title = asString(frontmatter.title) ?? asString(frontmatter.name) ?? displayTitleFromPath(absolutePath)
        const sourceUrl = asString(frontmatter.url) ?? asString(frontmatter.source) ?? asString(frontmatter.sourceUrl)
        const description = asString(frontmatter.description) ?? asString(frontmatter.summary)

        return [
          {
            title,
            slug: pathToSlug(relativePath),
            path: relativePath.split(path.sep).join("/"),
            relativePath: relativeFromClippings.split(path.sep).join("/"),
            sourceUrl,
            author: asAuthor(frontmatter.author) ?? asAuthor(frontmatter.byline),
            published: asString(frontmatter.published) ?? asString(frontmatter.date),
            created: asString(frontmatter.created) ?? isoModified(stat),
            description,
            tags: asStringArray(frontmatter.tags),
            excerpt: description ?? excerptFrom(parsed.content, 220),
            rawContent: parsed.content,
            frontmatter,
          },
        ]
      } catch (error) {
        warn(`Could not read clipping ${relativePath}: ${error instanceof Error ? error.message : "unknown error"}`)
        return []
      }
    })
    .sort((a, b) => (b.created ?? "").localeCompare(a.created ?? "") || a.title.localeCompare(b.title))
})

export const getSlugMap = cache((): Map<string, string> => {
  const map = new Map<string, string>()
  for (const note of getAllNotes()) {
    const filename = path.basename(note.path, path.extname(note.path))
    for (const key of [filename, note.title, note.slug.replace(/^\/wiki\//, ""), ...note.aliases]) {
      map.set(lookupKey(key), note.slug)
      map.set(slugify(key), note.slug)
    }
  }
  return map
})

export function getNoteBySlug(slug: string): WikiNote | undefined {
  const normalized = slug.startsWith("/") ? slug : `/${slug}`
  return getAllNotes().find((note) => note.slug === normalized)
}
export function getNotesByType(type: NoteType): WikiNote[] {
  return getAllNotes().filter((note) => note.type === type)
}
export function getRecentNotes(limit = 6): WikiNote[] {
  return [...getAllNotes()]
    .sort((a, b) => (b.updated ?? b.created ?? "").localeCompare(a.updated ?? a.created ?? ""))
    .slice(0, limit)
}
export function getRelatedNotes(note: WikiNote, limit = 4): WikiNote[] {
  const tags = new Set(note.tags)
  return getAllNotes()
    .filter((candidate) => candidate.slug !== note.slug)
    .map((candidate) => ({
      candidate,
      score: candidate.tags.filter((tag) => tags.has(tag)).length + (candidate.type === note.type ? 0.25 : 0),
    }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.candidate.title.localeCompare(b.candidate.title))
    .slice(0, limit)
    .map((item) => item.candidate)
}
export function getRawSourceBySlug(slug: string): RawSource | undefined {
  const normalized = slug.startsWith("/") ? slug : `/${slug}`
  return getRawSources().find((item) => item.slug === normalized)
}
export function getClippingBySlug(slug: string): Clipping | undefined {
  const normalized = slug.startsWith("/") ? slug : `/${slug}`
  return getClippings().find((item) => item.slug === normalized)
}
