import Link from "next/link";
import { Button } from "@/components/ui/button";
export default function NotFound() { return <div className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-4 text-center"><p className="text-sm font-medium text-primary">404</p><h1 className="mt-3 text-4xl font-semibold tracking-tight">Note not found</h1><p className="mt-4 text-muted-foreground">This note is missing, unpublished, or outside the public wiki.</p><Button render={<Link href="/" />} className="mt-8 rounded-xl">Return home</Button></div>; }
