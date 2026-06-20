import { Menu } from "lucide-react";
import { getSearchDocuments } from "@/lib/search";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { SiteSidebar } from "@/components/site-sidebar";
import { CommandSearch } from "@/components/command-search";
export function SiteHeader() {
  return <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70"><div className="flex h-16 items-center justify-between gap-3 px-4 lg:px-8"><Sheet><SheetTrigger render={<Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open navigation" />}><Menu className="size-5" /></SheetTrigger><SheetContent side="left" className="w-80 p-4"><SheetHeader className="sr-only"><SheetTitle>Navigation</SheetTitle></SheetHeader><SiteSidebar /></SheetContent></Sheet><div className="lg:hidden"><span className="font-semibold tracking-tight">Tinashe Notes</span></div><div className="ml-auto flex items-center gap-2"><CommandSearch documents={getSearchDocuments()} /></div></div></header>;
}
