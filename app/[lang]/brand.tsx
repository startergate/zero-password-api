import Link from "next/link";
import type {Locale} from "@/lib/locale";
import {localizedPath} from "@/lib/locale";

export function Logo({size}: { size: number }) {
  return (
    <svg viewBox="0 0 128 128" width={size} height={size} aria-hidden="true">
      <circle cx="64" cy="64" r="32" fill="none" stroke="currentColor" strokeWidth="14"/>
      <line x1="30" y1="98" x2="98" y2="30" stroke="currentColor" strokeWidth="14" strokeLinecap="round"/>
    </svg>
  )
}

// Small logo and name linking back to the landing page, for pages other than the landing.
export function Brand({lang}: { lang: Locale }) {
  return (
    <Link href={localizedPath(lang)} className="flex w-fit items-center gap-2 font-semibold hover:opacity-85">
      <Logo size={24}/>
      <span>0Password</span>
    </Link>
  )
}
