import path from "node:path";

export function slugify(value: string): string {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "untitled";
}

export function pathToSlug(relativePath: string): string {
  const normalized = relativePath.split(path.sep).join("/").replace(/\.mdx?$/i, "");
  return `/${normalized.split("/").map(slugify).join("/")}`;
}

export function lookupKey(value: string): string {
  return slugify(value.replace(/\.mdx?$/i, "").split("#")[0] ?? "");
}
