import { notFound } from "next/navigation"
import Link from "next/link"
import { File, FileAudio, FileText, FileVideo } from "lucide-react"

import { archivePagesEnabled } from "@/lib/content"
import { formatBytes, getVaultAssetBySlug, getVaultAssets, type VaultAsset } from "@/lib/assets"
import { getLineage } from "@/lib/lineage"
import { SourceLineage } from "@/components/source-lineage"

export function generateStaticParams() {
  return getVaultAssets().map((asset) => ({ slug: asset.slug.replace(/^\/assets\//, "").split("/") }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params
  const asset = getVaultAssetBySlug(`/assets/${slug.join("/")}`)
  return { title: asset?.title ?? "Asset" }
}

export default async function AssetDetailPage({ params }: { params: Promise<{ slug: string[] }> }) {
  if (!archivePagesEnabled()) notFound()
  const { slug } = await params
  const fullSlug = `/assets/${slug.join("/")}`
  const asset = getVaultAssetBySlug(fullSlug)
  if (!asset) notFound()

  const lineage = getLineage(fullSlug)

  return (
    <main className="mx-auto max-w-6xl px-5 py-fluid-md sm:px-8 lg:px-12">
      <Link href="/assets" className="nav-link">Back to assets</Link>
      <header className="mt-8 border-y border-rule py-6">
        <p className="label-meta text-rust">Vault asset</p>
        <h1 className="mt-3 break-words font-display text-section leading-none tracking-tight text-ink">{asset.title}</h1>
      </header>

      <section className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="flex min-h-[22rem] items-center justify-center border border-rule bg-card p-4">
          {asset.kind === "image" && asset.publicPath ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={asset.publicPath} alt={asset.title} className="max-h-[70vh] max-w-full object-contain" />
          ) : asset.kind === "video" && asset.publicPath ? (
            <video src={asset.publicPath} controls className="max-h-[70vh] max-w-full" />
          ) : asset.kind === "audio" && asset.publicPath ? (
            <audio src={asset.publicPath} controls className="w-full" />
          ) : asset.kind === "pdf" && asset.publicPath ? (
            <div className="text-center"><FileText className="mx-auto size-12 text-ink-faint" /><a href={asset.publicPath} className="mt-4 inline-block text-rust underline underline-offset-4">Open PDF</a></div>
          ) : (
            <AssetIcon asset={asset} />
          )}
        </div>

        <dl className="h-fit border-y border-rule py-4">
          <Meta label="Relative path" value={asset.relativePath} />
          <Meta label="Kind" value={asset.kind} />
          <Meta label="Type" value={asset.mimeType ?? asset.extension} />
          <Meta label="Size" value={formatBytes(asset.size)} />
          {asset.modified ? <Meta label="Modified" value={asset.modified} /> : null}
          {asset.publicPath ? <Meta label="Public path" value={asset.publicPath} /> : null}
          {process.env.NODE_ENV !== "production" ? <Meta label="Vault path" value={asset.path} /> : null}
        </dl>
      </section>

      <SourceLineage lineage={lineage} />
    </main>
  )
}

function Meta({ label, value }: { label: string; value: string }) {
  return <div className="border-b border-rule py-3 last:border-b-0"><dt className="label-meta text-[0.64rem] text-ink-faint">{label}</dt><dd className="mt-1 break-words font-mono text-xs text-ink">{value}</dd></div>
}

function AssetIcon({ asset }: { asset: VaultAsset }) {
  const className = "size-12 text-ink-faint"
  if (asset.kind === "pdf") return <FileText className={className} />
  if (asset.kind === "audio") return <FileAudio className={className} />
  if (asset.kind === "video") return <FileVideo className={className} />
  return <File className={className} />
}
