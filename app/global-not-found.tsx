import "./globals.css";
import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { geistMono, geistSans } from "./fonts";
import { dictionaries, notFoundDictionaries } from "./dictionaries";
import { Brand } from "./[lang]/brand";
import { localeFromHeader, localeHeader, localizedPath } from "@/lib/locale";

// 404 for pages no route matches (spec §3.3). The root layout lives under [lang], so this renders its
// own document. It gets no route params; the proxy passes the path's language in a request header.
async function pageLocale() {
  return localeFromHeader((await headers()).get(localeHeader));
}

export async function generateMetadata(): Promise<Metadata> {
  const lang = await pageLocale();
  return { title: `${notFoundDictionaries[lang].title} · ${dictionaries[lang].title}` };
}

export default async function GlobalNotFound() {
  const lang = await pageLocale();
  const t = notFoundDictionaries[lang];
  return (
    <html
      lang={lang}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-10 px-6 py-20">
          <Brand lang={lang}/>
          <div className="flex flex-col gap-4">
            <h1 className="text-3xl font-bold tracking-tight">{t.title}</h1>
            <p className="text-lg leading-relaxed text-muted">{t.body}</p>
          </div>
          <Link
            href={localizedPath(lang)}
            className="inline-flex h-10 w-fit items-center rounded-full bg-foreground px-5 font-medium text-background hover:opacity-85"
          >
            {t.home}
          </Link>
        </main>
      </body>
    </html>
  );
}
