// Page languages (spec §3.0). Pages live under /{lang}/...; /api/... has no language.
export const locales = ["ko", "en"] as const
export type Locale = (typeof locales)[number]
export const defaultLocale: Locale = "en"

export const hasLocale = (value: string): value is Locale => (locales as readonly string[]).includes(value)

// The language in the first path segment ("/ko/privacy" -> "ko"), or null when the path has none.
export const localeOfPath = (pathname: string): Locale | null => {
    const segment = pathname.split("/")[1] ?? ""
    return hasLocale(segment) ? segment : null
}

// Picks the page language from an Accept-Language header: the supported language with the highest
// q value, compared by the language part only ("ko-KR" -> "ko"). Anything else falls back to English.
export const pickLocale = (acceptLanguage: string | null | undefined): Locale => {
    const ranges = (acceptLanguage ?? "")
        .split(",")
        .map((part, index) => {
            const [tag, ...params] = part.trim().split(";")
            const q = params.map((param) => param.trim()).find((param) => /^q=/i.test(param))
            const quality = q === undefined ? 1 : Number(q.slice(2))
            return {language: tag.trim().split("-")[0].toLowerCase(), quality, index}
        })
        .filter(({quality}) => Number.isFinite(quality) && quality > 0)
        // Highest q first; equal q keeps the header order
        .sort((a, b) => b.quality - a.quality || a.index - b.index)
    return ranges.map(({language}) => language).find(hasLocale) ?? defaultLocale
}

// Path of the same page in a language: localizedPath("ko", "/privacy") -> "/ko/privacy".
export const localizedPath = (locale: Locale, path = "/") => `/${locale}${path === "/" ? "" : path}`

// hreflang alternates for a page path, with the language-less address (which redirects by
// Accept-Language) as x-default.
export type Alternates = {canonical: string; languages: Record<Locale | "x-default", string>}

export const alternatesFor = (locale: Locale, path = "/"): Alternates => ({
    canonical: localizedPath(locale, path),
    languages: {
        // Object.fromEntries only knows string keys, so the per-language keys are stated here.
        ...(Object.fromEntries(locales.map((l) => [l, localizedPath(l, path)])) as Record<Locale, string>),
        "x-default": path,
    },
})

// Request header the proxy sets to the path's language, so app/global-not-found.tsx (which gets no
// route params) can render the 404 in that language (spec §3.3).
export const localeHeader = "x-zero-password-locale"

// The page language named by a localeHeader value; anything else (missing, spoofed) falls back to English.
export const localeFromHeader = (value: string | null | undefined): Locale =>
    value && hasLocale(value) ? value : defaultLocale
