import type { Metadata } from "next"
import { CollectionPage } from "@/components/collection-page"

export const metadata: Metadata = { title: "Concepts" }

export default function ConceptsPage() {
  return (
    <CollectionPage
      type="concept"
      title="Concepts"
      kicker="Wiki — Concepts"
      description="Core ideas, frameworks, theories, and recurring mental models drawn from reading and research."
    />
  )
}
