import fs from "node:fs"
import path from "node:path"
import { cache } from "react"

import { getVaultPath } from "@/lib/content"

export type TimelineEvent = {
  date: string
  title: string
  category: string
  action?: string
  notes?: string
  pagesTouched?: string[]
}

export const getTimelineEvents = cache((): TimelineEvent[] => {
  const vaultPath = getVaultPath()
  const logPath = path.join(vaultPath, "log.md")

  if (!fs.existsSync(logPath)) {
    return []
  }

  try {
    const content = fs.readFileSync(logPath, "utf8")
    const entries: TimelineEvent[] = []

    // Match ## [YYYY-MM-DD] category | Title
    // Followed by body content up to the next ## [ or end of section/file
    const entryRegex = /^##\s*\[(\d{4}-\d{2}-\d{2})\]\s*([^|]+)\|\s*([^\n]+)/gm
    let match: RegExpExecArray | null

    const rawEntries: { index: number; date: string; category: string; title: string }[] = []

    while ((match = entryRegex.exec(content))) {
      rawEntries.push({
        index: match.index,
        date: match[1].trim(),
        category: match[2].trim(),
        title: match[3].trim(),
      })
    }

    for (let idx = 0; idx < rawEntries.length; idx += 1) {
      const current = rawEntries[idx]!
      const start = current.index
      const end = idx + 1 < rawEntries.length ? rawEntries[idx + 1]!.index : content.length
      const body = content.slice(start, end)

      // Extract Action
      const actionMatch = body.match(/-\s+\*\*Action\*\*:\s*([^\n]+)/i)
      const action = actionMatch ? actionMatch[1]?.trim() : undefined

      // Extract Notes
      const notesMatch = body.match(/-\s+\*\*Notes\*\*:\s*([^\n]+)/i)
      const notes = notesMatch ? notesMatch[1]?.trim() : undefined

      // Extract Pages Touched list
      const pagesSectionMatch = body.match(/-\s+\*\*Pages touched\*\*:\s*\n((?:\s+-\s+[^\n]+\n?)+)/i)
      const pagesTouched: string[] = []
      if (pagesSectionMatch && pagesSectionMatch[1]) {
        const pageLines = pagesSectionMatch[1].split("\n")
        for (const line of pageLines) {
          const pageMatch = line.match(/\s+-\s+(.+)/)
          if (pageMatch && pageMatch[1]) {
            pagesTouched.push(pageMatch[1].trim())
          }
        }
      }

      entries.push({
        date: current.date,
        title: current.title,
        category: current.category,
        action,
        notes,
        pagesTouched: pagesTouched.length > 0 ? pagesTouched : undefined,
      })
    }

    // Sort descending by date
    return entries.sort((a, b) => b.date.localeCompare(a.date))
  } catch (error) {
    console.error("[timeline] Error parsing log.md:", error)
    return []
  }
})
