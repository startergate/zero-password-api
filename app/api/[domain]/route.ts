import {findRule, normalizeDomain, type RuleMatch} from "zero-password";

// Contract with zero-password/lite. `domain` is the database entry that matched the requested domain,
// which can be a parent domain of the request (login.coupang.com -> www.coupang.com).
export type RuleResponse = RuleMatch
export type ErrorResponse = { error: "not_found" }

// Rules change at most once a day and every deploy starts a fresh CDN cache (spec §2.6).
// max-age is for the browser HTTP cache only; the extension keeps its own lite cache.
const FOUND_CACHE_CONTROL = "public, max-age=3600, s-maxage=86400"
const NOT_FOUND_CACHE_CONTROL = "public, max-age=600, s-maxage=3600"

const notFound = () =>
    Response.json({error: "not_found"} satisfies ErrorResponse, {
        status: 404,
        headers: {"Cache-Control": NOT_FOUND_CACHE_CONTROL},
    })

export async function GET(_request: Request, ctx: RouteContext<"/api/[domain]">) {
    // Same check as zero-password/lite: anything that is not a host name is rejected before lookup,
    // with the same 404 as a missing rule so the lite contract stays unchanged.
    const domain = normalizeDomain((await ctx.params).domain)
    if (!domain) return notFound()
    const match = findRule(domain)
    if (!match) return notFound()
    return Response.json(match satisfies RuleResponse, {headers: {"Cache-Control": FOUND_CACHE_CONTROL}})
}

// Only GET and HEAD are part of the API (HEAD is answered from GET).
// Next.js would answer OPTIONS on its own with 204 and the other methods with a 405 that has no Allow header,
// so every other method is answered here. 405 carries no cache header.
const methodNotAllowed = () => new Response(null, {status: 405, headers: {Allow: "GET, HEAD"}})

export const OPTIONS = methodNotAllowed
export const POST = methodNotAllowed
export const PUT = methodNotAllowed
export const PATCH = methodNotAllowed
export const DELETE = methodNotAllowed
