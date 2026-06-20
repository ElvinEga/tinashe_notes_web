import Link from "next/link"

const navLinks = [
  { href: "/concepts", label: "Concepts" },
  { href: "/entities", label: "Entities" },
  { href: "/sources", label: "Sources" },
  { href: "/synthesis", label: "Synthesis" },
  { href: "/raw", label: "Raw" },
  { href: "/clippings", label: "Clippings" },
  { href: "/assets", label: "Assets" },
  { href: "/search", label: "Search" },
]


export function EditorialMasthead() {
  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-page/92 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="flex min-h-20 items-center justify-between gap-5 py-4">
          <Link href="/" className="group flex min-w-0 items-center gap-4" aria-label="Tinashe Notes home">
            <span className="grid size-11 shrink-0 place-items-center border border-ink bg-ink text-lg font-semibold leading-none text-page transition-colors group-hover:bg-rust group-hover:text-page">
              T.
            </span>
            <span className="min-w-0">
              <span className="block font-display text-2xl leading-none tracking-tight text-ink sm:text-3xl">
                Tinashe Notes
              </span>
              <span className="mt-1 hidden max-w-[42ch] text-sm leading-snug text-ink-quiet md:block">
                a living knowledge base of ideas, sources, concepts, and synthesis
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-5 xl:flex" aria-label="Primary navigation">
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href} className="nav-link">
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

      </div>
    </header>
  )
}
