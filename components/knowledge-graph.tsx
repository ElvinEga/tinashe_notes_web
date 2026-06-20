"use client"

import { useState, useRef, useCallback, useMemo } from "react"
import { useRouter } from "next/navigation"
import { Search } from "lucide-react"

type GraphNode = {
  slug: string
  title: string
  type: string
  backlinks: number
}

type GraphEdge = {
  from: string
  to: string
}

type Props = {
  nodes: GraphNode[]
  edges: GraphEdge[]
}

const TYPE_COLORS: Record<string, string> = {
  concept:   "oklch(0.52 0.13 38)",    // rust
  entity:    "oklch(0.54 0.06 128)",   // sage
  source:    "oklch(0.66 0.11 78)",    // gold
  synthesis: "oklch(0.43 0.12 38)",    // dark rust
  meta:      "oklch(0.60 0.010 50)",   // faint ink
}

const TYPE_LABELS: Record<string, string> = {
  concept: "Concept", entity: "Entity", source: "Source",
  synthesis: "Synthesis", meta: "Meta",
}

const TYPES = Object.keys(TYPE_LABELS)
const W = 900
const H = 600
const MIN_R = 5
const MAX_R = 22

/** Simple deterministic layout using a force-directed approximation seeded from index */
function buildPositions(nodes: GraphNode[], edges: GraphEdge[]): Map<string, { x: number; y: number }> {
  const positions = new Map<string, { x: number; y: number }>()
  const cx = W / 2
  const cy = H / 2

  // Initial positions: type-clustered spiral
  const typeIndex: Record<string, number> = {}
  const typeOffsets: Record<string, { ox: number; oy: number }> = {
    concept:   { ox: -160, oy: -80 },
    entity:    { ox:  160, oy: -80 },
    source:    { ox: -80,  oy:  120 },
    synthesis: { ox:  80,  oy:  120 },
    meta:      { ox:  0,   oy:  0 },
  }

  for (const node of nodes) {
    const idx = (typeIndex[node.type] ?? 0)
    typeIndex[node.type] = idx + 1
    const offset = typeOffsets[node.type] ?? { ox: 0, oy: 0 }
    const angle = (idx * 2.4) % (Math.PI * 2)
    const radius = 50 + Math.min(idx, 20) * 12
    positions.set(node.slug, {
      x: cx + offset.ox + Math.cos(angle) * radius * 0.6,
      y: cy + offset.oy + Math.sin(angle) * radius * 0.5,
    })
  }

  // Simple spring relaxation (5 iterations)
  const slugIndex = new Map(nodes.map((n, i) => [n.slug, i]))
  const adj = new Map<string, Set<string>>()
  for (const e of edges) {
    if (!adj.has(e.from)) adj.set(e.from, new Set())
    if (!adj.has(e.to)) adj.set(e.to, new Set())
    adj.get(e.from)!.add(e.to)
    adj.get(e.to)!.add(e.from)
  }

  for (let iter = 0; iter < 5; iter++) {
    for (const nodeA of nodes) {
      const pa = positions.get(nodeA.slug)!
      let fx = 0, fy = 0

      // Repulsion from all other nodes
      for (const nodeB of nodes) {
        if (nodeB.slug === nodeA.slug) continue
        const pb = positions.get(nodeB.slug)!
        const dx = pa.x - pb.x
        const dy = pa.y - pb.y
        const dist = Math.sqrt(dx * dx + dy * dy) || 1
        const force = 1200 / (dist * dist)
        fx += (dx / dist) * force
        fy += (dy / dist) * force
      }

      // Attraction to connected nodes
      for (const neighborSlug of (adj.get(nodeA.slug) ?? [])) {
        const pb = positions.get(neighborSlug)
        if (!pb) continue
        const dx = pb.x - pa.x
        const dy = pb.y - pa.y
        const dist = Math.sqrt(dx * dx + dy * dy) || 1
        const force = dist * 0.025
        fx += (dx / dist) * force
        fy += (dy / dist) * force
      }

      // Center gravity
      fx += (cx - pa.x) * 0.01
      fy += (cy - pa.y) * 0.01

      pa.x = Math.max(MAX_R + 5, Math.min(W - MAX_R - 5, pa.x + fx * 0.3))
      pa.y = Math.max(MAX_R + 5, Math.min(H - MAX_R - 5, pa.y + fy * 0.3))
    }
    void slugIndex // suppress unused var lint
  }

  return positions
}

