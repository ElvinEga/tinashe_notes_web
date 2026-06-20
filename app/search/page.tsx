import { SearchClient } from "@/components/search-client";
import { getSearchDocuments } from "@/lib/search";
export const metadata = { title: "Search" };
export default function SearchPage() { return <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"><div className="max-w-3xl"><p className="text-sm font-medium text-primary">Search</p><h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">Find a note</h1><p className="mt-4 text-lg leading-8 text-muted-foreground">Search titles, descriptions, aliases, tags, and note text from the published wiki.</p></div><div className="mt-8"><SearchClient documents={getSearchDocuments()} /></div></div>; }
