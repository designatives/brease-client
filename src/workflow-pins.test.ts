import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

// The release workflow publishes to npm with an OIDC token: every action it runs is pinned to a commit, so a
// moved tag can't change what runs there.
describe('workflow actions', () => {
  it('are pinned to commit SHAs', () => {
    const dir = join(__dirname, '../.github/workflows')
    const uses = readdirSync(dir).flatMap((f) =>
      [...readFileSync(join(dir, f), 'utf8').matchAll(/uses:\s*(\S+)/g)].map((m) => `${f}: ${m[1]}`)
    )
    expect(uses.length).toBeGreaterThan(0)
    expect(uses.filter((u) => !/@[0-9a-f]{40}$/.test(u))).toEqual([])
  })
})
