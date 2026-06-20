import Link from "next/link"
import { File, FileAudio, FileText, FileVideo } from "lucide-react"

import { archivePagesEnabled } from "@/lib/content"
import { formatBytes, getVaultAssets, type VaultAsset } from "@/lib/assets"

export const metadata = { title: "Assets" }

export default function AssetsPage() {
  if (!archivePagesEnabled()) return <ArchiveDisabled title="Assets" />

  const assets = getVaultAssets()

  return (
    <main className="mx-auto max-w-7xl px-5 py-fluid-md sm:px-8 lg:px-12">
      <header className="max-w-3xl">
        <p className="label-meta text-rust">Attachment gallery</p>
        <h1 className="mt-3 font-display text-section leading-none tracking-tight text-ink">Assets</h1>
        <p className="mt-5 text-[1.05rem] leading-relaxed text-ink-quiet">
          Images, attachments, diagrams, PDFs, and media files saved with the vault.
        </p>
      </header>

      <div className="mt-10 grid gap-px border border-rule bg-rule sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {assets.map((asset) => <AssetCard key={asset.slug} asset={asset} />)}
      </div>

      {!assets.length ? <p className="mt-8 border border-rule bg-surface-tint p-5 text-ink-quiet">No assets are available.</p> : null}
    </main>
  )
}

function AssetCard({ asset }: { asset: VaultAsset }) {
  return (
    <Link href={asset.slug} className="group bg-page p-4 transition-colors hover:bg-surface-tint">
      <div className="flex aspect-[4/3] items-center justify-center border border-rule bg-card">
        {asset.kind === "image" && asset.publicPath ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={asset.publicPath} alt={asset.title} className="h-full w-full object-contain" loading="lazy" />
        ) : (
          <AssetIcon asset={asset} />
        )}
      </div>
      <div className="mt-4">
        <p className="line-clamp-2 font-display text-lg leading-tight text-ink transition-colors group-hover:text-rust">{asset.title}</p>
        <p className="label-mono mt-2 line-clamp-1 text-[0.66rem] text-ink-faint">{asset.relativePath}</p>
        <p className="label-meta mt-3 text-[0.64rem] text-ink-faint">{asset.kind} / {formatBytes(asset.size)}</p>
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

function ArchiveDisabled({ title }: { title: string }) {
  return <main className="mx-auto max-w-3xl px-5 py-fluid-md sm:px-8"><p className="label-meta text-rust">Archive disabled</p><h1 className="mt-3 font-display text-section text-ink">{title}</h1><p className="mt-4 text-ink-quiet">Set ENABLE_ARCHIVE_PAGES=true to browse vault assets.</p></main>
}
