import {describe, expect, test} from "bun:test";
import {checkVersion, isNewer, lockedVersion} from "./zero-password-version";

const lock = (version: string) => `{
  "lockfileVersion": 1,
  "workspaces": {
    "": {
      "dependencies": {
        "zero-password": "^0.2.1",
      },
    },
  },
  "packages": {
    "zero-password": ["zero-password@${version}", "", {}, "sha512-abc"],

    "zod": ["zod@4.1.12", "", {}, "sha512-def"],
  }
}
`

describe("lockedVersion", () => {
    test("reads the packages entry, not the dependency range", () => {
        expect(lockedVersion(lock("0.2.1"))).toBe("0.2.1")
        expect(lockedVersion(lock("1.0.0-rc.1"))).toBe("1.0.0-rc.1")
    })

    test("ignores packages whose name only starts with zero-password", () => {
        expect(lockedVersion(`  "zero-password-extra": ["zero-password-extra@9.9.9", "", {}, ""],`)).toBeNull()
    })

    test("is null without an entry", () => {
        expect(lockedVersion("{}")).toBeNull()
    })
})

describe("checkVersion", () => {
    test("passes when the pull request is the same or newer", () => {
        expect(checkVersion(lock("0.2.1"), lock("0.2.1"))).toEqual({ok: true, base: "0.2.1", head: "0.2.1"})
        expect(checkVersion(lock("0.2.9"), lock("0.2.10")).ok).toBe(true)
        expect(checkVersion(lock("0.2.1"), lock("0.3.0")).ok).toBe(true)
    })

    test("fails when the pull request is older, comparing as semver", () => {
        const result = checkVersion(lock("0.2.10"), lock("0.2.9"))
        expect(result.ok).toBe(false)
        expect(result).toMatchObject({base: "0.2.10", head: "0.2.9"})
        expect(checkVersion(lock("1.0.0"), lock("1.0.0-rc.1")).ok).toBe(false)
    })

    test("fails when either lock has no entry", () => {
        expect(checkVersion("{}", lock("0.2.1"))).toMatchObject({ok: false, reason: expect.stringContaining("base")})
        expect(checkVersion(lock("0.2.1"), "{}")).toMatchObject({ok: false, reason: expect.stringContaining("pull request")})
    })
})

describe("isNewer", () => {
    test("is true only for a version above the locked one", () => {
        expect(isNewer("0.2.2", lock("0.2.1"))).toBe(true)
        expect(isNewer("0.2.10", lock("0.2.9"))).toBe(true)
        expect(isNewer("0.2.1", lock("0.2.1"))).toBe(false)
        expect(isNewer("0.2.0", lock("0.2.1"))).toBe(false)
    })

    test("is true when nothing is locked", () => {
        expect(isNewer("0.2.1", "{}")).toBe(true)
    })
})
