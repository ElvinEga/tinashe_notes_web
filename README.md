# Tinashe Notes Web

A static-first Next.js site that publishes the public `wiki/` layer of the `tinashe_notes` Obsidian vault as a polished knowledge base.

## Stack

- Bun for package management and scripts
- Next.js App Router with TypeScript
- Tailwind CSS and shadcn/ui components
- Markdown files as the content source
- `gray-matter`, unified/remark/rehype, Shiki, and MiniSearch
- No database, no authentication, no CMS, no AI/RAG in v1

## Install

```bash
bun install
```

## Run locally

```bash
bun dev
```

Then open the local URL printed by Next.js.

## Point to the vault

Create `.env.local` from the example:

```bash
cp .env.local.example .env.local
```

Set the vault path if needed:

```env
OBSIDIAN_VAULT_PATH=../tinashe_notes
```

If the variable is missing, the app defaults to `../tinashe_notes`.

## Publishing rules

Published by default:

- `wiki/concepts/`
- `wiki/entities/`
- `wiki/sources/`
- `wiki/synthesis/`
- `wiki/meta/` when present and useful

Never published directly in v1:

- `notes/`
- `raw/`
- `Clippings/`
- `log.md`

Any wiki markdown file with `publish: false` in frontmatter is excluded. Wiki files without a `publish` field are published by default.

## Obsidian support

The renderer supports normal Markdown plus common Obsidian syntax:

- `[[Page]]`, `[[Page|Display]]`, and `[[Page#Heading]]` wikilinks
- `![[image.png]]` image embeds from `raw/assets/`, copied into `public/obsidian-assets/` when found
- `![[Some Note]]` note embeds rendered as preview links
- Callouts such as `> [!info] Title`, `> [!warning]`, and `> [!quote]`

Unresolved wikilinks and missing images render as visible placeholders instead of crashing the build.

## Wikilink resolution

The app builds a slug map from each published note's file name, frontmatter `title`, and frontmatter `aliases`. Resolved links point to the generated `/wiki/...` route. Broken links are styled as unresolved.

## Search

`/search` uses a client-side MiniSearch index generated from published note titles, descriptions, tags, aliases, and plain text note content. The global command search uses the same safe published-note index.

## Backlinks

Backlinks are built by parsing wikilinks across all published notes, resolving them through the slug map, and grouping inbound links per note. Note pages show a “Linked from” section when backlinks exist.

## Add shadcn components

```bash
bunx shadcn@latest add component-name
```

This project uses the shadcn v4/base preset with Tailwind CSS v4.

## Checks

```bash
bun lint
bun build
```

Both should pass before shipping changes.

## Known limitations

- Only public wiki folders are supported in v1.
- Note embeds link to notes instead of inlining full content.
- Search is client-side and intended for moderate vault sizes.
- Graph view and AI/RAG search are intentionally deferred.
