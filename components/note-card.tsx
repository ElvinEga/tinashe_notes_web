import Link from "next/link";
import type { Note } from "@/lib/content";
import { Card, CardContent } from "@/components/ui/card";
import { TagList } from "@/components/tag-list";
const typeLabels: Record<Note["type"], string> = { concept: "Concept", entity: "Entity", source: "Source", synthesis: "Synthesis", meta: "Meta" };
export function NoteCard({ note, compact = false }: { note: Pick<Note, "title" | "slug" | "description" | "type" | "tags" | "updated">; compact?: boolean }) {
  return <Card className="group relative h-full border-border/70 bg-card/80 transition-colors hover:border-primary/40 hover:bg-card"><CardContent className={compact ? "p-4" : "p-5"}><div className="mb-3 flex items-center justify-between gap-3 text-xs text-muted-foreground"><span className="rounded-full bg-secondary px-2 py-1 font-medium">{typeLabels[note.type]}</span>{note.updated ? <time dateTime={note.updated}>{note.updated}</time> : null}</div><h3 className="text-base font-semibold leading-snug tracking-tight text-card-foreground text-balance"><Link href={note.slug} className="outline-none before:absolute before:inset-0 focus-visible:ring-2 focus-visible:ring-ring">{note.title}</Link></h3>{note.description ? <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">{note.description}</p> : null}<div className="mt-4"><TagList tags={note.tags} limit={compact ? 3 : 5} /></div></CardContent></Card>;
}
