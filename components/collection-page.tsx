import { getNotesByType, type NoteType } from "@/lib/content";
import { NoteCard } from "@/components/note-card";
export function CollectionPage({ type, title, description }: { type: NoteType; title: string; description: string }) {
  const notes = getNotesByType(type);
  return <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"><div className="max-w-3xl"><p className="text-sm font-medium text-primary">{notes.length} notes</p><h1 className="mt-3 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">{title}</h1><p className="mt-4 text-lg leading-8 text-muted-foreground">{description}</p></div><div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{notes.map((note) => <NoteCard key={note.slug} note={note} />)}</div>{!notes.length ? <p className="mt-8 rounded-xl border bg-card p-6 text-muted-foreground">No published notes in this collection yet.</p> : null}</div>;
}
