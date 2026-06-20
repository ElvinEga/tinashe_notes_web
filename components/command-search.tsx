"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import MiniSearch from "minisearch";
import { Search } from "lucide-react";
import type { SearchDocument } from "@/lib/search";
import { Button } from "@/components/ui/button";
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";

export function CommandSearch({ documents }: { documents: SearchDocument[] }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const router = useRouter();
  const search = useMemo(() => {
    const mini = new MiniSearch<SearchDocument>({
      fields: ["title", "description", "tags", "aliases", "text"],
      storeFields: ["title", "slug", "type", "description"],
      searchOptions: { boost: { title: 3, tags: 2 }, prefix: true, fuzzy: 0.2 },
    });
    mini.addAll(documents);
    return mini;
  }, [documents]);
  const results = query.trim() ? search.search(query).slice(0, 8) : documents.slice(0, 8);

  return (
    <>
      <Button variant="outline" className="hidden h-9 min-w-56 justify-start rounded-xl text-muted-foreground md:flex" onClick={() => setOpen(true)}><Search className="mr-2 size-4" />Search notes</Button>
      <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setOpen(true)} aria-label="Search notes"><Search className="size-4" /></Button>
      <CommandDialog open={open} onOpenChange={setOpen} title="Search notes" description="Search the public wiki">
        <Command shouldFilter={false}>
          <CommandInput value={query} onValueChange={setQuery} placeholder="Search notes..." />
          <CommandList>
            <CommandEmpty>No notes found.</CommandEmpty>
            <CommandGroup heading="Notes">
              {results.map((result) => (
                <CommandItem key={String(result.slug)} value={String(result.slug)} onSelect={() => { setOpen(false); router.push(String(result.slug)); }} className="flex-col items-start gap-1 py-2">
                  <span className="font-medium">{String(result.title)}</span>
                  <span className="line-clamp-1 text-xs text-muted-foreground">{String(result.description ?? result.type ?? "")}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
