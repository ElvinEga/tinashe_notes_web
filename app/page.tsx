import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  BookOpen,
  Brain,
  Clock,
  FileText,
  Library,
  Network,
  Search,
  Sparkles,
  Tags,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"

export const metadata: Metadata = {
  title: "Tinashe Notes",
  description:
    "A living knowledge base of ideas, sources, concepts, and synthesis.",
}

const collections = [
  {
    title: "Concepts",
    description: "Core ideas, frameworks, theories, and mental models.",
    href: "/concepts",
    icon: Brain,
    count: "Concept pages",
  },
  {
    title: "Sources",
    description: "Summaries from articles, videos, books, and research.",
    href: "/sources",
    icon: FileText,
    count: "Source library",
  },
  {
    title: "Synthesis",
    description: "Multi-source analysis, patterns, and original thinking.",
    href: "/synthesis",
    icon: Network,
    count: "Deep notes",
  },
]

const featuredNotes = [
  {
    title: "Biblical Wealth Creation",
    type: "Concept",
    href: "/wiki/concepts/biblical-wealth-creation",
    description:
      "A growing framework around stewardship, money, discipline, and spiritual responsibility.",
    tags: ["wealth", "bible", "framework"],
  },
  {
    title: "Liquid Glass Design",
    type: "Concept",
    href: "/wiki/concepts/liquid-glass-design",
    description:
      "Notes on modern interface taste, visual hierarchy, depth, translucency, and design polish.",
    tags: ["design", "ui", "systems"],
  },
  {
    title: "Product Development Roadmap",
    type: "Synthesis",
    href: "/wiki/synthesis/product-development-roadmap",
    description:
      "A synthesis note for turning ideas into structured products, features, and execution paths.",
    tags: ["product", "strategy", "execution"],
  },
]

