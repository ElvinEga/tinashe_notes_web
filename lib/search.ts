import { getVaultAssets } from "@/lib/assets"
import { getAllNotes, getClippings, getRawSources } from "@/lib/content"

export type SearchResultType =
  | "concept"
  | "entity"
  | "source"
  | "synthesis"
  | "raw"
  | "clipping"
  | "asset"

export type SearchDocument = {
  id: string
  title: string
  slug: string
  type: SearchResultType
  description: string
  tags: string[]
  aliases: string[]
  text: string
}

export function plainText(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!??\[\[([^\]|#]+)(?:#[^\]|]+)?(?:\|([^\]]+))?\]\]/g, "$2 $1")
    .replace(/\[[^\]]+\]\([^)]+\)/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#>*_`~|\-[\](){}]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

export function getSearchDocuments(): SearchDocument[] {
  const wiki = getAllNotes()
    .filter((note) => note.type !== "meta")
    .map((note) => ({
      id: note.slug,
      title: note.title,
      slug: note.slug,
      type: note.type as SearchResultType,
      description: note.description ?? "",
      tags: note.tags,
      aliases: note.aliases,
      text: plainText(note.rawContent),
    }))

  const raw = getRawSources().map((item) => ({
    id: item.slug,
    title: item.title,
    slug: item.slug,
    type: "raw" as const,
    description: item.excerpt ?? item.relativePath,
    tags: [item.extension],
    aliases: [item.relativePath],
    text: plainText(item.rawContent ?? `${item.relativePath} ${item.extension}`),
  }))

  const clippings = getClippings().map((clip) => ({
    id: clip.slug,
    title: clip.title,
    slug: clip.slug,
    type: "clipping" as const,
    description: clip.description ?? clip.excerpt ?? clip.relativePath,
    tags: clip.tags,
    aliases: [clip.relativePath, clip.sourceUrl ?? ""].filter(Boolean),
    text: plainText(`${clip.rawContent} ${clip.sourceUrl ?? ""} ${clip.author ?? ""}`),
  }))

  const assets = getVaultAssets().map((asset) => ({
    id: asset.slug,
    title: asset.title,
    slug: asset.slug,
    type: "asset" as const,
    description: `${asset.kind} / ${asset.relativePath}`,
    tags: [asset.kind, asset.extension],
    aliases: [asset.relativePath, asset.publicPath ?? ""].filter(Boolean),
    text: `${asset.title} ${asset.relativePath} ${asset.kind} ${asset.extension} ${asset.mimeType ?? ""}`,
  }))

  return [...wiki, ...raw, ...clippings, ...assets]
}
