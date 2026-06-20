import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { Backlinks } from "@/components/backlinks";
import { MarkdownRenderer } from "@/components/markdown-renderer";
import { NoteCard } from "@/components/note-card";
import { TableOfContents, extractToc } from "@/components/table-of-contents";
import { TagList } from "@/components/tag-list";
import { getAllNotes, getNoteBySlug, getRelatedNotes } from "@/lib/content";
import { getBacklinks } from "@/lib/backlinks";

export function generateStaticParams() {
  return getAllNotes().map((note) => ({ slug: note.slug.replace(/^\//, "").split("/").slice(1) }));
}

type PageProps = { params: Promise<{ slug: string[] }> };
function slugFromParams(slug: string[]) { return `/wiki/${slug.join("/")}`; }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const note = getNoteBySlug(slugFromParams(slug));
  return note ? { title: note.title, description: note.description } : { title: "Not found" };
}

export default async function WikiNotePage({ params }: PageProps) {
  const { slug } = await params;
  const note = getNoteBySlug(slugFromParams(slug));
  if (!note) notFound();
  const crumbs = note.slug.replace(/^\//, "").split("/");
  const related = getRelatedNotes(note);
  return <div className="mx-auto grid max-w-[96rem] gap-10 px-4 py-8 sm:px-6 lg:px-8 xl:grid-cols-[minmax(0,1fr)_17rem]"><article className="mx-auto w-full max-w-3xl"><nav className="mb-8 flex flex-wrap items-center gap-1 text-sm text-muted-foreground" aria-label="Breadcrumb">{crumbs.map((crumb, index) => { const href = `/${crumbs.slice(0, index + 1).join("/")}`; const isLast = index === crumbs.length - 1; return <span key={href} className="flex items-center gap-1">{index > 0 ? <ChevronRight className="size-3.5" /> : null}{isLast ? <span className="text-foreground">{note.title}</span> : <Link href={href} className="hover:text-foreground">{crumb}</Link>}</span>; })}</nav><header className="mb-9 border-b pb-8"><div className="mb-4 flex flex-wrap items-center gap-3 text-sm text-muted-foreground"><span className="rounded-full bg-primary/10 px-3 py-1 font-medium capitalize text-primary">{note.type}</span>{note.updated ? <time dateTime={note.updated}>Updated {note.updated}</time> : null}</div><h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">{note.title}</h1>{note.description ? <p className="mt-5 text-lg leading-8 text-muted-foreground text-pretty">{note.description}</p> : null}<div className="mt-5"><TagList tags={note.tags} /></div></header><MarkdownRenderer content={note.rawContent} /><Backlinks backlinks={getBacklinks(note.slug)} />{related.length ? <section className="mt-14 border-t pt-8"><h2 className="text-lg font-semibold tracking-tight">Related notes</h2><div className="mt-4 grid gap-3 sm:grid-cols-2">{related.map((item) => <NoteCard key={item.slug} note={item} compact />)}</div></section> : null}</article><aside><TableOfContents items={extractToc(note.rawContent)} /></aside></div>;
}
