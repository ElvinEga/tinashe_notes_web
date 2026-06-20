# Tinashe Notes Web

A static-first Next.js site that publishes the public `wiki/` layer of the `tinashe_notes` Obsidian vault as a polished, premium knowledge base.

## Stack

- **Runtime & Tooling**: Bun for package management, running scripts, and development
- **Framework**: Next.js App Router with TypeScript
- **Styling**: Tailwind CSS with vanilla CSS control
- **UI Primitives**: shadcn/ui components (using Tailwind CSS v4 & base-ui)
- **Markdown Pipeline**: unified, remark-parse, remark-gfm, remark-rehype, rehype-slug, rehype-autolink-headings, rehype-pretty-code, and Shiki
- **Search**: MiniSearch client-side search indexing
- **No Database / Authentication / AI**: Static-first publishing directly from read-only filesystem

## Install

```bash
bun install
```

## Run locally

```bash
bun dev
```

## Point to the Vault

Create `.env.local` from the template:

```bash
cp .env.local.example .env.local
```

Set the vault path (default is `../tinashe_notes`):

```env
OBSIDIAN_VAULT_PATH=../tinashe_notes
ENABLE_ARCHIVE_PAGES=true
```

## Asset Sync Script

Attachments, diagrams, and assets are stored in `raw/assets/` in the vault. Run the sync script to safe-copy assets to the Next.js `public/vault-assets/` folder prior to building:

```bash
bun sync:assets
```

*Note: The script runs automatically during the production build step.*

## Publishing Rules

Published by default:
- `wiki/concepts/`
- `wiki/entities/`
- `wiki/sources/`
- `wiki/synthesis/`
- `wiki/meta/` (when useful and safe)

Never published directly (gated behind `ENABLE_ARCHIVE_PAGES=true` in development/staging, excluded from production):
- `notes/`
- `raw/`
- `Clippings/`
- `log.md`

Any markdown file with `publish: false` in frontmatter is excluded. Wiki files without a `publish` field are published by default.

## Supported Obsidian Syntax

- **Wikilinks**: `[[Page Name]]`, `[[Page Name|Display Text]]`, and `[[Page Name#Heading]]`
- **Image Embeds**: `![[image.png]]` from `raw/assets/`, resolved dynamically and copied safely
- **Note Embeds**: `![[Some Note]]` rendered as small preview cards
- **Callouts**: Common callouts like `[!info]`, `[!note]`, `[!tip]`, `[!warning]`, `[!danger]`, `[!quote]` styled elegantly

Unresolved wikilinks and missing images render as distinct, safe placeholders instead of crashing the build.

## Core Features

### 1. Global Command Search (Cmd+K)
Search notes, clippings, raw sources, and assets from anywhere on the site. Pressing `Cmd+K` (or `Ctrl+K` on Windows/Linux) triggers an overlay modal dialog with fuzzy matching and category tags.

### 2. Interactive Asset Gallery
Allows searching and filtering of attachments by kind (`Images`, `PDFs`, `Audio`, `Video`, `Other Files`). Displays sizes and paths, and lists where assets are referenced.

### 3. Source Lineage
Tracks relationships and citations bidirectionally. Notes, clippings, raw files, and assets display a trace showing which upstream sources they are **Derived from** and which downstream notes they are **Used in**.

### 4. Interactive Knowledge Graph
A fully interactive SVG force-directed knowledge network representing wiki notes and links. Color-coded by note type (Concept, Entity, Source, Synthesis). Supports filtering, clicking nodes to highlight connections, and navigation.

### 5. Maintenance & Diagnostics Dashboard
Access `/maintenance` from the footer to run vault integrity checks:
- **Broken Wikilinks**: Finds wiki links that point to missing pages.
- **Orphan Notes**: Flag notes that have no inbound links.
- **Missing Metadata**: Lists notes missing `title`, `description`, or `tags` in frontmatter.
- **Duplicate Titles**: Identifies notes sharing identical names.
- **Unprocessed Clippings**: Lists clippings lacking tags.
- **Unreferenced Assets**: Lists attachments that are never linked/embedded in markdown.
- **Large Files**: Highlights files exceeding safe size thresholds.

### 6. Wiki Chronicle Timeline
Access `/timeline` from the footer to see a chronological journal of vault changes. Parses `log.md` and links modified pages directly to their wiki URLs.

## Checks Before Shippping

Ensure typescript compiles and lint rules pass before building:

```bash
bun lint
bun build
```
