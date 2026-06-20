import type { Metadata } from "next"
import Link from "next/link"
import { getAllTags } from "@/lib/tags"

export const metadata: Metadata = { title: "Tags" }

export default function TagsPage() {
  const tags = getAllTags()
  const total = tags.reduce((sum, t) => sum + t.count, 0)

  return (
    <main className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
      <header className="max-w-3xl border-b border-rule pb-10">
        <p className="label-meta text-rust">Index</p>
        <h1 className="mt-3 font-display text-section leading-none tracking-tight text-ink">Tags</h1>
        <p className="mt-5 text-[1.05rem] leading-relaxed text-ink-quiet">
          All tags used across wiki notes and clippings.
        </p>
        <p className="label-mono mt-4 text-[0.72rem] text-ink-faint">
          {tags.length} unique tags · {total} total uses
        </p>
      </header>

      {tags.length === 0 ? (
        <p className="mt-8 border border-rule bg-surface-tint p-5 text-ink-quiet">
          No tags found in the vault.
        </p>
      ) : (
        <ol className="mt-0 border-b border-rule">
          {tags.map((entry) => (
            <li key={entry.tag} className="border-b border-rule last:border-b-0">
              <Link
                href={`/tags/${encodeURIComponent(entry.tag)}`}
                className="group grid items-center gap-4 py-5 sm:grid-cols-[minmax(0,1fr)_6rem_12rem]"
              >
                <span className="font-display text-[1.5rem] leading-none text-ink transition-colors group-hover:text-rust">
                  #{entry.tag}
                </span>
                <span className="label-mono text-[0.72rem] text-ink-faint sm:text-right">
                  {entry.count} {entry.count === 1 ? "note" : "notes"}
                </span>
                <span className="flex flex-wrap gap-1.5 sm:justify-end">
                  {entry.types.map((type) => (
                    <span
                      key={type}
                      className="label-meta text-[0.64rem] text-ink-faint capitalize"
                    >
                      {type}
                    </span>
                  ))}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </main>
  )
}
