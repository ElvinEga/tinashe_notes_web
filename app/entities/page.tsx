import type { Metadata } from "next"
import { CollectionPage } from "@/components/collection-page"

export const metadata: Metadata = { title: "Entities" }

export default function EntitiesPage() {
  return (
    <CollectionPage
      type="entity"
      title="Entities"
      kicker="Wiki — Entities"
      description="People, tools, projects, organizations, and named references that appear across the vault."
    />
  )
}
