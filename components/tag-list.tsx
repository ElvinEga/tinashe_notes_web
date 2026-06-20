import Link from "next/link"

export function TagList({
  tags,
  limit,
  linked = true,
}: {
  tags: string[]
  limit?: number
  linked?: boolean
}) {
  const visible = typeof limit === "number" ? tags.slice(0, limit) : tags
  if (!visible.length) return null

  return (
    <div className="flex flex-wrap gap-2">
      {visible.map((tag) =>
        linked ? (
          <Link
            key={tag}
            href={`/tags/${encodeURIComponent(tag)}`}
            className="label-mono text-[0.72rem] text-ink-quiet underline underline-offset-4 decoration-rule transition-colors hover:text-rust hover:decoration-rust"
          >
            #{tag}
          </Link>
        ) : (
          <span
            key={tag}
            className="label-mono text-[0.72rem] text-ink-quiet"
          >
            #{tag}
          </span>
        )
      )}
    </div>
  )
}
