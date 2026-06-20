import Link from "next/link"

export function SiteFooter() {
  return (
    <footer className="border-t border-rule bg-page mt-auto">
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
              ["Timeline", "/timeline"],
              ["Search", "/search"],
              ["Maintenance", "/maintenance"],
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
  )
}
