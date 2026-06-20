import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { getNotesByType, type NoteType } from "@/lib/content"

type Props = {
  type: NoteType
  title: string
  kicker: string
  description: string
}

export function CollectionPage({ type, title, kicker, description }: Props) {
  const notes = getNotesByType(type)

  return (
    <main className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
      <header className="max-w-3xl border-b border-rule pb-10">
        <p className="label-meta text-rust">{kicker}</p>
        <h1 className="mt-3 font-display text-section leading-none tracking-tight text-ink">
          {title}
        </h1>
        <p className="mt-5 text-[1.05rem] leading-relaxed text-ink-quiet">{description}</p>
        <p className="label-mono mt-5 text-[0.72rem] text-ink-faint">{notes.length} published notes</p>
      </header>

      <div className="mt-0">
        {notes.length === 0 ? (
          <p className="mt-8 border border-rule bg-surface-tint p-5 text-ink-quiet">
            No published notes in this collection yet.
          </p>
        ) : (
          <ol className="border-b border-rule">
            {notes.map((note) => (
              <li key={note.slug} className="border-b border-rule last:border-b-0">
                <Link
                  href={note.slug}
                  className="group grid gap-3 py-6 sm:grid-cols-[minmax(0,1fr)_10rem] sm:items-start"
                >
                  <span>
                    <span className="block font-display text-[1.7rem] leading-tight tracking-tight text-ink transition-colors group-hover:text-rust">
                      {note.title}
                    </span>
                    {note.description && (
                      <span className="mt-2 block max-w-[70ch] text-sm leading-relaxed text-ink-quiet">
                        {note.description}
                      </span>
                    )}
                    {note.tags.length > 0 && (
                      <span className="mt-3 flex flex-wrap gap-2">
                        {note.tags.slice(0, 5).map((tag) => (
                          <span key={tag} className="label-mono text-[0.66rem] text-ink-faint">
                            #{tag}
                          </span>
                        ))}
                      </span>
                    )}
                  </span>
                  <span className="flex items-start justify-between gap-2 sm:flex-col sm:items-end sm:text-right">
                    {note.updated && (
                      <time
                        dateTime={note.updated}
                        className="label-mono text-[0.68rem] text-ink-faint"
                      >
                        {note.updated}
                      </time>
                    )}
                    <ArrowRight className="size-3.5 shrink-0 text-ink-faint transition-colors group-hover:text-rust" />
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </div>
    </main>
  )
}
