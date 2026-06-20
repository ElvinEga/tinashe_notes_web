import Link from "next/link";
import { BookOpen, Menu, Tags, Users, Library, Sparkles, Search } from "lucide-react";
import { getSearchDocuments } from "@/lib/search";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { CommandSearch } from "@/components/command-search";

const navLinks = [
  { href: "/concepts",  label: "Concepts",  icon: Tags },
  { href: "/entities",  label: "Entities",  icon: Users },
  { href: "/sources",   label: "Sources",   icon: Library },
  { href: "/synthesis", label: "Synthesis", icon: Sparkles },
  { href: "/search",    label: "Search",    icon: Search },
];

export function SiteHeader() {
  const docs = getSearchDocuments();

  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">

        {/* Logo */}
        <Link href="/" className="flex shrink-0 items-center gap-2.5 group">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-opacity group-hover:opacity-80">
            <BookOpen className="size-4" />
          </span>
          <span className="font-semibold tracking-tight">Tinashe Notes</span>
        </Link>

        {/* Center nav — hidden on mobile */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
          {navLinks.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="rounded-md px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              {label}
            </Link>
          ))}
        </nav>

        {/* Right — search + mobile hamburger */}
        <div className="flex items-center gap-2">
          <CommandSearch documents={docs} />

          {/* Mobile menu */}
          <Sheet>
            <SheetTrigger render={
              <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open navigation" />
            }>
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-72 p-6">
              <SheetHeader className="mb-6">
                <SheetTitle className="flex items-center gap-2.5">
                  <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                    <BookOpen className="size-3.5" />
                  </span>
                  Tinashe Notes
                </SheetTitle>
              </SheetHeader>
              <nav className="grid gap-1" aria-label="Mobile navigation">
                {navLinks.map(({ href, label, icon: Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                  >
                    <Icon className="size-4" />
                    {label}
                  </Link>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>

      </div>
    </header>
  );
}
