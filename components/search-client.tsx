"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import MiniSearch from "minisearch"

import { Input } from "@/components/ui/input"
import type { SearchDocument } from "@/lib/search"

type SearchClientProps = {
  documents: SearchDocument[]
  compact?: boolean
  initialQuery?: string
}

const typeLabels: Record<SearchDocument["type"], string> = {
  concept: "Concept",
  entity: "Entity",
  source: "Source",
  synthesis: "Synthesis",
  raw: "Raw",
  clipping: "Clipping",
  asset: "Asset",
}

export function SearchClient({
  documents,
  compact = false,
  initialQuery = "",
}: SearchClientProps) {
  const [query, setQuery] = useState(initialQuery)

  const search = useMemo(() => {
    const mini = new MiniSearch<SearchDocument>({
      fields: ["title", "description", "tags", "aliases", "text"],
      storeFields: ["title", "slug", "type", "description", "tags"],
      searchOptions: {
        boost: { title: 3, tags: 2, aliases: 2 },
        fuzzy: 0.2,
        prefix: true,
      },
    })

    mini.addAll(documents)
    return mini
  }, [documents])

  const trimmedQuery = query.trim()
  const results = trimmedQuery
    ? search.search(trimmedQuery).slice(0, compact ? 5 : 30)
    : documents.slice(0, compact ? 4 : 18).map((doc) => ({ ...doc, score: 0 }))

  return (
    <div className="space-y-5">
      <Input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search wiki notes, raw files, clippings, and assets"
        aria-label="Search vault"
        className="h-12 rounded-sm border-rule bg-page font-serif text-base text-ink placeholder:text-ink-faint"
        autoFocus={!compact}
      />

      <div className={compact ? "grid gap-2" : "grid gap-px border border-rule bg-rule sm:grid-cols-2 xl:grid-cols-3"}>
        {results.map((result) => {
          const item = {
            title: String(result.title),
            slug: String(result.slug),
            type: result.type as SearchDocument["type"],
            description: String(result.description ?? ""),
            tags: (result.tags ?? []) as string[],
          }

          return compact ? (
            <Link key={item.slug} href={item.slug} className="group border border-rule bg-page p-3 text-sm transition-colors hover:bg-surface-tint">
              <div className="font-semibold text-ink group-hover:text-rust">{item.title}</div>
              <div className="mt-1 flex items-center gap-2 text-xs text-ink-quiet"><span className="label-meta text-[0.6rem] text-rust">{typeLabels[item.type]}</span><span className="line-clamp-1">{item.description}</span></div>
            </Link>
          ) : (
            <Link key={item.slug} href={item.slug} className="group bg-page p-5 transition-colors hover:bg-surface-tint">
              <div className="mb-4 flex items-center justify-between gap-4">
                <span className="label-meta text-[0.64rem] text-rust">{typeLabels[item.type]}</span>
                <ArrowRight className="size-3.5 text-ink-faint group-hover:text-rust" />
              </div>
              <h3 className="font-display text-[1.45rem] leading-tight text-ink group-hover:text-rust">{item.title}</h3>
              {item.description ? <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ink-quiet">{item.description}</p> : null}
              {item.tags.length ? <div className="mt-4 flex flex-wrap gap-2 border-t border-dashed border-rule pt-3">{item.tags.slice(0, 4).map((tag) => <span key={tag} className="label-mono text-[0.66rem] text-ink-faint">#{tag}</span>)}</div> : null}
            </Link>
          )
        })}
      </div>

      {query && !results.length ? (
        <p className="border border-rule bg-surface-tint p-5 text-sm text-ink-quiet">No vault items matched that search.</p>
      ) : null}
    </div>
  )
}
