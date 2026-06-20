import { slugify } from "@/lib/slug";
export type TocItem = { id: string; text: string; level: number };
export function extractToc(markdown: string): TocItem[] { return markdown.split("\n").map((line) => line.match(/^(#{2,3})\s+(.+)$/)).filter(Boolean).map((match) => { const text = (match?.[2] ?? "").replace(/[#*_`\[\]]/g, "").trim(); return { id: slugify(text), text, level: match?.[1].length ?? 2 }; }).filter((item) => item.text); }
export function TableOfContents({ items }: { items: TocItem[] }) {
  if (!items.length) return null;
  return <nav aria-label="Table of contents" className="sticky top-24 hidden max-h-[calc(100vh-8rem)] overflow-auto pr-2 text-sm xl:block"><p className="mb-3 font-medium text-foreground">On this page</p><ol className="space-y-2 border-l pl-4 text-muted-foreground">{items.map((item) => <li key={`${item.id}-${item.text}`} className={item.level === 3 ? "pl-3" : undefined}><a href={`#${item.id}`} className="transition-colors hover:text-foreground">{item.text}</a></li>)}</ol></nav>;
}
