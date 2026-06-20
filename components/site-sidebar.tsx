import Link from "next/link";
import { BookOpen, FileText, Home, Library, Search, Sparkles, Tags, Users } from "lucide-react";
import { getAllNotes, getNotesByType } from "@/lib/content";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/", label: "Home", icon: Home },
  { href: "/concepts", label: "Concepts", icon: Tags },
  { href: "/entities", label: "Entities", icon: Users },
  { href: "/sources", label: "Sources", icon: Library },
  { href: "/synthesis", label: "Synthesis", icon: Sparkles },
  { href: "/search", label: "Search", icon: Search },
];

export function SiteSidebar({ className }: { className?: string }) {
  const counts: Record<string, number> = {
    Concepts: getNotesByType("concept").length,
    Entities: getNotesByType("entity").length,
    Sources: getNotesByType("source").length,
    Synthesis: getNotesByType("synthesis").length,
  };

  return (
    <aside className={cn("flex h-full flex-col gap-6", className)}>
      <Link href="/" className="group flex items-center gap-3 px-2">
        <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground"><BookOpen className="size-4" /></span>
        <span><span className="block text-sm font-semibold tracking-tight">Tinashe Notes</span><span className="block text-xs text-muted-foreground">Public wiki</span></span>
      </Link>
      <nav className="grid gap-1" aria-label="Main navigation">
        {nav.map((item) => { const Icon = item.icon; return <Link key={item.href} href={item.href} className="flex items-center justify-between rounded-lg px-2.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"><span className="flex items-center gap-2.5"><Icon className="size-4" />{item.label}</span>{counts[item.label] ? <span className="text-xs tabular-nums">{counts[item.label]}</span> : null}</Link>; })}
      </nav>
      <div className="mt-auto hidden min-h-0 rounded-xl border bg-card/60 p-3 lg:block">
        <div className="mb-3 flex items-center gap-2 text-xs font-medium text-muted-foreground"><FileText className="size-3.5" />Recent notes</div>
        <div className="grid gap-2">{getAllNotes().slice(0, 8).map((note) => <Link key={note.slug} href={note.slug} className="line-clamp-2 rounded-md px-2 py-1.5 text-xs leading-5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground">{note.title}</Link>)}</div>
      </div>
    </aside>
  );
}
