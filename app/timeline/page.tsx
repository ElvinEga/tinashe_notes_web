import Link from "next/link"
import { Calendar, FileText, ArrowRight } from "lucide-react"

import { getTimelineEvents, type TimelineEvent } from "@/lib/timeline"
import { getSlugMap } from "@/lib/content"
import { slugify } from "@/lib/slug"

export const metadata = { title: "Chronicle & Timeline" }

// Helper to format date string to human-readable format
function formatEventDate(dateStr: string): string {
  try {
    const [year, month, day] = dateStr.split("-")
    if (!year || !month || !day) return dateStr
    const date = new Date(Number(year), Number(month) - 1, Number(day))
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
  } catch {
    return dateStr
  }
}

// Group events by Year + Month
function groupEventsByMonth(events: TimelineEvent[]) {
  const groups: { [key: string]: TimelineEvent[] } = {}
  for (const event of events) {
    const [year, month] = event.date.split("-")
    if (!year || !month) continue
    const date = new Date(Number(year), Number(month) - 1, 1)
    const key = date.toLocaleDateString("en-US", { month: "long", year: "numeric" })
    if (!groups[key]) groups[key] = []
    groups[key].push(event)
  }
  return Object.entries(groups)
}

// Translate page paths in pagesTouched to app paths
function parsePagePath(rawPath: string, slugMap: Map<string, string>): { label: string; href?: string } {
  const clean = rawPath.replace(/^\s*-\s*/, "").trim()
  
  // Example clean: wiki/concepts/manifestation.md
  if (clean.startsWith("wiki/")) {
    const slugKey = clean.replace(/^wiki\//, "").replace(/\.md$/, "")
    const resolved = slugMap.get(slugify(slugKey))
    if (resolved) {
      return { label: clean, href: resolved }
    }
  } else if (clean.endsWith(".md") && !clean.includes("/")) {
    const resolved = slugMap.get(slugify(clean.replace(/\.md$/, "")))
    if (resolved) {
      return { label: clean, href: resolved }
    }
  }
  return { label: clean }
}

const CATEGORY_COLORS: Record<string, string> = {
  ingest: "text-sage bg-sage/10 border-sage/20",
  clippings: "text-rust bg-rust/10 border-rust/20",
  brain: "text-gold bg-gold/10 border-gold/20",
  update: "text-ink-quiet bg-muted border-rule",
  lint: "text-destructive bg-destructive/10 border-destructive/20",
  refactor: "text-rust bg-rust/10 border-rust/20",
  reorganize: "text-sage bg-sage/10 border-sage/20",
}

export default function TimelinePage() {
  const events = getTimelineEvents()
  const slugMap = getSlugMap()
  const grouped = groupEventsByMonth(events)

  return (
    <main className="mx-auto max-w-5xl px-5 py-fluid-md sm:px-8 lg:px-12">
      {/* Header */}
      <header className="max-w-3xl border-b border-rule pb-8">
        <p className="label-meta text-rust">Vault Chronicle</p>
        <h1 className="mt-3 font-display text-section leading-none tracking-tight text-ink">
          Wiki Timeline
        </h1>
        <p className="mt-5 text-[1.05rem] leading-relaxed text-ink-quiet">
          Chronological record of wiki activity, content ingestion, structure updates, and knowledge synthesis.
        </p>
      </header>

      {/* Timeline entries */}
      {grouped.length === 0 ? (
        <div className="mt-12 border border-rule bg-surface-tint p-8 text-center text-ink-quiet">
          No chronicle logs are available.
        </div>
      ) : (
        <div className="mt-12 relative border-l border-rule pl-6 ml-4 space-y-12">
          {grouped.map(([monthYear, monthEvents]) => (
            <div key={monthYear} className="relative">
              {/* Year / Month Marker */}
              <div className="absolute -left-[2.05rem] top-1 flex items-center justify-center size-8 bg-page border border-rule rounded-full">
                <Calendar className="size-4 text-ink-quiet" />
              </div>
              <h2 className="font-display text-xl font-semibold text-ink pl-1 mb-8">
                {monthYear}
              </h2>

              {/* Month Events */}
              <div className="space-y-10 pl-1">
                {monthEvents.map((event, eventIdx) => {
                  const catClass = CATEGORY_COLORS[event.category.toLowerCase()] || "text-ink-quiet bg-muted border-rule"
                  
                  return (
                    <div key={eventIdx} className="relative group">
                      {/* Sub-node dot */}
                      <div className="absolute -left-[1.8rem] top-1.5 size-2.5 bg-rule rounded-full group-hover:bg-rust transition-colors" />

                      <div className="space-y-3">
                        {/* Event Header */}
                        <div className="flex flex-wrap items-baseline gap-3">
                          <span className="font-mono text-xs text-ink-faint">
                            {formatEventDate(event.date)}
                          </span>
                          <span className={`label-mono text-[0.6rem] px-2 py-0.5 border rounded-sm ${catClass}`}>
                            {event.category}
                          </span>
                        </div>

                        {/* Title */}
                        <h3 className="font-display text-lg font-semibold text-ink group-hover:text-rust transition-colors leading-snug">
                          {event.title}
                        </h3>

                        {/* Actions & Notes */}
                        {event.action && (
                          <p className="text-sm leading-relaxed text-ink-quiet">
                            {event.action}
                          </p>
                        )}
                        {event.notes && (
                          <div className="text-xs italic leading-relaxed text-ink-faint border-l-2 border-rule pl-3 py-0.5">
                            {event.notes}
                          </div>
                        )}

                        {/* Pages Touched */}
                        {event.pagesTouched && event.pagesTouched.length > 0 && (
                          <div className="mt-4 pt-3 border-t border-dashed border-rule space-y-1.5">
                            <span className="label-meta text-[0.58rem] text-ink-faint block">
                              Files Modified
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {event.pagesTouched.map((rawPage, pIdx) => {
                                const parsed = parsePagePath(rawPage, slugMap)
                                return parsed.href ? (
                                  <Link
                                    key={pIdx}
                                    href={parsed.href}
                                    className="inline-flex items-center gap-1 font-mono text-[0.66rem] bg-surface-tint hover:bg-rust/5 text-rust px-2 py-0.5 border border-rule/50 hover:border-rust/20 rounded-sm transition-colors"
                                  >
                                    <FileText className="size-3 text-rust/70" />
                                    <span>{parsed.label}</span>
                                    <ArrowRight className="size-2.5 opacity-60" />
                                  </Link>
                                ) : (
                                  <span
                                    key={pIdx}
                                    className="inline-flex items-center gap-1 font-mono text-[0.66rem] bg-surface-tint text-ink-quiet px-2 py-0.5 border border-rule/40 rounded-sm"
                                  >
                                    <FileText className="size-3 text-ink-faint" />
                                    <span>{parsed.label}</span>
                                  </span>
                                )
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  )
}
