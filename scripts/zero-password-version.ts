// Compares the zero-password version locked in two bun.lock files (spec §5.2).
// A pull request into main must not lock an older zero-password than main already has, or merging
// it would roll the deployed rules back (main receives automatic version bumps that develop does not).
//
// Usage:
//   bun scripts/zero-password-version.ts check <base bun.lock> <pull request bun.lock>
//     exits 1 when the pull request locks an older zero-password than the base (version-check.yml)
//   bun scripts/zero-password-version.ts newer <version> <bun.lock>
//     exits 0 when <version> is newer than the one locked, 3 when it is not (update-rules.yml skips
//     such a stale request), and anything else on an error
//   bun scripts/zero-password-version.ts gt <version> <other version>
//     exits 0 when <version> is newer than <other version>, 3 when it is not (update-rules.yml closes
//     only older bump pull requests)
//   bun scripts/zero-password-version.ts locked <bun.lock>
//     prints the locked version (update-rules.yml names the pull request after what was installed)

const PACKAGE = "zero-password"
// Exit code of `newer` for a version that is not newer, apart from errors (1) and usage (2)
const NOT_NEWER = 3

// The locked version of zero-password in a bun.lock text, or null when it is not there.
// bun.lock is JSONC (trailing commas), so the entry is matched instead of parsed:
//   "zero-password": ["zero-password@0.2.1", "", {}, "sha512-..."],
export const lockedVersion = (lockText: string): string | null => {
  const match = lockText.match(/^\s*"zero-password":\s*\["zero-password@([^"]+)"/m)
  return match ? match[1] : null
}

export type VersionCheck =
  | {ok: true; base: string; head: string}
  | {ok: false; base: string | null; head: string | null; reason: string}

// Fails when the pull request locks an older zero-password than the base branch, or when either
// lock file has no zero-password entry.
export const checkVersion = (baseLock: string, headLock: string): VersionCheck => {
  const base = lockedVersion(baseLock)
  const head = lockedVersion(headLock)
  if (base === null || head === null) {
    const missing = base === null ? "base" : "pull request"
    return {ok: false, base, head, reason: `no ${PACKAGE} entry in the ${missing} bun.lock`}
  }
  if (Bun.semver.order(head, base) < 0) {
    return {
      ok: false,
      base,
      head,
      reason: `${PACKAGE} ${head} is older than ${base} on the base branch. Update bun.lock to ${base} or newer before merging.`,
    }
  }
  return {ok: true, base, head}
}

// Whether a requested version is newer than the one locked. A lock without zero-password counts as older.
export const isNewer = (version: string, lockText: string): boolean => {
  const locked = lockedVersion(lockText)
  return locked === null || Bun.semver.order(version, locked) > 0
}

const usage = () => {
  console.error("usage: bun scripts/zero-password-version.ts check <base bun.lock> <head bun.lock>")
  console.error("       bun scripts/zero-password-version.ts newer <version> <bun.lock>")
  console.error("       bun scripts/zero-password-version.ts gt <version> <other version>")
  console.error("       bun scripts/zero-password-version.ts locked <bun.lock>")
  process.exit(2)
}

const runCheck = async (basePath: string, headPath: string) => {
  const result = checkVersion(await Bun.file(basePath).text(), await Bun.file(headPath).text())
  if (result.ok) {
    console.log(`${PACKAGE}: base ${result.base}, pull request ${result.head}. OK`)
  } else {
    console.error(`${PACKAGE}: ${result.reason}`)
    process.exit(1)
  }
}

const runNewer = async (version: string, lockPath: string) => {
  const lockText = await Bun.file(lockPath).text()
  if (isNewer(version, lockText)) {
    console.log(`${PACKAGE}: ${version} is newer than ${lockedVersion(lockText) ?? "nothing"}`)
  } else {
    console.log(`${PACKAGE}: ${version} is not newer than ${lockedVersion(lockText)}`)
    process.exit(NOT_NEWER)
  }
}

const runLocked = async (lockPath: string) => {
  const version = lockedVersion(await Bun.file(lockPath).text())
  if (version === null) {
    console.error(`${PACKAGE}: no entry in ${lockPath}`)
    process.exit(1)
  }
  console.log(version)
}

if (import.meta.main) {
  const [command, first, second] = process.argv.slice(2)
  if (command === "locked" && first) await runLocked(first)
  else if (!first || !second) usage()
  else if (command === "check") await runCheck(first, second)
  else if (command === "newer") await runNewer(first, second)
  else if (command === "gt") process.exit(Bun.semver.order(first, second) > 0 ? 0 : NOT_NEWER)
  else usage()
}
