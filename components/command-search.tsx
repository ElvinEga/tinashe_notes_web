"use client";

import { useMemo, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import MiniSearch from "minisearch";
import { Search } from "lucide-react";
import type { SearchDocument } from "@/lib/search";
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";

export function CommandSearch({ documents }: { documents: SearchDocument[] }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const router = useRouter();

  // Listen for Cmd+K or Ctrl+K to toggle the command palette
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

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

  const typeLabels: Record<string, string> = {
    concept: "Concept",
    entity: "Entity",
    source: "Source",
    synthesis: "Synthesis",
    raw: "Raw",
    clipping: "Clipping",
    asset: "Asset",
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="hidden md:flex items-center gap-2 rounded-sm border border-rule bg-surface-tint px-3 py-1.5 font-mono text-[0.72rem] text-ink-quiet hover:text-rust hover:border-rust/40 transition-colors"
        aria-label="Search notes"
      >
        <Search className="size-3.5" />
        <span className="label-meta tracking-normal text-[0.66rem]">Search...</span>
        <kbd className="pointer-events-none select-none rounded bg-page px-1.5 py-0.5 text-[9px] font-mono text-ink-faint border border-rule">
          ⌘K
        </kbd>
      </button>
      <button
        onClick={() => setOpen(true)}
        className="flex md:hidden size-8 items-center justify-center text-ink-quiet transition-colors hover:text-rust"
        aria-label="Search notes"
      >
        <Search className="size-4" />
      </button>

      <CommandDialog open={open} onOpenChange={setOpen} title="Search notes" description="Search the public wiki">
        <Command shouldFilter={false} className="bg-page text-ink border border-rule">
          <CommandInput
            value={query}
            onValueChange={setQuery}
            placeholder="Type to search..."
            className="font-serif text-ink"
          />
          <CommandList className="border-t border-rule bg-page">
            <CommandEmpty className="py-6 text-center text-sm text-ink-quiet">No results found.</CommandEmpty>
            <CommandGroup heading="Results" className="text-ink">
              {results.map((result) => {
                const typeLabel = typeLabels[result.type] || String(result.type);
                return (
                  <CommandItem
                    key={String(result.slug)}
                    value={String(result.slug)}
                    onSelect={() => {
                      setOpen(false);
                      router.push(String(result.slug));
                    }}
                    className="flex flex-col items-start gap-1 py-2 px-3 cursor-pointer transition-colors hover:bg-surface-tint data-selected:bg-surface-tint!"
                  >
                    <div className="flex w-full items-baseline justify-between gap-4">
                      <span className="font-display font-semibold text-sm text-ink">{String(result.title)}</span>
                      <span className="label-meta text-[0.6rem] text-rust shrink-0">{typeLabel}</span>
                    </div>
                    {result.description && (
                      <span className="line-clamp-1 text-xs text-ink-quiet">{String(result.description)}</span>
                    )}
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