const recentNotes = [
  {
    title: "Typing Speed Improvement Research",
    href: "/wiki/synthesis/typing-speed-improvement-research",
    type: "Synthesis",
  },
  {
    title: "OpenAI Codex",
    href: "/wiki/entities/openai-codex",
    type: "Entity",
  },
  {
    title: "UI Design Systems",
    href: "/wiki/concepts/ui-design-systems",
    type: "Concept",
  },
  {
    title: "Bible Wealth Creation - Bible Money Rules",
    href: "/wiki/sources/bible-wealth-creation-bible-money-rules",
    type: "Source",
  },
]

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <section className="border-b">
        <div className="mx-auto flex max-w-7xl flex-col gap-10 px-6 py-8 md:px-10 lg:px-12">
          <nav className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex size-9 items-center justify-center rounded-2xl border bg-muted">
                <Brain className="size-4" />
              </div>
              <span className="text-sm font-semibold tracking-tight">
                Tinashe Notes
              </span>
            </Link>

            <div className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
              <Link href="/concepts" className="transition hover:text-foreground">
                Concepts
              </Link>
              <Link href="/sources" className="transition hover:text-foreground">
                Sources
              </Link>
              <Link href="/synthesis" className="transition hover:text-foreground">
                Synthesis
              </Link>
              <Link href="/search" className="transition hover:text-foreground">
                Search
              </Link>
            </div>
          </nav>

          <div className="grid gap-10 py-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:py-20">
            <div className="max-w-3xl">
              <Badge variant="secondary" className="mb-5 rounded-full px-3 py-1">
                <Sparkles className="mr-1 size-3.5" />
                Personal knowledge base
              </Badge>

              <h1 className="text-balance text-5xl font-semibold tracking-tight md:text-7xl">
                Tinashe Notes
              </h1>

              <p className="mt-6 max-w-2xl text-balance text-lg leading-8 text-muted-foreground md:text-xl">
                A living knowledge base of ideas, sources, concepts, and
                synthesis — built from an Obsidian vault and designed for deep
                reading, search, and connection.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg" className="rounded-full">
                  <Link href="/concepts">
                    Explore notes
                    <ArrowRight className="ml-2 size-4" />
                  </Link>
                </Button>

                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="rounded-full"
                >
                  <Link href="/search">
                    Search knowledge base
                    <Search className="ml-2 size-4" />
                  </Link>
                </Button>
              </div>
            </div>

            <Card className="overflow-hidden rounded-3xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Search className="size-5" />
                  Search the vault
                </CardTitle>
                <CardDescription>
                  Jump into concepts, sources, entities, and synthesis pages.
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    readOnly
                    placeholder="Search frequency, design, wealth, codex..."
                    className="h-12 rounded-2xl pl-10"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    "frequency",
                    "design systems",
                    "biblical wealth",
                    "openai codex",
                  ].map((term) => (
                    <Link
                      key={term}
                      href={`/search?q=${encodeURIComponent(term)}`}
                      className="rounded-2xl border bg-muted/40 px-4 py-3 text-sm transition hover:bg-muted"
                    >
                      {term}
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-12 md:px-10 lg:px-12">
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="rounded-3xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Library className="size-4" />
                Wiki-first
              </CardTitle>
              <CardDescription>
                Built around concepts, entities, sources, and synthesis — not
                just chronological blog posts.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="rounded-3xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <BookOpen className="size-4" />
                Markdown-native
              </CardTitle>
              <CardDescription>
                Keeps Obsidian as the source of truth while the website handles
                presentation and navigation.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="rounded-3xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Tags className="size-4" />
                Connected notes
              </CardTitle>
              <CardDescription>
                Designed for wikilinks, tags, backlinks, and search as the
                knowledge base grows.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-6 py-8 md:px-10 lg:grid-cols-[0.95fr_1.05fr] lg:px-12">
        <div>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">
                Collections
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Browse the public sections of the knowledge base.
              </p>
            </div>
          </div>

          <div className="grid gap-4">
            {collections.map((collection) => {
              const Icon = collection.icon

              return (
                <Link key={collection.title} href={collection.href}>
                  <Card className="rounded-3xl transition hover:-translate-y-0.5 hover:bg-muted/40">
                    <CardHeader className="flex flex-row items-start gap-4 space-y-0">
                      <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl border bg-background">
                        <Icon className="size-5" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-4">
                          <CardTitle className="text-base">
                            {collection.title}
                          </CardTitle>
                          <ArrowRight className="size-4 text-muted-foreground" />
                        </div>

                        <CardDescription className="mt-1">
                          {collection.description}
                        </CardDescription>

                        <Badge variant="outline" className="mt-3 rounded-full">
                          {collection.count}
                        </Badge>
                      </div>
                    </CardHeader>
                  </Card>
                </Link>
              )
            })}
          </div>
        </div>

        <div>
          <div className="mb-5">
            <h2 className="text-2xl font-semibold tracking-tight">
              Featured notes
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              A few starting points from the vault.
            </p>
          </div>

          <div className="grid gap-4">
            {featuredNotes.map((note) => (
              <Link key={note.title} href={note.href}>
                <Card className="rounded-3xl transition hover:-translate-y-0.5 hover:bg-muted/40">
                  <CardHeader>
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <Badge variant="secondary" className="rounded-full">
                        {note.type}
                      </Badge>
                      <ArrowRight className="size-4 text-muted-foreground" />
                    </div>

                    <CardTitle>{note.title}</CardTitle>
                    <CardDescription className="leading-6">
                      {note.description}
                    </CardDescription>
                  </CardHeader>

                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {note.tags.map((tag) => (
                        <Badge
                          key={tag}
                          variant="outline"
                          className="rounded-full"
                        >
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-12 md:px-10 lg:px-12">
        <Card className="rounded-3xl">
          <CardHeader>
            <div className="flex items-center justify-between gap-4">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="size-5" />
                  Recently updated
                </CardTitle>
                <CardDescription>
                  Recent entry points while the full content loader is being
                  connected.
                </CardDescription>
              </div>

              <Button asChild variant="outline" className="hidden rounded-full sm:flex">
                <Link href="/search">View all</Link>
              </Button>
            </div>
          </CardHeader>

          <CardContent>
            <div className="space-y-1">
              {recentNotes.map((note, index) => (
                <div key={note.title}>
                  <Link
                    href={note.href}
                    className="flex items-center justify-between gap-4 rounded-2xl px-3 py-3 transition hover:bg-muted"
                  >
                    <div>
                      <p className="font-medium">{note.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {note.type}
                      </p>
                    </div>

                    <ArrowRight className="size-4 text-muted-foreground" />
                  </Link>

                  {index < recentNotes.length - 1 ? <Separator /> : null}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </section>
    </main>
  )
}
