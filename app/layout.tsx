import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteSidebar } from "@/components/site-sidebar";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Tinashe Notes", template: "%s | Tinashe Notes" },
  description: "A living knowledge base of ideas, sources, concepts, and synthesis.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`} suppressHydrationWarning><body className="min-h-full bg-background text-foreground"><div className="min-h-screen lg:grid lg:grid-cols-[18rem_minmax(0,1fr)]"><div className="sticky top-0 hidden h-screen border-r bg-sidebar/60 px-4 py-5 lg:block"><SiteSidebar /></div><div className="min-w-0"><SiteHeader /><main>{children}</main></div></div></body></html>;
}
