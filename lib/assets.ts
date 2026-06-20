import fs from "node:fs"
import path from "node:path"
import { cache } from "react"

import { archivePagesEnabled, getVaultPath } from "@/lib/content"
import { pathToSlug, slugify } from "@/lib/slug"

export type VaultAsset = {
  title: string
  slug: string
  path: string
  relativePath: string
  publicPath?: string
  extension: string
  mimeType?: string
  size?: number
  modified?: string
  kind: "image" | "pdf" | "audio" | "video" | "file"
}

const IMAGE_EXTENSIONS = new Set(["png", "jpg", "jpeg", "webp", "gif", "svg", "avif"])
const AUDIO_EXTENSIONS = new Set(["mp3", "wav", "m4a", "ogg"])
const VIDEO_EXTENSIONS = new Set(["mp4", "mov", "webm", "m4v"])
const MAX_ASSET_BYTES = 100_000_000

function isUnsafeName(name: string): boolean {
  return name.startsWith(".") || name === "node_modules" || name === "cache" || name === "tmp" || name === "temp"
}

function walkFiles(dir: string, root = dir): string[] {
  if (!fs.existsSync(dir)) return []

  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (isUnsafeName(entry.name)) return []
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) return walkFiles(fullPath, root)
    return entry.isFile() ? [fullPath] : []
  })
}

function kindFor(extension: string): VaultAsset["kind"] {
  if (IMAGE_EXTENSIONS.has(extension)) return "image"
  if (extension === "pdf") return "pdf"
  if (AUDIO_EXTENSIONS.has(extension)) return "audio"
  if (VIDEO_EXTENSIONS.has(extension)) return "video"
  return "file"
}

function mimeFor(extension: string): string | undefined {
  const map: Record<string, string> = {
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    webp: "image/webp",
    gif: "image/gif",
    svg: "image/svg+xml",
    pdf: "application/pdf",
    mp3: "audio/mpeg",
    wav: "audio/wav",
    m4a: "audio/mp4",
    mp4: "video/mp4",
    webm: "video/webm",
  }
  return map[extension]
}

function safePublicRelative(relativePath: string): string {
  const parts = relativePath.split(/[\\/]+/).filter(Boolean)
  const file = parts.pop() ?? "asset"
  const extension = path.extname(file).toLowerCase()
  const base = path.basename(file, extension)
  return [...parts.map(slugify), `${slugify(base)}${extension}`].join("/")
}

function copyToPublic(absolutePath: string, relativePath: string): string | undefined {
  try {
    const safeRelative = safePublicRelative(relativePath)
    const destination = path.join(/*turbopackIgnore: true*/ process.cwd(), "public", "vault-assets", safeRelative)
    fs.mkdirSync(path.dirname(destination), { recursive: true })
    if (!fs.existsSync(destination)) fs.copyFileSync(absolutePath, destination)
    return `/vault-assets/${safeRelative.split(path.sep).join("/")}`
  } catch {
    return undefined
  }
}

export const getVaultAssets = cache((): VaultAsset[] => {
  if (!archivePagesEnabled()) return []

  const vaultPath = getVaultPath()
  const assetsPath = path.join(vaultPath, "raw", "assets")
  if (!fs.existsSync(assetsPath)) return []

  return walkFiles(assetsPath)
    .flatMap((absolutePath): VaultAsset[] => {
      const relativeFromAssets = path.relative(assetsPath, absolutePath)
      const relativePath = relativeFromAssets.split(path.sep).join("/")

      try {
        const stat = fs.statSync(absolutePath)
        if (stat.size > MAX_ASSET_BYTES) return []
        const extension = path.extname(absolutePath).toLowerCase().replace(/^\./, "") || "file"
        const kind = kindFor(extension)
        const publicPath = copyToPublic(absolutePath, relativeFromAssets)

        return [
          {
            title: path.basename(absolutePath),
            slug: pathToSlug(path.join("assets", relativeFromAssets)),
            path: path.join("raw", "assets", relativeFromAssets).split(path.sep).join("/"),
            relativePath,
            publicPath,
            extension,
            mimeType: mimeFor(extension),
            size: stat.size,
            modified: stat.mtime.toISOString().slice(0, 10),
            kind,
          },
        ]
      } catch {
        return []
      }
    })
    .sort((a, b) => a.relativePath.localeCompare(b.relativePath))
})

export function getVaultAssetBySlug(slug: string): VaultAsset | undefined {
  const normalized = slug.startsWith("/") ? slug : `/${slug}`
  return getVaultAssets().find((asset) => asset.slug === normalized)
}

export function formatBytes(bytes?: number): string {
  if (bytes === undefined) return "Unknown size"
  const units = ["B", "KB", "MB", "GB"]
  let value = bytes
  let unit = 0
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024
    unit += 1
  }
  return `${value >= 10 || unit === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[unit]}`
}
