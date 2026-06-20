import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowRight, ArrowLeft } from "lucide-react"
import { getAllTags, getItemsByTag } from "@/lib/tags"

export function generateStaticParams() {
  return getAllTags().map((entry) => ({ tag: entry.tag }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tag: string }>
}): Promise<Metadata> {
  const { tag } = await params
  return {
    title: `#${decodeURIComponent(tag)}`,
    description: `All notes tagged with ${decodeURIComponent(tag)}`,
  }
}

export default async function TagPage({
  params,
}: {
  params: Promise<{ tag: string }>
}) {
  const { tag } = await params
  const decoded = decodeURIComponent(tag)
  const items = getItemsByTag(decoded)

  if (!items.length) notFound()

  const typeOrder = ["concept", "entity", "source", "synthesis", "clipping", "raw"]
  const grouped = typeOrder
    .map((type) => ({
      type,
      items: items.filter((item) => item.type === type),
    }))
    .filter((g) => g.items.length > 0)

  return (
    <main className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
      <Link
        href="/tags"
        className="flex items-center gap-1.5 label-mono text-[0.72rem] text-ink-quiet transition-colors hover:text-rust"
      >
        <ArrowLeft className="size-3" />
        All tags
      </Link>

      <header className="mt-8 max-w-3xl border-b border-rule pb-10">
        <p className="label-meta text-rust">Tag</p>
        <h1 className="mt-3 font-display text-section leading-none tracking-tight text-ink">
          #{decoded}
        </h1>
        <p className="label-mono mt-4 text-[0.72rem] text-ink-faint">
          {items.length} {items.length === 1 ? "note" : "notes"}
        </p>
      </header>

      <div className="mt-0">
        {grouped.map(({ type, items: groupItems }) => (
          <section key={type} className="mt-10" aria-labelledby={`group-${type}`}>
            <h2 id={`group-${type}`} className="label-meta mb-4 capitalize text-rust">
              {type}s
            </h2>
            <ol className="border-y border-rule">
              {groupItems.map((item) => (
                <li key={item.slug} className="border-b border-rule last:border-b-0">
                  <Link
                    href={item.slug}
                    className="group flex items-start justify-between gap-4 py-5"
                  >
                    <span>
                      <span className="block font-display text-[1.5rem] leading-tight text-ink transition-colors group-hover:text-rust">
                        {item.title}
                      </span>
                      {item.description && (
                        <span className="mt-1 block max-w-[68ch] text-sm leading-relaxed text-ink-quiet">
                          {item.description}
                        </span>
                      )}
                    </span>
                    <ArrowRight className="mt-1.5 size-3.5 shrink-0 text-ink-faint transition-colors group-hover:text-rust" />
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </main>
  )
}
