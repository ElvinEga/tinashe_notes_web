import type { Metadata } from "next"
import { CollectionPage } from "@/components/collection-page"

export const metadata: Metadata = { title: "Synthesis" }

export default function SynthesisPage() {
  return (
    <CollectionPage
      type="synthesis"
      title="Synthesis"
      kicker="Wiki — Synthesis"
      description="Longer connections, comparisons, arguments, and original frameworks built from multiple sources."
    />
  )
}
