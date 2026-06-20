import Link from "next/link"
import { ArrowRight } from "lucide-react"
import type { NoteLineage, LineageLink } from "@/lib/lineage"

const roleLabels: Record<LineageLink["role"], string> = {
  raw: "Raw source",
  clipping: "Clipping",
  source: "Source note",
  concept: "Concept",
  synthesis: "Synthesis",
  entity: "Entity",
  meta: "Meta",
  asset: "Asset",
}

function LineageList({
  title,
  items,
}: {
  title: string
  items: LineageLink[]
}) {
  if (!items.length) return null
  return (
    <div>
      <h3 className="label-meta mb-4 text-rust">{title}</h3>
      <ol className="space-y-0">
        {items.map((link) => (
          <li key={link.slug} className="border-b border-dashed border-rule last:border-b-0">
            <Link
              href={link.slug}
              className="group flex items-center justify-between gap-4 py-3 transition-colors"
            >
              <span>
                <span className="block text-sm font-semibold text-ink transition-colors group-hover:text-rust">
                  {link.title}
                </span>
                <span className="label-meta text-[0.64rem] text-ink-faint">
                  {roleLabels[link.role] ?? link.role}
                </span>
              </span>
              <ArrowRight className="size-3.5 shrink-0 text-ink-faint transition-colors group-hover:text-rust" />
            </Link>
          </li>
        ))}
      </ol>
    </div>
  )
}

export function SourceLineage({ lineage }: { lineage: NoteLineage }) {
  const hasAny = lineage.derivedFrom.length > 0 || lineage.usedIn.length > 0
  if (!hasAny) return null

  return (
    <section
      className="mt-16 border-t border-rule pt-10 space-y-8"
      aria-labelledby="lineage-title"
    >
      <p id="lineage-title" className="label-meta text-rust">
        Source Lineage
      </p>
      <LineageList title="Derived from" items={lineage.derivedFrom} />
      <LineageList title="Used in" items={lineage.usedIn} />
    </section>
  )
}
