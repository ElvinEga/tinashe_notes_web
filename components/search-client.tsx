"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import MiniSearch from "minisearch"

import { NoteCard } from "@/components/note-card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import type { SearchDocument } from "@/lib/search"

type SearchClientProps = {
  documents: SearchDocument[]
  compact?: boolean
  initialQuery?: string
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
    ? search.search(trimmedQuery).slice(0, compact ? 5 : 24)
    : documents.slice(0, compact ? 4 : 12).map((doc) => ({ ...doc, score: 0 }))

  return (
    <div className="space-y-5">
      <Input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search concepts, sources, entities, and synthesis"
        aria-label="Search published notes"
        className="h-12 rounded-xl bg-background text-base"
        autoFocus={!compact}
      />

      <div className={compact ? "grid gap-2" : "grid gap-4 sm:grid-cols-2 xl:grid-cols-3"}>
        {results.map((result) => {
          const note = {
            title: String(result.title),
            slug: String(result.slug),
            type: result.type as SearchDocument["type"],
            description: String(result.description ?? ""),
            tags: (result.tags ?? []) as string[],
            updated: undefined,
          }

          return compact ? (
            <Link
              key={note.slug}
              href={note.slug}
              className="rounded-lg border bg-card p-3 text-sm transition-colors hover:border-primary/40"
            >
              <div className="font-medium">{note.title}</div>
              <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                <Badge variant="secondary" className="rounded-full text-[0.65rem]">
                  {note.type}
                </Badge>
                <span className="line-clamp-1">{note.description}</span>
              </div>
            </Link>
          ) : (
            <NoteCard key={note.slug} note={note} />
          )
        })}
      </div>

      {query && !results.length ? (
        <p className="text-sm text-muted-foreground">No notes matched that search.</p>
      ) : null}
    </div>
  )
}
