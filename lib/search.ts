import type { Note } from "@/lib/content";
import { getAllNotes } from "@/lib/content";
export type SearchDocument = { id: string; title: string; slug: string; type: Note["type"]; description: string; tags: string[]; aliases: string[]; text: string };
export function plainText(markdown: string): string { return markdown.replace(/```[\s\S]*?```/g, " ").replace(/!??\[\[([^\]|#]+)(?:#[^\]|]+)?(?:\|([^\]]+))?\]\]/g, "$2 $1").replace(/\[[^\]]+\]\([^)]+\)/g, " ").replace(/<[^>]+>/g, " ").replace(/[#>*_`~|\-[\]()]/g, " ").replace(/\s+/g, " ").trim(); }
export function getSearchDocuments(): SearchDocument[] { return getAllNotes().map((note) => ({ id: note.slug, title: note.title, slug: note.slug, type: note.type, description: note.description ?? "", tags: note.tags, aliases: note.aliases, text: plainText(note.rawContent) })); }
