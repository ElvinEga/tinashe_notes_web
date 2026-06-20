import { slugify } from "@/lib/slug"

export type TocItem = { id: string; text: string; level: number }

export function extractToc(markdown: string): TocItem[] {
  return markdown
    .split("\n")
    .map((line) => line.match(/^(#{2,3})\s+(.+)$/))
    .filter(Boolean)
    .map((match) => {
      const text = (match?.[2] ?? "").replace(/[#*_`[\]]/g, "").trim()
      return { id: slugify(text), text, level: match?.[1].length ?? 2 }
    })
    .filter((item) => item.text)
}

export function TableOfContents({ items }: { items: TocItem[] }) {
  if (!items.length) return null
  return (
    <nav aria-label="Table of contents">
      <ol className="space-y-0 border-l border-rule">
        {items.map((item) => (
          <li key={`${item.id}-${item.text}`}>
            <a
              href={`#${item.id}`}
              className={`block py-2 label-mono text-[0.72rem] text-ink-quiet transition-colors hover:text-rust ${
                item.level === 3 ? "pl-6" : "pl-4"
              }`}
            >
              {item.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
