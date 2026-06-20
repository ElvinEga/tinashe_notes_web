import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { getClippings, getNoteBySlug, getNotesByType, getRawSources, getRecentNotes, type Note } from "@/lib/content"
import { getVaultAssets } from "@/lib/assets"

export const metadata: Metadata = {
  title: "Tinashe Notes",
  description: "A living knowledge base of ideas, sources, concepts, and synthesis.",
}

type NoteType = "concept" | "entity" | "source" | "synthesis"

type EditorialEntry = {
  title: string
  type: NoteType
  slug: string
  description?: string
  tags?: string[]
}

const selectedFallbacks: EditorialEntry[] = [
  {
    title: "Biblical Wealth Creation",
    type: "concept",
    slug: "/wiki/concepts/biblical-wealth-creation",
    description:
      "A framework around stewardship, money, discipline, and spiritual responsibility.",
    tags: ["wealth", "bible", "framework"],
  },
  {
    title: "Liquid Glass Design",
    type: "concept",
    slug: "/wiki/concepts/liquid-glass-design",
    description:
      "Notes on visual hierarchy, depth, translucency, interface taste, and product polish.",
    tags: ["design", "ui", "systems"],
  },
  {
    title: "Product Development Roadmap",
    type: "synthesis",
    slug: "/wiki/synthesis/product-development-roadmap",
    description:
      "A synthesis note for turning ideas into structured products, features, and execution paths.",
    tags: ["product", "strategy", "execution"],
  },
]

const recentlyFiled: EditorialEntry[] = [
  { title: "Biblical Wealth Creation", type: "concept", slug: "/wiki/concepts/biblical-wealth-creation" },
  { title: "Liquid Glass Design", type: "concept", slug: "/wiki/concepts/liquid-glass-design" },
  { title: "Product Development Roadmap", type: "synthesis", slug: "/wiki/synthesis/product-development-roadmap" },
  { title: "OpenAI Codex", type: "entity", slug: "/wiki/entities/openai-codex" },
  { title: "UI Design Systems", type: "concept", slug: "/wiki/concepts/ui-design-systems" },
]

const recentFallbacks: EditorialEntry[] = [
  { title: "Typing Speed Improvement Research", type: "synthesis", slug: "/wiki/synthesis/typing-speed-improvement-research" },
  { title: "OpenAI Codex", type: "entity", slug: "/wiki/entities/openai-codex" },
  { title: "UI Design Systems", type: "concept", slug: "/wiki/concepts/ui-design-systems" },
  { title: "Bible Wealth Creation - Bible Money Rules", type: "source", slug: "/wiki/sources/bible-wealth-creation-bible-money-rules" },
]

const collections = [
  {
    numeral: "I",
    title: "Concepts",
    href: "/concepts",
    description: "Core ideas, frameworks, theories, and recurring mental models.",
    countKey: "concept" as const,
  },
  {
    numeral: "II",
    title: "Entities",
    href: "/entities",
    description: "People, tools, projects, organizations, and named references in the vault.",
    countKey: "entity" as const,
  },
  {
    numeral: "III",
    title: "Sources",
    href: "/sources",
    description: "Polished source summaries generated from raw material and clippings.",
    countKey: "source" as const,
  },
  {
    numeral: "IV",
    title: "Synthesis",
    href: "/synthesis",
    description: "Longer connections, comparisons, arguments, and original frameworks.",
    countKey: "synthesis" as const,
  },
  {
    numeral: "V",
    title: "Raw Archive",
    href: "/raw",
    description: "Original source files, exports, transcripts, and unprocessed material.",
    countKey: "raw" as const,
  },
  {
    numeral: "VI",
    title: "Clippings",
    href: "/clippings",
    description: "Web articles, YouTube transcripts, and saved research captured from the browser.",
    countKey: "clipping" as const,
  },
  {
    numeral: "VII",
    title: "Assets",
    href: "/assets",
    description: "Images, attachments, diagrams, PDFs, and media files saved with the vault.",
    countKey: "asset" as const,
  },
]

const metaStrip = [
  ["Source", "tinashe_notes"],
  ["Wiki", "Concepts / Entities / Sources / Synthesis"],
  ["Archive", "Raw / Clippings / Assets"],
  ["Format", "Markdown + Attachments"],
  ["Status", "Static-first"],
]

