import { archivePagesEnabled } from "@/lib/content"
import { getVaultAssets } from "@/lib/assets"
import { AssetGallery } from "@/components/asset-gallery"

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

      <AssetGallery assets={assets} />
    </main>
  )
}

function ArchiveDisabled({ title }: { title: string }) {
  return (
    <main className="mx-auto max-w-3xl px-5 py-fluid-md sm:px-8">
      <p className="label-meta text-rust">Archive disabled</p>
      <h1 className="mt-3 font-display text-section text-ink">{title}</h1>
      <p className="mt-4 text-ink-quiet">Set ENABLE_ARCHIVE_PAGES=true to browse vault assets.</p>
    </main>
  )
}
