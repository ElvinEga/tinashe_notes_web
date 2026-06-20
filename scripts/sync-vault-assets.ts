import fs from "node:fs"
import path from "node:path"

const MAX_ASSET_BYTES = 100_000_000 // 100MB

function slugify(value: string): string {
  return (
    value
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/['’]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "untitled"
  )
}

function safePublicRelative(relativePath: string): string {
  const parts = relativePath.split(/[\\/]+/).filter(Boolean)
  const file = parts.pop() ?? "asset"
  const extension = path.extname(file).toLowerCase()
  const base = path.basename(file, extension)
  return [...parts.map(slugify), `${slugify(base)}${extension}`].join("/")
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

function main() {
  const vaultPath = path.resolve(
    process.cwd(),
    process.env.OBSIDIAN_VAULT_PATH ?? "../tinashe_notes"
  )
  const assetsSrc = path.join(vaultPath, "raw", "assets")
  const publicDest = path.join(process.cwd(), "public", "vault-assets")

  console.log(`[sync:assets] Source vault path: ${vaultPath}`)
  console.log(`[sync:assets] Source assets path: ${assetsSrc}`)
  console.log(`[sync:assets] Public destination: ${publicDest}`)

  if (!fs.existsSync(assetsSrc)) {
    console.warn(`[sync:assets] WARNING: Source assets directory does not exist: ${assetsSrc}`)
    return
  }

  const files = walkFiles(assetsSrc)
  console.log(`[sync:assets] Found ${files.length} candidate assets in vault.`)

  let copiedCount = 0
  let skippedCount = 0

  for (const absolutePath of files) {
    const relativeFromAssets = path.relative(assetsSrc, absolutePath)

    try {
      const stat = fs.statSync(absolutePath)
      if (stat.size > MAX_ASSET_BYTES) {
        console.warn(`[sync:assets] Skip too large file: ${relativeFromAssets} (${(stat.size / 1000000).toFixed(1)} MB)`)
        skippedCount++
        continue
      }

      const safeRelative = safePublicRelative(relativeFromAssets)
      const destination = path.join(publicDest, safeRelative)

      fs.mkdirSync(path.dirname(destination), { recursive: true })
      
      // Only copy if it doesn't exist or is modified/larger
      let shouldCopy = true
      if (fs.existsSync(destination)) {
        const destStat = fs.statSync(destination)
        if (destStat.size === stat.size && destStat.mtimeMs >= stat.mtimeMs) {
          shouldCopy = false
        }
      }

      if (shouldCopy) {
        fs.copyFileSync(absolutePath, destination)
        copiedCount++
      } else {
        skippedCount++
      }
    } catch (err) {
      console.error(`[sync:assets] Error copying ${relativeFromAssets}:`, err)
    }
  }

  console.log(`[sync:assets] Complete. Copied ${copiedCount} files. Skipped/up-to-date: ${skippedCount} files.`)
}

main()
