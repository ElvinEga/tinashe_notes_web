"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, X } from "lucide-react"
import { CommandSearch } from "@/components/command-search"
import type { SearchDocument } from "@/lib/search"

const navLinks = [
  { href: "/concepts",    label: "Concepts" },
  { href: "/entities",    label: "Entities" },
  { href: "/sources",     label: "Sources" },
  { href: "/synthesis",   label: "Synthesis" },
  { href: "/raw",         label: "Raw" },
  { href: "/clippings",   label: "Clippings" },
  { href: "/assets",      label: "Assets" },
  { href: "/tags",        label: "Tags" },
  { href: "/graph",       label: "Graph" },
  { href: "/search",      label: "Search" },
]

export function EditorialMasthead({ searchDocuments = [] }: { searchDocuments?: SearchDocument[] }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()



  // Close on Escape
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMobileOpen(false)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [])

  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-page/92 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="flex min-h-14 items-center justify-between gap-5">

          {/* Brand mark */}
          <Link href="/" className="group flex min-w-0 shrink-0 items-center gap-3" aria-label="Tinashe Notes home">
            <span className="grid size-8 shrink-0 place-items-center border border-ink bg-ink font-display text-base font-semibold leading-none text-page transition-colors group-hover:bg-rust group-hover:border-rust">
              T.
            </span>
            <span className="block font-display text-xl leading-none tracking-tight text-ink transition-colors group-hover:text-rust">
              Tinashe Notes
            </span>
          </Link>

          {/* Desktop nav — visible xl+ */}
          <nav className="hidden items-center gap-1 xl:flex" aria-label="Primary navigation">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`nav-link rounded px-2.5 py-1.5 ${pathname === link.href ? "text-rust" : ""}`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right: search trigger + hamburger (below xl) */}
          <div className="flex items-center gap-4">
            <CommandSearch documents={searchDocuments} />
            <button
              type="button"
              className="flex size-8 items-center justify-center text-ink-quiet transition-colors hover:text-rust xl:hidden"
              aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((v) => !v)}
            >
              {mobileOpen ? <X className="size-4" /> : <Menu className="size-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile nav drawer */}
      {mobileOpen && (
        <nav
          className="border-t border-rule bg-page xl:hidden"
          aria-label="Mobile navigation"
        >
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-px border-b border-rule bg-rule px-0 sm:grid-cols-3 md:grid-cols-4">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`bg-page px-5 py-4 nav-link text-sm ${pathname === link.href ? "text-rust" : ""}`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  )
}
