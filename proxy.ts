import {NextResponse, type NextRequest} from "next/server";
import {localeOfPath, localizedPath, pickLocale} from "./lib/locale";

// Pages without a language in the path (/, /privacy) redirect to /ko/... or /en/... by Accept-Language
// (spec §3.0). The redirect depends on the header, so it is temporary and varies on it.
export function proxy(request: NextRequest) {
    const {pathname} = request.nextUrl
    if (localeOfPath(pathname)) return NextResponse.next()

    const url = request.nextUrl.clone()
    url.pathname = localizedPath(pickLocale(request.headers.get("accept-language")), pathname)
    const response = NextResponse.redirect(url, 307)
    response.headers.set("Vary", "Accept-Language")
    return response
}

export const config = {
    // Everything except the API, Next.js internals and files with an extension (icon.svg, robots.txt)
    matcher: ["/((?!api(?:/|$)|_next/|.*\\.[^/]*$).*)"],
}