export function KnowledgeGraph({ nodes, edges }: Props) {
  const router = useRouter()
  const [filter, setFilter] = useState<string | null>(null)
  const [query, setQuery] = useState("")
  const [hovered, setHovered] = useState<string | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const svgRef = useRef<SVGSVGElement>(null)

  const maxBacklinks = Math.max(1, ...nodes.map((n) => n.backlinks))

  const radius = useCallback(
    (n: GraphNode) => MIN_R + ((n.backlinks / maxBacklinks) * (MAX_R - MIN_R)),
    [maxBacklinks]
  )

  const filteredNodes = useMemo(() => {
    const q = query.toLowerCase()
    return nodes.filter((n) => {
      if (filter && n.type !== filter) return false
      if (q && !n.title.toLowerCase().includes(q)) return false
      return true
    })
  }, [nodes, filter, query])

  const filteredSlugs = useMemo(() => new Set(filteredNodes.map((n) => n.slug)), [filteredNodes])

  const positions = useMemo(() => buildPositions(nodes, edges), [nodes, edges])

  const visibleEdges = useMemo(
    () => edges.filter((e) => filteredSlugs.has(e.from) && filteredSlugs.has(e.to)),
    [edges, filteredSlugs]
  )

  const selectedNode = nodes.find((n) => n.slug === selected)

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-ink-faint" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by title…"
            className="w-full border border-rule bg-page py-2 pl-9 pr-3 font-mono text-sm text-ink placeholder:text-ink-faint focus:border-rust focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {[null, ...TYPES].map((type) => (
            <button
              key={type ?? "all"}
              type="button"
              onClick={() => setFilter(type)}
              className={`label-mono px-3 py-1.5 text-[0.68rem] border transition-colors ${
                filter === type
                  ? "border-rust bg-rust/10 text-rust"
                  : "border-rule text-ink-faint hover:border-rust/50 hover:text-rust"
              }`}
            >
              {type ? TYPE_LABELS[type] : "All"}
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <p className="label-mono text-[0.68rem] text-ink-faint">
        {filteredNodes.length} nodes · {visibleEdges.length} connections
        {selectedNode ? ` · Selected: ${selectedNode.title}` : ""}
      </p>

      {/* SVG Graph */}
      <div className="border border-rule bg-card overflow-hidden" style={{ height: `${H}px` }}>
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-full"
          role="img"
          aria-label="Knowledge graph"
        >
          {/* Edges */}
          <g opacity="0.35">
            {visibleEdges.map((edge) => {
              const from = positions.get(edge.from)
              const to = positions.get(edge.to)
              if (!from || !to) return null
              return (
                <line
                  key={`${edge.from}→${edge.to}`}
                  x1={from.x} y1={from.y}
                  x2={to.x} y2={to.y}
                  stroke="var(--rule)"
                  strokeWidth="1"
                />
              )
            })}
          </g>

          {/* Nodes */}
          {filteredNodes.map((node) => {
            const pos = positions.get(node.slug)
            if (!pos) return null
            const r = radius(node)
            const color = TYPE_COLORS[node.type] ?? "var(--ink-faint)"
            const isHovered = hovered === node.slug
            const isSelected = selected === node.slug
            const highlight = isHovered || isSelected

            return (
              <g
                key={node.slug}
                transform={`translate(${pos.x},${pos.y})`}
                className="cursor-pointer"
                onMouseEnter={() => setHovered(node.slug)}
                onMouseLeave={() => setHovered(null)}
                onClick={() => {
                  if (isSelected) {
                    router.push(node.slug)
                  } else {
                    setSelected(node.slug)
                  }
                }}
                role="button"
                aria-label={`Open ${node.title}`}
              >
                <circle
                  r={r + (highlight ? 3 : 0)}
                  fill={color}
                  opacity={highlight ? 1 : 0.72}
                  stroke={highlight ? "var(--ink)" : "transparent"}
                  strokeWidth="1.5"
                  style={{ transition: "r 0.15s, opacity 0.15s" }}
                />
                {(r > 10 || highlight) && (
                  <text
                    y={r + 12}
                    textAnchor="middle"
                    fontSize={10}
                    fill="var(--ink-quiet)"
                    fontFamily="var(--font-geist-mono)"
                    className="select-none pointer-events-none"
                  >
                    {node.title.length > 18 ? `${node.title.slice(0, 16)}…` : node.title}
                  </text>
                )}
              </g>
            )
          })}
        </svg>
      </div>

      {/* Selected node panel */}
      {selectedNode && (
        <div className="border border-rule bg-surface-tint p-5 grid gap-3 sm:grid-cols-[1fr_auto]">
          <div>
            <p className="label-meta text-rust capitalize">{selectedNode.type}</p>
            <p className="mt-2 font-display text-2xl text-ink">{selectedNode.title}</p>
            <p className="label-mono mt-2 text-[0.68rem] text-ink-faint">
              {selectedNode.backlinks} backlinks
            </p>
          </div>
          <div className="flex items-end gap-3">
            <button
              type="button"
              className="btn-outline text-sm"
              onClick={() => setSelected(null)}
            >
              Dismiss
            </button>
            <button
              type="button"
              className="btn-primary text-sm"
              onClick={() => router.push(selectedNode.slug)}
            >
              Open note
            </button>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="flex flex-wrap gap-4 border-t border-rule pt-4">
        {TYPES.map((type) => (
          <div key={type} className="flex items-center gap-2">
            <span
              className="size-3 rounded-full"
              style={{ background: TYPE_COLORS[type] }}
            />
            <span className="label-mono text-[0.66rem] text-ink-faint">{TYPE_LABELS[type]}</span>
          </div>
        ))}
        <span className="label-mono text-[0.66rem] text-ink-faint ml-4">
          Node size = backlink count. Click to select, click again to open.
        </span>
      </div>
    </div>
  )
}
