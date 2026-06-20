import { NoteCard } from "@/components/note-card";
import type { Backlink } from "@/lib/backlinks";
export function Backlinks({ backlinks }: { backlinks: Backlink[] }) {
  if (!backlinks.length) return null;
  return <section className="mt-14 border-t pt-8"><h2 className="text-lg font-semibold tracking-tight">Linked from</h2><div className="mt-4 grid gap-3 sm:grid-cols-2">{backlinks.map((note) => <NoteCard key={note.slug} note={note} compact />)}</div></section>;
}
