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
import { Separator } from "@/components/ui/separator"
import { SearchClient } from "@/components/search-client"
import { getNoteBySlug, getNotesByType, getRecentNotes, type Note } from "@/lib/content"
import { getSearchDocuments } from "@/lib/search"

export const metadata: Metadata = {
  title: "Tinashe Notes",
  description:
    "A living knowledge base of ideas, sources, concepts, and synthesis.",
}

const featuredSlugs = [
  "/wiki/concepts/biblical-wealth-creation",
  "/wiki/concepts/liquid-glass-design",
  "/wiki/synthesis/product-development-roadmap",
]

const searchTerms = ["frequency", "design systems", "biblical wealth", "openai codex"]

export default function HomePage() {
  const conceptCount = getNotesByType("concept").length
  const entityCount = getNotesByType("entity").length
  const sourceCount = getNotesByType("source").length
  const synthesisCount = getNotesByType("synthesis").length
  const recentNotes = getRecentNotes(4)
  const featuredNotes = featuredSlugs
    .map((slug) => getNoteBySlug(slug))
    .filter(Boolean) as Note[]

  const collections = [
    {
      title: "Concepts",
      description: "Core ideas, frameworks, theories, and mental models.",
      href: "/concepts",
      icon: Brain,
      count: `${conceptCount} concept notes`,
    },
    {
      title: "Sources",
      description: "Summaries from articles, videos, books, and research.",
      href: "/sources",
      icon: FileText,
      count: `${sourceCount} source notes`,
    },
    {
      title: "Synthesis",
      description: "Multi-source analysis, patterns, and original thinking.",
      href: "/synthesis",
      icon: Network,
      count: `${synthesisCount} synthesis notes`,
    },
  ]

  return (
    <div className="min-h-screen bg-background text-foreground">
      <section className="border-b">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 md:px-10 lg:grid-cols-[1.1fr_0.9fr] lg:px-12 lg:py-20">
          <div className="max-w-3xl self-center">
            <Badge variant="secondary" className="mb-5 rounded-full px-3 py-1">
              <Sparkles className="mr-1 size-3.5" />
              Personal knowledge base
            </Badge>

            <h1 className="text-balance text-5xl font-semibold tracking-tight md:text-7xl">
              Tinashe Notes
            </h1>

            <p className="mt-6 max-w-2xl text-balance text-lg leading-8 text-muted-foreground md:text-xl">
              A living knowledge base of ideas, sources, concepts, and synthesis,
              built from an Obsidian vault for deep reading, search, and connection.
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

            <div className="mt-10 flex flex-wrap gap-3 text-sm text-muted-foreground">
              <Stat label="concepts" value={conceptCount} />
              <Stat label="entities" value={entityCount} />
              <Stat label="sources" value={sourceCount} />
              <Stat label="synthesis" value={synthesisCount} />
            </div>
          </div>

          <Card className="overflow-hidden rounded-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="size-5" />
                Search the vault
              </CardTitle>
              <CardDescription>
                Jump into concepts, sources, entities, and synthesis pages.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-5">
              <SearchClient documents={getSearchDocuments()} compact />
              <div className="flex flex-wrap gap-2">
                {searchTerms.map((term) => (
                  <Link
                    key={term}
                    href={`/search?q=${encodeURIComponent(term)}`}
                    className="inline-flex min-h-11 items-center rounded-full border bg-muted/40 px-3 py-1.5 text-sm text-muted-foreground transition hover:bg-muted hover:text-foreground"
                  >
                    {term}
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-10 md:px-10 lg:px-12">
        <div className="grid gap-4 md:grid-cols-3">
          <FeatureCard
            icon={Library}
            title="Wiki-first"
            description="Built around concepts, entities, sources, and synthesis instead of chronological posts."
          />
          <FeatureCard
            icon={BookOpen}
            title="Markdown-native"
            description="Obsidian stays the source of truth. The website handles presentation and navigation."
          />
          <FeatureCard
            icon={Tags}
            title="Connected notes"
            description="Wikilinks, tags, backlinks, and search make the knowledge base easier to traverse."
          />
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-6 py-8 md:px-10 lg:grid-cols-[0.95fr_1.05fr] lg:px-12">
        <div>
          <SectionHeader
            title="Collections"
            description="Browse the public sections of the knowledge base."
          />

          <div className="grid gap-4">
            {collections.map((collection) => {
              const Icon = collection.icon

              return (
                <Link key={collection.title} href={collection.href}>
                  <Card className="rounded-xl transition hover:-translate-y-0.5 hover:bg-muted/40">
                    <CardHeader className="flex flex-row items-start gap-4 space-y-0">
                      <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border bg-background">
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
          <SectionHeader
            title="Featured notes"
            description="A few starting points from the vault."
          />

          <div className="grid gap-4">
            {featuredNotes.map((note) => (
              <Link key={note.slug} href={note.slug}>
                <Card className="rounded-xl transition hover:-translate-y-0.5 hover:bg-muted/40">
                  <CardHeader>
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <Badge variant="secondary" className="rounded-full capitalize">
                        {note.type}
                      </Badge>
                      <ArrowRight className="size-4 text-muted-foreground" />
                    </div>

                    <CardTitle>{note.title}</CardTitle>
                    <CardDescription className="leading-6">
                      {note.description}
                    </CardDescription>
                  </CardHeader>

                  {note.tags.length ? (
                    <CardContent>
                      <div className="flex flex-wrap gap-2">
                        {note.tags.slice(0, 4).map((tag) => (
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
                  ) : null}
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-12 md:px-10 lg:px-12">
        <Card className="rounded-xl">
          <CardHeader>
            <div className="flex items-center justify-between gap-4">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="size-5" />
                  Recently updated
                </CardTitle>
                <CardDescription>
                  Fresh entry points from the published wiki.
                </CardDescription>
              </div>

              <Button asChild variant="outline" className="hidden rounded-full sm:flex">
                <Link href="/search">Browse all notes</Link>
              </Button>
            </div>
          </CardHeader>

          <CardContent>
            <div className="space-y-1">
              {recentNotes.map((note, index) => (
                <div key={note.slug}>
                  <Link
                    href={note.slug}
                    className="flex min-h-12 items-center justify-between gap-4 rounded-xl px-3 py-3 transition hover:bg-muted"
                  >
                    <div>
                      <p className="font-medium">{note.title}</p>
                      <p className="text-sm capitalize text-muted-foreground">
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
    </div>
  )
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <span className="rounded-full border bg-card px-3 py-1.5">
      <strong className="font-semibold text-foreground">{value}</strong> {label}
    </span>
  )
}

function FeatureCard({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof Library
  title: string
  description: string
}) {
  return (
    <Card className="rounded-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Icon className="size-4" />
          {title}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
    </Card>
  )
}

function SectionHeader({ title, description }: { title: string; description: string }) {
  return (
    <div className="mb-5">
      <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
      <p className="mt-2 text-sm text-muted-foreground">{description}</p>
    </div>
  )
}
