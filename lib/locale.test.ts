import {describe, expect, test} from "bun:test";
import {alternatesFor, localeFromHeader, localeOfPath, localizedPath, pickLocale} from "./locale";

describe("pickLocale", () => {
    test("uses the language part of a supported tag", () => {
        expect(pickLocale("ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7")).toBe("ko")
        expect(pickLocale("en-US,en;q=0.9")).toBe("en")
        expect(pickLocale("KO")).toBe("ko")
    })

    test("follows q values rather than header order", () => {
        expect(pickLocale("en;q=0.5,ko;q=0.8")).toBe("ko")
        expect(pickLocale("ko;q=0.5, en")).toBe("en")
    })

    test("keeps header order for equal q values", () => {
        expect(pickLocale("ko,en")).toBe("ko")
        expect(pickLocale("en,ko")).toBe("en")
    })

    test("skips unsupported languages", () => {
        expect(pickLocale("fr-FR,fr;q=0.9,ko;q=0.5")).toBe("ko")
        expect(pickLocale("ja,zh-CN")).toBe("en")
    })

    test("ignores q=0 and malformed q values", () => {
        expect(pickLocale("ko;q=0,en;q=0.1")).toBe("en")
        expect(pickLocale("ko;q=abc")).toBe("en")
        expect(pickLocale("ko;q=0")).toBe("en")
    })

    test("falls back to English without a usable header", () => {
        expect(pickLocale(null)).toBe("en")
        expect(pickLocale(undefined)).toBe("en")
        expect(pickLocale("")).toBe("en")
        expect(pickLocale("*")).toBe("en")
    })
})

describe("localeOfPath", () => {
    test("reads the first path segment", () => {
        expect(localeOfPath("/ko")).toBe("ko")
        expect(localeOfPath("/en/privacy")).toBe("en")
        expect(localeOfPath("/ko/")).toBe("ko")
    })

    test("returns null for paths without a supported language", () => {
        expect(localeOfPath("/")).toBeNull()
        expect(localeOfPath("/privacy")).toBeNull()
        expect(localeOfPath("/fr")).toBeNull()
        expect(localeOfPath("/korean")).toBeNull()
        expect(localeOfPath("/KO")).toBeNull()
    })
})

describe("localizedPath and alternatesFor", () => {
    test("prefixes the language", () => {
        expect(localizedPath("ko")).toBe("/ko")
        expect(localizedPath("en", "/privacy")).toBe("/en/privacy")
    })

    test("lists every language and the language-less address as x-default", () => {
        expect(alternatesFor("ko", "/privacy")).toEqual({
            canonical: "/ko/privacy",
            languages: {ko: "/ko/privacy", en: "/en/privacy", "x-default": "/privacy"},
        })
        expect(alternatesFor("en")).toEqual({
            canonical: "/en",
            languages: {ko: "/ko", en: "/en", "x-default": "/"},
        })
    })
})

describe("localeFromHeader", () => {
    test("keeps a supported language", () => {
        expect(localeFromHeader("ko")).toBe("ko")
        expect(localeFromHeader("en")).toBe("en")
    })

    test("falls back to English for a missing or unsupported value", () => {
        expect(localeFromHeader(null)).toBe("en")
        expect(localeFromHeader("")).toBe("en")
        expect(localeFromHeader("fr")).toBe("en")
        expect(localeFromHeader("KO")).toBe("en")
    })
})
