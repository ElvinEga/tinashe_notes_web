---
name: Tinashe Notes Web
description: A calm public knowledge base for an Obsidian wiki.
colors:
  background: "oklch(1 0 0)"
  foreground: "oklch(.185 .018 155)"
  card: "oklch(.992 .003 150)"
  primary: "oklch(.4 .106 150)"
  primary-foreground: "oklch(.99 0 0)"
  secondary: "oklch(.965 .008 150)"
  muted: "oklch(.955 .006 150)"
  muted-foreground: "oklch(.43 .024 155)"
  accent: "oklch(.82 .13 92)"
  border: "oklch(.9 .01 150)"
  dark-background: "oklch(.12 .008 150)"
  dark-foreground: "oklch(.94 .006 150)"
typography:
  display:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "clamp(3rem, 8vw, 4.5rem)"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.35
  body:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.75
  mono:
    fontFamily: "Geist Mono, ui-monospace, monospace"
    fontSize: "0.875rem"
    fontWeight: 400
rounded:
  sm: "7px"
  md: "10px"
  lg: "12px"
  xl: "16px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  page-x: "clamp(24px, 4vw, 48px)"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "9999px"
    padding: "0 16px"
    height: "36px"
  button-outline:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "9999px"
    padding: "0 16px"
    height: "36px"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "16px"
    padding: "24px"
  input:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "16px"
    height: "48px"
---

# Design System: Tinashe Notes Web

## 1. Overview

**Creative North Star: "The Quiet Research Library"**

Tinashe Notes Web should feel like a cultivated reading room for connected markdown: quiet, precise, and durable. The interface presents the Obsidian vault as a public knowledge library, not as a blog archive or a software dashboard. The strongest design moves are legibility, hierarchy, spatial rhythm, and links that invite exploration.

The system uses pure white, low-chroma moss, fine borders, and restrained cards to keep attention on note titles and prose. It explicitly rejects PRODUCT.md's anti-references: loud gradients, decorative glassmorphism, cluttered blog templates, generic SaaS hero sections, graph-first knowledge-base gimmicks, and anything that makes private notes feel exposed.

**Key Characteristics:**
- Calm moss accent used sparingly for wayfinding and calls to action.
- Pure white and tinted neutral surfaces, never beige parchment.
- Dense enough for research, spacious enough for long-form reading.
- Rounded but not bubbly: most surfaces stop at 12–16px.
- Static-first, accessible, and readable before decorative.

## 2. Colors

The palette is restrained: pure white architecture, moss-green identity, and a lichen accent for small moments of warmth.

### Primary
- **Library Moss** (`oklch(.4 .106 150)`): The identity color for primary buttons, links, icons, route markers, and active affordances. Use it on less than 10% of a screen.

### Secondary
- **Lichen Accent** (`oklch(.82 .13 92)`): A supporting accent for warning-adjacent callouts and small emphasis. It should not compete with Library Moss.

### Neutral
- **Pure Page** (`oklch(1 0 0)`): The main background. It keeps the site closer to Apple documentation and Obsidian Publish than to warm editorial templates.
- **Soft Card** (`oklch(.992 .003 150)`): The card surface, barely pulled toward the moss hue.
- **Reading Ink** (`oklch(.185 .018 155)`): Body and heading text. It is dark enough for long reading.
- **Quiet Text** (`oklch(.43 .024 155)`): Secondary text. Do not make it lighter for elegance.
- **Fine Border** (`oklch(.9 .01 150)`): Dividers, cards, tables, and inputs.

### Named Rules
**The Moss Rarity Rule.** Library Moss is a navigational signal, not decoration. If every card has green, none of it means anything.

**The No Parchment Rule.** Do not warm the body background into cream, sand, or beige. Warmth comes from content and the lichen accent, not from fake paper.

## 3. Typography

**Display Font:** Geist with system sans fallback  
**Body Font:** Geist with system sans fallback  
**Label/Mono Font:** Geist Mono for code and technical snippets

**Character:** The type is clean, technical, and quiet. It should feel like modern documentation, but with enough softness for essays and synthesis notes.

