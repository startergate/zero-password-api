import {NextResponse, type NextRequest} from "next/server";
import {localeHeader, localeOfPath, localizedPath, pickLocale} from "./lib/locale";

// Pages without a language in the path (/, /privacy) redirect to /ko/... or /en/... by Accept-Language
// (spec §3.0). The redirect depends on the header, so it is temporary and varies on it.
export function proxy(request: NextRequest) {
    const {pathname} = request.nextUrl
    const locale = localeOfPath(pathname)
    if (locale) {
        // Pass the language on for the 404 page, which has no route params (spec §3.3).
        // Set on every request so a client-sent value never reaches the app.
        const headers = new Headers(request.headers)
        headers.set(localeHeader, locale)
        return NextResponse.next({request: {headers}})
    }

    const url = request.nextUrl.clone()
    url.pathname = localizedPath(pickLocale(request.headers.get("accept-language")), pathname)
    const response = NextResponse.redirect(url, 307)
    response.headers.set("Vary", "Accept-Language")
    return response
}

export const config = {
    // Everything except the API, Next.js internals and files with an extension (icon.svg, robots.txt)
    // Paths under a language always run, even with an extension (/ko/nope.html), so their 404 gets the
    // language header. Matchers must be literals, so the languages of lib/locale.ts are repeated here.
    matcher: ["/((?!api(?:/|$)|_next/|.*\\.[^/]*$).*)", "/(ko|en)/:path*"],
}
