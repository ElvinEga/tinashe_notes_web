import { Badge } from "@/components/ui/badge";
export function TagList({ tags, limit }: { tags: string[]; limit?: number }) {
  const visible = typeof limit === "number" ? tags.slice(0, limit) : tags;
  if (!visible.length) return null;
  return <div className="flex flex-wrap gap-1.5">{visible.map((tag) => <Badge key={tag} variant="secondary" className="rounded-full px-2.5 py-0.5 text-[0.72rem] font-medium text-muted-foreground">{tag}</Badge>)}</div>;
}
