"use client"

import { useSearchParams } from "next/navigation"

import { SearchClient } from "@/components/search-client"
import type { SearchDocument } from "@/lib/search"

export function SearchQueryClient({ documents }: { documents: SearchDocument[] }) {
  const searchParams = useSearchParams()

  return (
    <SearchClient
      documents={documents}
      initialQuery={searchParams.get("q") ?? ""}
    />
  )
}
