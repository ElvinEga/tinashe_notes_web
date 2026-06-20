import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypePrettyCode from "rehype-pretty-code";
import rehypeSlug from "rehype-slug";
import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import { getSlugMap } from "@/lib/content";
import { transformObsidianMarkdown } from "@/lib/obsidian";
export async function MarkdownRenderer({ content }: { content: string }) {
  const file = await unified().use(remarkParse).use(remarkGfm).use(remarkRehype, { allowDangerousHtml: true }).use(rehypeSlug).use(rehypeAutolinkHeadings, { behavior: "append", properties: { className: ["heading-anchor"], ariaLabel: "Link to heading" }, content: { type: "text", value: "#" } }).use(rehypePrettyCode, { theme: "github-dark-default", keepBackground: false }).use(rehypeStringify, { allowDangerousHtml: true }).process(transformObsidianMarkdown(content, getSlugMap()));
  return <div className="prose-notes" dangerouslySetInnerHTML={{ __html: String(file) }} />;
}
