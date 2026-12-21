import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import { geistMono, geistSans } from "../fonts";
import { hasLocale, locales } from "@/lib/locale";

// Relative URLs in metadata (canonical, hreflang alternates) resolve against the production address.
export const metadata: Metadata = {
  metadataBase: new URL("https://0password.startergate.dev"),
};

// Only the supported languages exist; any other first segment is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return (
    <html
      lang={lang}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
