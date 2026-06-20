import type { Metadata } from "next"
import { Geist, Geist_Mono, Source_Serif_4 } from "next/font/google"

import { EditorialMasthead } from "@/components/editorial-masthead"
import { SiteFooter } from "@/components/site-footer"
import { getSearchDocuments } from "@/lib/search"
import "./globals.css"

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] })
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] })
const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
  weight: ["300", "400", "600", "700"],
  style: ["normal", "italic"],
})

export const metadata: Metadata = {
  title: { default: "Tinashe Notes", template: "%s | Tinashe Notes" },
  description: "A living knowledge base of ideas, sources, concepts, and synthesis.",
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const searchDocs = getSearchDocuments()

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${sourceSerif.variable} h-full antialiased`}
      suppressHydrationWarning
      data-scroll-behavior="smooth"
    >
      <body className="min-h-full bg-page text-ink">
        <div className="relative flex min-h-screen flex-col">
          <EditorialMasthead searchDocuments={searchDocs} />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </div>
      </body>
    </html>
  )
}
