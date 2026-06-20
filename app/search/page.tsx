import { Suspense } from "react"

import { SearchQueryClient } from "@/components/search-query-client"
import { getSearchDocuments } from "@/lib/search"

export const metadata = { title: "Search" }

export default function SearchPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-12 md:px-10 lg:px-12">
      <div className="mb-8 max-w-2xl">
        <h1 className="text-4xl font-semibold tracking-tight">Search</h1>
        <p className="mt-3 text-muted-foreground">
          Search wiki notes, raw source files, clippings, and asset metadata from the
          vault.
        </p>
      </div>
      <Suspense fallback={<SearchFallback />}>
        <SearchQueryClient documents={getSearchDocuments()} />
      </Suspense>
    </div>
  )
}

function SearchFallback() {
  return (
    <div className="space-y-5">
      <div className="h-12 rounded-xl border bg-card" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="h-40 rounded-xl border bg-card" />
        ))}
      </div>
    </div>
  )
}
