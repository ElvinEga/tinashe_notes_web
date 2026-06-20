import type { Metadata } from "next"
import { CollectionPage } from "@/components/collection-page"

export const metadata: Metadata = { title: "Sources" }

export default function SourcesPage() {
  return (
    <CollectionPage
      type="source"
      title="Sources"
      kicker="Wiki — Sources"
      description="Polished source summaries generated from raw material, clippings, and research transcripts."
    />
  )
}
