import type { Metadata } from "next"
import { getAllNotes, getSlugMap } from "@/lib/content"
import { getBacklinksMap } from "@/lib/backlinks"
import { extractOutgoingSlugs } from "@/lib/obsidian"
import { KnowledgeGraph } from "@/components/knowledge-graph"

export const metadata: Metadata = {
  title: "Graph",
  description: "Visual map of connections between wiki notes.",
}

export default function GraphPage() {
  const notes = getAllNotes()
  const slugMap = getSlugMap()
  const backlinksMap = getBacklinksMap()

  const nodes = notes.map((note) => ({
    slug: note.slug,
    title: note.title,
    type: note.type,
    backlinks: backlinksMap.get(note.slug)?.length ?? 0,
  }))

  const edgeSet = new Set<string>()
  const edges: { from: string; to: string }[] = []

  for (const note of notes) {
    const outgoing = extractOutgoingSlugs(note, slugMap)
    for (const to of outgoing) {
      const key = `${note.slug}→${to}`
      if (!edgeSet.has(key)) {
        edgeSet.add(key)
        edges.push({ from: note.slug, to })
      }
    }
  }

  return (
    <main className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
      <header className="mb-10 max-w-3xl">
        <p className="label-meta text-rust">Knowledge map</p>
        <h1 className="mt-3 font-display text-section leading-none tracking-tight text-ink">
          Graph
        </h1>
        <p className="mt-4 text-[1.05rem] leading-relaxed text-ink-quiet">
          Visual connections between {notes.length} wiki notes. Node size scales with backlink count.
          Click any node to open that note.
        </p>
      </header>

      <KnowledgeGraph nodes={nodes} edges={edges} />
    </main>
  )
}
