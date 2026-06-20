import fs from "node:fs";
import path from "node:path";
import type { Note } from "@/lib/content";
import { getVaultPath } from "@/lib/content";
import { lookupKey, slugify } from "@/lib/slug";

export type Wikilink = { raw: string; target: string; display: string; heading?: string; embed: boolean };
const IMAGE_EXTENSIONS = new Set(["png", "jpg", "jpeg", "gif", "webp", "svg", "avif"]);

export function parseWikilinks(content: string): Wikilink[] {
  const links: Wikilink[] = [];
  const regex = /(!?)\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(content))) {
    const [, bang, targetPart, displayPart] = match;
    const [target, heading] = (targetPart ?? "").split("#");
    links.push({ raw: match[0], target: target.trim(), heading: heading?.trim(), display: displayPart?.trim() || heading || target.trim(), embed: bang === "!" });
  }
  return links;
}
export function resolveWikilink(target: string, slugMap: Map<string, string>): string | undefined { const clean = target.replace(/\.mdx?$/i, "").trim(); return clean ? slugMap.get(lookupKey(clean)) ?? slugMap.get(slugify(clean)) : undefined; }
function anchorFor(heading?: string) { return heading ? `#${slugify(heading)}` : ""; }
function isImageTarget(target: string) { const ext = target.split(".").pop()?.toLowerCase(); return !!ext && IMAGE_EXTENSIONS.has(ext); }
function escapeHtml(value: string) { return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
function copyAssetToPublic(target: string): string | undefined {
  const assetName = path.basename(target);
  const assetPath = path.join(getVaultPath(), "raw", "assets", assetName);
  if (!fs.existsSync(assetPath)) return undefined;
  const publicDir = path.join(/*turbopackIgnore: true*/ process.cwd(), "public", "obsidian-assets");
  fs.mkdirSync(publicDir, { recursive: true });
  const safeName = `${slugify(path.basename(assetName, path.extname(assetName)))}${path.extname(assetName).toLowerCase()}`;
  const destination = path.join(publicDir, safeName);
  if (!fs.existsSync(destination)) fs.copyFileSync(assetPath, destination);
  return `/obsidian-assets/${safeName}`;
}
function renderCallouts(markdown: string): string {
  const lines = markdown.split("\n");
  const output: string[] = [];
  for (let index = 0; index < lines.length; index += 1) {
    const match = lines[index]?.match(/^>\s*\[!(info|note|tip|warning|danger|quote)\]\s*(.*)$/i);
    if (!match) { output.push(lines[index] ?? ""); continue; }
    const type = match[1].toLowerCase();
    const title = match[2]?.trim() || type[0].toUpperCase() + type.slice(1);
    const body: string[] = [];
    while (index + 1 < lines.length && /^>/.test(lines[index + 1] ?? "")) { index += 1; body.push((lines[index] ?? "").replace(/^>\s?/, "")); }
    output.push(`<div class="callout callout-${type}"><div class="callout-title">${escapeHtml(title)}</div>\n\n${body.join("\n")}\n</div>`);
  }
  return output.join("\n");
}
export function transformObsidianMarkdown(content: string, slugMap: Map<string, string>): string {
  const withLinks = content.replace(/(!?)\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_raw, bang: string, targetPart: string, displayPart?: string) => {
    const [target, heading] = targetPart.split("#");
    const cleanTarget = target.trim();
    const display = (displayPart?.trim() || heading?.trim() || cleanTarget).trim();
    if (bang === "!" && isImageTarget(cleanTarget)) { const src = copyAssetToPublic(cleanTarget); return src ? `![${display}](${src})` : `<span class="missing-image">Missing image: ${escapeHtml(cleanTarget)}</span>`; }
    const resolved = resolveWikilink(cleanTarget, slugMap);
    if (bang === "!") return resolved ? `<a class="note-embed" href="${resolved}${anchorFor(heading)}"><span>Embedded note</span><strong>${escapeHtml(display)}</strong></a>` : `<span class="note-embed unresolved-link"><span>Missing note</span><strong>${escapeHtml(display)}</strong></span>`;
    return resolved ? `[${display}](${resolved}${anchorFor(heading)})` : `<span class="unresolved-link">${escapeHtml(display)}</span>`;
  });
  return renderCallouts(withLinks);
}
export function extractOutgoingSlugs(note: Note, slugMap: Map<string, string>): string[] { return [...new Set(parseWikilinks(note.rawContent).filter((link) => !isImageTarget(link.target)).map((link) => resolveWikilink(link.target, slugMap)).filter(Boolean) as string[])]; }