### Hierarchy
- **Display** (600, `clamp(3rem, 8vw, 4.5rem)`, tight line-height): Home hero and major collection titles only.
- **Headline** (600, `2.25rem`, tight line-height): Page-level section titles and note titles on smaller screens.
- **Title** (600, `1rem`, compact line-height): Card titles, navigation labels, and component headings.
- **Body** (400, `1rem`, `1.75` line-height): Prose, descriptions, and note content. Keep long prose at 65–75ch.
- **Label** (500, `0.75rem` to `0.875rem`): Badges, metadata, type labels, and sidebar counts. Avoid all-caps labels unless the label is extremely short.

### Named Rules
**The Reading Width Rule.** Prose wins over layout drama. Note pages stay around `max-w-3xl`; wide screens earn a table of contents, not wider paragraphs.

**The No Shouting Rule.** Display type never exceeds 4.5rem in the current system. Large enough to establish presence, not so large that it becomes a landing-page trope.

## 4. Elevation

The system is flat by default and conveys depth through tonal layering, borders, and hover color changes. Shadows are not part of the default vocabulary. This keeps the site from becoming a generic SaaS card grid and supports static reading.

### Named Rules
**The Flat-At-Rest Rule.** Cards and panels are bordered surfaces at rest. Use color shifts and subtle translation on hover only when the element is clearly clickable.

**The Border Discipline Rule.** Borders are thin, full-frame, and quiet. Never use thick side stripes as accents.

## 5. Components

### Buttons
- **Shape:** Full pill for CTAs, exact radius `9999px`.
- **Primary:** Library Moss fill with white text. Use for the main navigation action on a page.
- **Hover / Focus:** Slight color deepening on hover, visible focus ring from `--ring`.
- **Secondary / Outline:** White or transparent surface with Fine Border. Use for secondary navigation, not competing conversion actions.

### Chips
- **Style:** Rounded pills with muted surfaces or fine borders.
- **State:** Tags identify content, they are not heavy filters yet. Keep them small and quiet.

### Cards / Containers
- **Corner Style:** Rounded but restrained, 12–16px for normal cards. The supplied homepage uses `rounded-3xl`; future components should prefer 16px unless a surface is a major hero panel.
- **Background:** Soft Card or muted translucent neutral.
- **Shadow Strategy:** No default shadow. Border plus tonal fill is the depth system.
- **Border:** Fine Border on cards, inputs, sidebars, and tables.
- **Internal Padding:** 16–24px for cards; 24–48px for page sections.

### Inputs / Fields
- **Style:** White or muted background, Fine Border, 12–16px radius.
- **Focus:** Ring uses the moss-tinted `--ring`; do not remove focus treatment.
- **Disabled / Read-only:** Keep placeholder contrast readable. Muted text must remain legible.

### Navigation
- **Style:** Sidebar-first on desktop with compact labels and counts. Mobile uses a sheet triggered from the sticky header.
- **States:** Hover changes background to muted and text to foreground. Active route styling should use moss sparingly when added.
- **Mobile:** Preserve easy access to search and navigation without exposing private vault paths.

### Markdown Prose
- **Style:** `.prose-notes` owns note readability: generous line-height, anchorable headings, styled tables, code blocks, callouts, unresolved-link placeholders, and embed cards.
- **Rule:** Broken content must be visible but calm. Missing links or images are maintenance signals, not page-breaking errors.

## 6. Do's and Don'ts

### Do:
- **Do** keep public pages focused on `wiki/` content and preserve the vault as source of truth.
- **Do** use Library Moss for links, primary buttons, and small icons only.
- **Do** keep body text at strong contrast and long-form width around 65–75ch.
- **Do** use full borders, soft neutral fills, and clear focus rings for interactive elements.
- **Do** make unresolved links, missing images, malformed frontmatter, and empty states visible without crashing.

### Don't:
- **Don't** use loud gradients, decorative glassmorphism, cluttered blog templates, generic SaaS hero sections, graph-first knowledge-base gimmicks, or anything that makes private notes feel exposed.
- **Don't** publish or visually reference `notes/`, `raw/`, `Clippings/`, or local filesystem paths.
- **Don't** use thick side-stripe borders, gradient text, repeated uppercase eyebrows, or hero metric blocks.
- **Don't** add shadow-heavy ghost cards. Borders and tonal surfaces are the elevation system.
- **Don't** over-round ordinary cards beyond 16px unless the surface is intentionally a hero panel.