export default function HomePage() {
  const counts: Record<NoteType, number> = {
    concept: getNotesByType("concept").length,
    entity: getNotesByType("entity").length,
    source: getNotesByType("source").length,
    synthesis: getNotesByType("synthesis").length,
  }
  const archiveCounts = {
    raw: getRawSources().length,
    clipping: getClippings().length,
    asset: getVaultAssets().length,
  }

  const selectedEntries = selectedFallbacks.map((entry) => toEntry(getNoteBySlug(entry.slug), entry))
  const recentNotes = getRecentNotes(4)
  const updatedEntries = recentNotes.length
    ? recentNotes.map((note) => toEntry(note))
    : recentFallbacks

  return (
    <div className="min-h-screen bg-page text-ink">
      <section className="border-b border-rule">
        <div className="mx-auto grid max-w-7xl px-5 sm:px-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:px-12 xl:grid-cols-[minmax(0,1fr)_28rem]">
          <div className="py-16 lg:border-r lg:border-rule lg:pr-14">
            <p className="label-meta mb-7 text-rust">Currently Compiling</p>
            <h1 className="max-w-[12ch] font-display text-display leading-[0.96] tracking-[-0.025em] text-ink text-balance">
              A living archive of thought, <em className="font-normal text-rust">sources,</em> and synthesis.
            </h1>
            <p className="mt-8 max-w-[60ch] text-[1.08rem] leading-[1.78] text-ink-quiet sm:text-[1.16rem]">
              Tinashe Notes turns an Obsidian vault into a public knowledge system: concepts, entities, sources, and synthesis connected through markdown, wikilinks, and careful reading.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <EditorialButton href="/concepts" variant="primary">
                Explore the Library <ArrowRight className="size-3.5" />
              </EditorialButton>
              <EditorialButton href="/search" variant="secondary">
                Search the Vault
              </EditorialButton>
            </div>
          </div>

          <aside className="border-t border-rule py-10 lg:border-t-0 lg:pl-10 lg:pt-fluid-lg" aria-labelledby="recently-filed-title">
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <p className="label-meta text-rust">Dispatches</p>
                <h2 id="recently-filed-title" className="mt-2 font-display text-2xl leading-none text-ink">
                  Recently Filed
                </h2>
              </div>
              <span className="label-mono text-[0.68rem] text-ink-faint">Vol. I</span>
            </div>
            <ol className="border-y border-rule">
              {recentlyFiled.map((entry, index) => (
                <li key={entry.slug} className="border-b border-dashed border-rule last:border-b-0">
                  <Link href={entry.slug} className="group grid grid-cols-[2.2rem_minmax(0,1fr)] gap-4 py-4">
                    <span className="label-mono pt-1 text-[0.68rem] text-ink-faint">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span>
                      <span className="block text-[0.98rem] font-semibold leading-snug text-ink transition-colors group-hover:text-rust">
                        {entry.title}
                      </span>
                      <span className="label-meta mt-1 text-[0.66rem] text-ink-faint">{entry.type}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </aside>
        </div>
      </section>

      <section className="border-b border-rule" aria-label="Vault metadata">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <dl className="grid gap-px border-x border-rule bg-rule sm:grid-cols-2 lg:grid-cols-5">
            {metaStrip.map(([label, value]) => (
              <div key={label} className="bg-page px-4 py-4 sm:px-5">
                <dt className="label-meta text-[0.64rem] text-ink-faint">{label}</dt>
                <dd className="label-mono mt-1 text-[0.76rem] text-ink">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="border-b border-rule">
        <div className="mx-auto max-w-7xl px-5 py-fluid-md sm:px-8 lg:px-12">
          <SectionHeading kicker="Catalogue" title="The Library" />
          <div className="mt-10 border-y border-rule">
            {collections.map((collection) => (
              <Link key={collection.href} href={collection.href} className="group grid gap-4 border-b border-rule py-6 last:border-b-0 md:grid-cols-[4rem_minmax(0,1fr)_9rem] md:items-center">
                <span className="label-mono text-sm text-rust">{collection.numeral}</span>
                <span>
                  <span className="block font-display text-[1.7rem] leading-none text-ink transition-colors group-hover:text-rust">
                    {collection.title}
                  </span>
                  <span className="mt-2 block max-w-[58ch] text-[0.98rem] leading-relaxed text-ink-quiet">
                    {collection.description}
                  </span>
                </span>
                <span className="label-mono text-[0.72rem] text-ink-faint md:text-right">
                  {countFor(collection.countKey, counts, archiveCounts)} items
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-rule">
        <div className="mx-auto max-w-7xl px-5 py-fluid-md sm:px-8 lg:px-12">
          <SectionHeading kicker="Editor’s selection" title="Selected Entries" />
          <div className="mt-10 grid gap-8 lg:grid-cols-3">
            {selectedEntries.map((entry) => (
              <PublicationEntry key={entry.slug} entry={entry} />
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-rule">
        <div className="mx-auto max-w-7xl px-5 py-fluid-md sm:px-8 lg:px-12">
          <div className="flex items-end justify-between gap-6">
            <SectionHeading kicker="Archive" title="Recently Updated" />
            <Link href="/search" className="label-mono hidden text-[0.72rem] text-ink-quiet transition-colors hover:text-rust sm:block">
              All notes <ArrowRight className="ml-1 inline size-3" />
            </Link>
          </div>
          <ol className="mt-10 border-y border-rule">
            {updatedEntries.map((entry, index) => (
              <li key={`${entry.slug}-${index}`} className="border-b border-rule last:border-b-0">
                <Link href={entry.slug} className="group grid gap-3 py-4 sm:grid-cols-[6rem_minmax(0,1fr)_8rem_1.5rem] sm:items-center">
                  <span className="label-meta text-[0.66rem] text-ink-faint">{entry.type}</span>
                  <span className="font-semibold leading-snug text-ink transition-colors group-hover:text-rust">
                    {entry.title}
                  </span>
                  <span className="label-mono text-[0.68rem] text-ink-faint sm:text-right">
                    Filed {String(index + 1).padStart(2, "0")}
                  </span>
                  <ArrowRight className="hidden size-3.5 text-ink-faint transition-colors group-hover:text-rust sm:block" />
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <footer className="border-b border-rule">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-12">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
            <div>
              <p className="font-display text-3xl leading-none text-ink">Tinashe Notes</p>
              <p className="mt-3 max-w-[54ch] text-[0.98rem] leading-relaxed text-ink-quiet">
                Written in Obsidian. Rendered with Next.js. Organized as a living wiki.
              </p>
            </div>
            <nav className="flex flex-wrap gap-x-6 gap-y-3" aria-label="Footer navigation">
              {[
                ["Concepts", "/concepts"],
                ["Entities", "/entities"],
                ["Sources", "/sources"],
                ["Synthesis", "/synthesis"],
                ["Search", "/search"],
              ].map(([label, href]) => (
                <Link key={href} href={href} className="nav-link">
                  {label}
                </Link>
              ))}
            </nav>
          </div>
          <p className="label-mono mt-10 border-t border-rule pt-5 text-[0.68rem] text-ink-faint">
            Vol. I / Obsidian Vault / Public Wiki / Markdown Archive / Raw Archive / Static-first
          </p>
        </div>
      </footer>
    </div>
  )
}

function countFor(
  key: NoteType | "raw" | "clipping" | "asset",
  counts: Record<NoteType, number>,
  archiveCounts: Record<"raw" | "clipping" | "asset", number>
) {
  if (key === "raw" || key === "clipping" || key === "asset") return archiveCounts[key]
  return counts[key]
}

function toEntry(note?: Note, fallback?: EditorialEntry): EditorialEntry {
  if (!note) {
    return fallback ?? recentFallbacks[0]
  }

  return {
    title: note.title,
    type: note.type as NoteType,
    slug: note.slug,
    description: note.description,
    tags: note.tags,
  }
}

function SectionHeading({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div>
      <p className="label-meta text-rust">{kicker}</p>
      <h2 className="mt-3 font-display text-section leading-none tracking-tight text-ink">{title}</h2>
    </div>
  )
}

function PublicationEntry({ entry }: { entry: EditorialEntry }) {
  return (
    <article className="group border-t border-rule pt-5">
      <Link href={entry.slug} className="block">
        <div className="mb-5 flex items-center justify-between gap-4">
          <span className="label-meta text-[0.66rem] text-rust">{entry.type}</span>
          <ArrowRight className="size-3.5 text-ink-faint transition-colors group-hover:text-rust" />
        </div>
        <h3 className="font-display text-[1.85rem] leading-[1.05] tracking-tight text-ink transition-colors group-hover:text-rust">
          {entry.title}
        </h3>
        {entry.description ? (
          <p className="mt-4 text-[0.98rem] leading-relaxed text-ink-quiet">{entry.description}</p>
        ) : null}
        {entry.tags?.length ? (
          <div className="mt-6 flex flex-wrap gap-x-3 gap-y-2 border-t border-dashed border-rule pt-4">
            {entry.tags.slice(0, 4).map((tag) => (
              <span key={tag} className="label-mono text-[0.68rem] text-ink-faint">
                #{tag}
              </span>
            ))}
          </div>
        ) : null}
      </Link>
    </article>
  )
}

function EditorialButton({
  href,
  variant,
  children,
}: {
  href: string
  variant: "primary" | "secondary"
  children: React.ReactNode
}) {
  return (
    <Link href={href} className={variant === "primary" ? "btn-primary" : "btn-outline"}>
      {children}
    </Link>
  )
}
