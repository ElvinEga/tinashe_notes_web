import Link from "next/link"
import { CheckCircle, FileText, Link2Off, EyeOff, UserCheck, Copy, Database, Sparkles } from "lucide-react"

import { getMaintenanceReport } from "@/lib/maintenance"
import { formatBytes } from "@/lib/assets"

export const metadata = { title: "Maintenance Dashboard" }

export default function MaintenancePage() {
  const report = getMaintenanceReport()
  const { summary } = report

  return (
    <main className="mx-auto max-w-7xl px-5 py-fluid-md sm:px-8 lg:px-12">
      {/* Header */}
      <header className="max-w-3xl border-b border-rule pb-8">
        <p className="label-meta text-rust">Vault Integrity</p>
        <h1 className="mt-3 font-display text-section leading-none tracking-tight text-ink">
          Maintenance Dashboard
        </h1>
        <p className="mt-5 text-[1.05rem] leading-relaxed text-ink-quiet">
          Diagnostics and integrity checks for the Obsidian vault. Helps keep links working, files organized, and metadata complete.
        </p>
      </header>

      {/* Overview Statistics */}
      <section className="mt-8 grid gap-px border border-rule bg-rule sm:grid-cols-2 lg:grid-cols-5" aria-label="Vault statistics">
        <StatCard label="Total Wiki Notes" value={summary.totalNotes} />
        <StatCard label="Total Clippings" value={summary.totalClippings} />
        <StatCard label="Raw Source Files" value={summary.totalRaw} />
        <StatCard label="Vault Assets" value={summary.totalAssets} />
        <div className="bg-page p-5 flex flex-col justify-between">
          <dt className="label-meta text-[0.64rem] text-ink-faint">Diagnostics</dt>
          <dd className="mt-4 flex items-baseline gap-2">
            <span className={`font-display text-3xl font-semibold ${summary.warningsCount > 0 ? "text-rust" : "text-sage"}`}>
              {summary.warningsCount}
            </span>
            <span className="text-xs text-ink-quiet">issues flag{summary.warningsCount === 1 ? "ged" : "ged"}</span>
          </dd>
        </div>
      </section>

      {summary.warningsCount === 0 ? (
        <div className="mt-12 flex flex-col items-center justify-center rounded-sm border border-dashed border-sage/50 bg-sage/5 p-12 text-center">
          <CheckCircle className="size-10 text-sage" />
          <h2 className="mt-4 font-display text-xl text-ink font-semibold">Vault is Immaculate</h2>
          <p className="mt-2 max-w-md text-sm text-ink-quiet">
            All wiki links resolved, no duplicate titles, metadata is complete, and no orphaned notes or files detected.
          </p>
        </div>
      ) : (
        <div className="mt-12 space-y-12">
          {/* 1. Broken Wikilinks */}
          {report.brokenLinks.length > 0 && (
            <Section id="broken-links" title="Broken Wiki Links" count={report.brokenLinks.length} icon={<Link2Off className="size-4" />}>
              <div className="overflow-x-auto border border-rule">
                <table className="w-full text-sm text-left border-collapse">
                  <thead>
                    <tr className="border-b border-rule bg-surface-tint">
                      <th className="px-4 py-3 label-meta text-[0.66rem] text-ink-faint">Source Note</th>
                      <th className="px-4 py-3 label-meta text-[0.66rem] text-ink-faint">Unresolved Target</th>
                      <th className="px-4 py-3 label-meta text-[0.66rem] text-ink-faint">Raw Wikilink Syntax</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.brokenLinks.map((item, idx) => (
                      <tr key={idx} className="border-b border-rule last:border-b-0 hover:bg-surface-tint/40">
                        <td className="px-4 py-3">
                          <Link href={item.noteSlug} className="font-semibold text-rust hover:underline">
                            {item.noteTitle}
                          </Link>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-destructive">{item.target}</td>
                        <td className="px-4 py-3 font-mono text-xs text-ink-quiet">{item.raw}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Section>
          )}

          {/* 2. Orphan Notes */}
          {report.orphans.length > 0 && (
            <Section id="orphans" title="Orphan Notes" count={report.orphans.length} icon={<EyeOff className="size-4" />}>
              <p className="mb-4 text-sm text-ink-quiet">
                These notes are not linked from any other wiki notes. Consider linking to them to improve vault discoverability.
              </p>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {report.orphans.map((item) => (
                  <Link
                    key={item.slug}
                    href={item.slug}
                    className="group border border-rule bg-page p-4 transition-colors hover:bg-surface-tint"
                  >
                    <span className="label-meta text-[0.58rem] text-rust uppercase">{item.type}</span>
                    <h3 className="mt-2 font-display text-base font-semibold text-ink group-hover:text-rust transition-colors">
                      {item.title}
                    </h3>
                  </Link>
                ))}
              </div>
            </Section>
          )}

          {/* 3. Duplicate Titles */}
          {report.duplicateTitles.length > 0 && (
            <Section id="duplicates" title="Duplicate Titles" count={report.duplicateTitles.length} icon={<Copy className="size-4" />}>
              <p className="mb-4 text-sm text-ink-quiet">
                Multiple notes share these titles. This might cause wiki links to resolve to the wrong target.
              </p>
              <div className="space-y-4">
                {report.duplicateTitles.map((item, idx) => (
                  <div key={idx} className="border border-rule p-4 bg-surface-tint/20">
                    <h3 className="font-display font-semibold text-ink text-base">{item.title}</h3>
                    <ul className="mt-2 space-y-1.5 pl-4 list-disc text-xs font-mono text-ink-quiet">
                      {item.notes.map((n) => (
                        <li key={n.slug}>
                          <Link href={n.slug} className="text-rust hover:underline">
                            {n.slug}
                          </Link>{" "}
                          — <span className="text-ink-faint">{n.path}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* 4. Missing Metadata */}
          {report.missingMetadata.length > 0 && (
            <Section id="missing-metadata" title="Missing Metadata" count={report.missingMetadata.length} icon={<FileText className="size-4" />}>
              <div className="overflow-x-auto border border-rule">
                <table className="w-full text-sm text-left border-collapse">
                  <thead>
                    <tr className="border-b border-rule bg-surface-tint">
                      <th className="px-4 py-3 label-meta text-[0.66rem] text-ink-faint">Note</th>
                      <th className="px-4 py-3 label-meta text-[0.66rem] text-ink-faint">Missing Frontmatter Fields</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.missingMetadata.map((item, idx) => (
                      <tr key={idx} className="border-b border-rule last:border-b-0 hover:bg-surface-tint/40">
                        <td className="px-4 py-3">
                          <Link href={item.slug} className="font-semibold text-rust hover:underline">
                            {item.title}
                          </Link>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1.5">
                            {item.missing.map((field) => (
                              <span key={field} className="label-mono text-[0.6rem] bg-rust/10 text-rust px-2 py-0.5 rounded-sm">
                                {field}
                              </span>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Section>
          )}

          {/* 5. Unprocessed Clippings */}
          {report.unprocessedClippings.length > 0 && (
            <Section id="unprocessed-clippings" title="Unprocessed Clippings" count={report.unprocessedClippings.length} icon={<UserCheck className="size-4" />}>
              <p className="mb-4 text-sm text-ink-quiet">
                Clippings without any tags. Tagging them helps categorise source information.
              </p>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {report.unprocessedClippings.map((item) => (
                  <Link
                    key={item.slug}
                    href={item.slug}
                    className="group border border-rule bg-page p-4 transition-colors hover:bg-surface-tint"
                  >
                    <span className="label-mono text-[0.58rem] text-ink-faint">{item.relativePath}</span>
                    <h3 className="mt-2 font-display text-base font-semibold text-ink group-hover:text-rust transition-colors">
                      {item.title}
                    </h3>
                  </Link>
                ))}
              </div>
            </Section>
          )}

          {/* 6. Unreferenced Assets */}
          {report.unreferencedAssets.length > 0 && (
            <Section id="unreferenced-assets" title="Unreferenced Attachments" count={report.unreferencedAssets.length} icon={<Database className="size-4" />}>
              <p className="mb-4 text-sm text-ink-quiet">
                Attachments in the vault that are not linked or embedded from any note or clipping.
              </p>
              <div className="overflow-x-auto border border-rule">
                <table className="w-full text-sm text-left border-collapse">
                  <thead>
                    <tr className="border-b border-rule bg-surface-tint">
                      <th className="px-4 py-3 label-meta text-[0.66rem] text-ink-faint">Filename</th>
                      <th className="px-4 py-3 label-meta text-[0.66rem] text-ink-faint">Path</th>
                      <th className="px-4 py-3 label-meta text-[0.66rem] text-ink-faint">Kind</th>
                      <th className="px-4 py-3 label-meta text-[0.66rem] text-ink-faint">Size</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.unreferencedAssets.map((item, idx) => (
                      <tr key={idx} className="border-b border-rule last:border-b-0 hover:bg-surface-tint/40">
                        <td className="px-4 py-3">
                          <Link href={item.slug} className="font-semibold text-rust hover:underline">
                            {item.title}
                          </Link>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-ink-quiet">{item.relativePath}</td>
                        <td className="px-4 py-3 text-xs uppercase">{item.kind}</td>
                        <td className="px-4 py-3 font-mono text-xs text-ink-quiet">{formatBytes(item.size)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Section>
          )}

          {/* 7. Large Files */}
          {report.largeFiles.length > 0 && (
            <Section id="large-files" title="Large Vault Files" count={report.largeFiles.length} icon={<Sparkles className="size-4" />}>
              <p className="mb-4 text-sm text-ink-quiet">
                Files exceeding standard size recommendations (&gt;100KB for notes, &gt;10MB for assets, &gt;5MB for raw sources).
              </p>
              <div className="overflow-x-auto border border-rule">
                <table className="w-full text-sm text-left border-collapse">
                  <thead>
                    <tr className="border-b border-rule bg-surface-tint">
                      <th className="px-4 py-3 label-meta text-[0.66rem] text-ink-faint">File / Resource</th>
                      <th className="px-4 py-3 label-meta text-[0.66rem] text-ink-faint">Resource Kind</th>
                      <th className="px-4 py-3 label-meta text-[0.66rem] text-ink-faint">Path</th>
                      <th className="px-4 py-3 label-meta text-[0.66rem] text-ink-faint">Size</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.largeFiles.map((item, idx) => (
                      <tr key={idx} className="border-b border-rule last:border-b-0 hover:bg-surface-tint/40">
                        <td className="px-4 py-3 font-semibold text-ink">{item.title}</td>
                        <td className="px-4 py-3 text-xs uppercase text-rust font-semibold">{item.kind}</td>
                        <td className="px-4 py-3 font-mono text-xs text-ink-quiet">{item.path}</td>
                        <td className="px-4 py-3 font-mono text-xs text-ink font-semibold">{formatBytes(item.size)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Section>
          )}
        </div>
      )}
    </main>
  )
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-page p-5 flex flex-col justify-between">
      <dt className="label-meta text-[0.64rem] text-ink-faint">{label}</dt>
      <dd className="mt-4 font-display text-3xl font-semibold text-ink">{value}</dd>
    </div>
  )
}

type SectionProps = {
  id: string
  title: string
  count: number
  icon: React.ReactNode
  children: React.ReactNode
}

function Section({ id, title, count, icon, children }: SectionProps) {
  return (
    <section id={id} className="border-t border-rule pt-8" aria-labelledby={`${id}-heading`}>
      <div className="mb-6 flex items-center justify-between gap-4">
        <h2 id={`${id}-heading`} className="flex items-center gap-2 font-display text-xl font-semibold text-ink">
          {icon}
          <span>{title}</span>
        </h2>
        <span className="label-mono text-xs bg-rust/10 text-rust px-2.5 py-1 font-semibold rounded-sm">
          {count} issue{count === 1 ? "" : "s"}
        </span>
      </div>
      {children}
    </section>
  )
}
