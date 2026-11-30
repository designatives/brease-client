import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

// A browser bundle that imports brease-client must not try to resolve Node modules: offline mode's Node imports
// go through a variable specifier that bundlers skip (Module not found: 'fs/promises' in Next client components).
describe('offline mode in browser bundles', () => {
  it('imports Node modules only through the ignored dynamic import', () => {
    const source = readFileSync(join(__dirname, 'offline.ts'), 'utf8')
    // `typeof import('node:fs/promises')` is a type only and leaves no import in the build.
    expect(source.replace(/typeof import\(/g, '')).not.toMatch(/import\(\s*['"](node:)?(fs|path)/)
    expect(source).not.toMatch(/^import .* from ['"](node:)?(fs|path)/m)
    expect(source).toMatch(/webpackIgnore: true/)
    expect(source).toMatch(/turbopackIgnore: true/)
  })
})
