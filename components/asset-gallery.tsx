"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import { Search, File, FileAudio, FileText, FileVideo } from "lucide-react"

import { Input } from "@/components/ui/input"
import { formatBytes } from "@/lib/utils"
import type { VaultAsset } from "@/lib/assets"

type AssetGalleryProps = {
  assets: VaultAsset[]
}

const KINDS = [
  { value: "all", label: "All" },
  { value: "image", label: "Images" },
  { value: "pdf", label: "PDFs" },
  { value: "audio", label: "Audio" },
  { value: "video", label: "Video" },
  { value: "file", label: "Other Files" },
]

export function AssetGallery({ assets }: AssetGalleryProps) {
  const [query, setQuery] = useState("")
  const [activeKind, setActiveKind] = useState("all")

  const filteredAssets = useMemo(() => {
    return assets.filter((asset) => {
      const matchesQuery =
        query.trim() === "" ||
        asset.title.toLowerCase().includes(query.toLowerCase()) ||
        asset.relativePath.toLowerCase().includes(query.toLowerCase())

      const matchesKind = activeKind === "all" || asset.kind === activeKind

      return matchesQuery && matchesKind
    })
  }, [assets, query, activeKind])

  return (
    <div className="mt-8 space-y-6">
      {/* Search & Filter bar */}
      <div className="flex flex-col gap-4 border-b border-rule pb-6 md:flex-row md:items-center md:justify-between">
        {/* Filter categories */}
        <nav className="flex flex-wrap gap-1" aria-label="Filter assets by category">
          {KINDS.map((k) => {
            const count = k.value === "all" 
              ? assets.length 
              : assets.filter((a) => a.kind === k.value).length

            if (count === 0 && k.value !== "all") return null

            const isActive = activeKind === k.value
            return (
              <button
                key={k.value}
                onClick={() => setActiveKind(k.value)}
                className={`label-meta flex items-center gap-1.5 px-3 py-1.5 transition-colors text-[0.68rem] tracking-wider rounded-sm ${
                  isActive
                    ? "bg-ink text-page font-semibold"
                    : "bg-surface-tint text-ink-quiet hover:text-rust hover:bg-surface-tint/80"
                }`}
              >
                <span>{k.label}</span>
                <span className={`font-mono text-[0.62rem] ${isActive ? "text-page/80" : "text-ink-faint"}`}>
                  ({count})
                </span>
              </button>
            )
          })}
        </nav>

        {/* Search Input */}
        <div className="relative w-full md:max-w-xs">
          <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-faint" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search attachments..."
            className="h-10 pl-10 rounded-sm border-rule bg-page font-mono text-xs text-ink placeholder:text-ink-faint"
            aria-label="Search attachments"
          />
        </div>
      </div>

      {/* Grid count & summary */}
      <div className="flex justify-between items-baseline font-mono text-[0.68rem] text-ink-faint">
        <span>Showing {filteredAssets.length} of {assets.length} items</span>
        {activeKind !== "all" || query ? (
          <button 
            onClick={() => { setQuery(""); setActiveKind("all"); }}
            className="text-rust hover:underline underline-offset-2"
          >
            Clear filters
          </button>
        ) : null}
      </div>

      {/* Grid container */}
      <div className="grid gap-px border border-rule bg-rule sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredAssets.map((asset) => (
          <AssetCard key={asset.slug} asset={asset} />
        ))}
      </div>

      {/* Empty State */}
      {!filteredAssets.length ? (
        <div className="border border-rule bg-surface-tint p-8 text-center">
          <p className="font-display text-lg text-ink">No attachments found</p>
          <p className="mt-2 text-xs text-ink-quiet">Try matching different file names, types, or clear active filters.</p>
        </div>
      ) : null}
    </div>
  )
}

function AssetCard({ asset }: { asset: VaultAsset }) {
  return (
    <Link href={asset.slug} className="group flex flex-col justify-between bg-page p-4 transition-colors hover:bg-surface-tint">
      <div>
        <div className="flex aspect-[4/3] items-center justify-center border border-rule bg-card relative overflow-hidden">
          {asset.kind === "image" && asset.publicPath ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={asset.publicPath} alt={asset.title} className="h-full w-full object-contain p-1" loading="lazy" />
          ) : (
            <AssetIcon asset={asset} />
          )}
        </div>
        <div className="mt-4">
          <p className="line-clamp-2 font-display text-lg leading-tight text-ink transition-colors group-hover:text-rust">
            {asset.title}
          </p>
          <p className="label-mono mt-2 line-clamp-1 text-[0.66rem] text-ink-faint">
            {asset.relativePath}
          </p>
        </div>
      </div>
      <div className="mt-4 pt-3 border-t border-dashed border-rule flex items-center justify-between font-mono text-[0.64rem] text-ink-faint">
        <span className="label-meta tracking-normal text-[0.6rem] text-rust uppercase">
          {asset.kind}
        </span>
        <span>{formatBytes(asset.size)}</span>
      </div>
    </Link>
  )
}

function AssetIcon({ asset }: { asset: VaultAsset }) {
  const className = "size-10 text-ink-faint"
  if (asset.kind === "pdf") return <FileText className={className} />
  if (asset.kind === "audio") return <FileAudio className={className} />
  if (asset.kind === "video") return <FileVideo className={className} />
  return <File className={className} />
}
