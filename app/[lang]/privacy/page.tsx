import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {dictionaries, links, privacyDictionaries} from "../../dictionaries";
import {alternatesFor, hasLocale} from "@/lib/locale";
import {Brand} from "../brand";

export async function generateMetadata({params}: PageProps<"/[lang]/privacy">): Promise<Metadata> {
  const {lang} = await params
  if (!hasLocale(lang)) notFound()
  const t = privacyDictionaries[lang]
  return {
    title: `${t.title} · ${dictionaries[lang].title}`,
    description: t.description,
    alternates: alternatesFor(lang, "/privacy"),
  }
}

export default async function Privacy({params}: PageProps<"/[lang]/privacy">) {
  const {lang} = await params
  if (!hasLocale(lang)) notFound()
  const t = privacyDictionaries[lang]
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-10 px-6 py-20">
      <header className="flex flex-col gap-6">
        <Brand lang={lang}/>
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight">{t.title}</h1>
          <p className="text-sm text-muted">{t.effectiveDate}</p>
        </div>
        <p className="text-base leading-relaxed">{t.intro}</p>
      </header>

      {t.sections.map((section) => (
        <section key={section.heading} className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold">{section.heading}</h2>
          {"lead" in section && <p className="leading-relaxed">{section.lead}</p>}
          <ul className="flex flex-col gap-2 leading-relaxed">
            {section.items.map((item) => (
              <li key={item} className="flex gap-3">
                <span aria-hidden="true" className="mt-2.5 size-1.5 flex-none rounded-full bg-foreground"/>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section className="flex flex-col gap-3 rounded-2xl border border-line p-6">
        <h2 className="text-lg font-semibold">{t.contactHeading}</h2>
        <p className="text-muted">{t.contactBody}</p>
        <a href={links.contact} className="w-fit underline underline-offset-4 hover:opacity-85">
          {t.contactLink}
        </a>
      </section>

      <footer className="border-t border-line pt-6 text-sm text-muted">{t.changes}</footer>
    </main>
  );
}
