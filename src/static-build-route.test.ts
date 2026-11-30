import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { templateFor } from './static-build'

// The HTML file is picked by where the page sits, not by a field in its content.
describe('templateFor', () => {
  const root = mkdtempSync(join(tmpdir(), 'brease-templates-'))
  mkdirSync(join(root, 'templates'))
  for (const f of ['home.html', 'page.html', 'news.html']) writeFileSync(join(root, 'templates', f), f)
  const pick = (slug: string) => templateFor(root, { slug })?.split('/').pop()

  it('uses home.html for the home page', () => expect(pick('')).toBe('home.html'))
  it('uses <first segment>.html for pages under that path', () =>
    expect(pick('news/open-day')).toBe('news.html'))
  it('uses page.html for the section page itself and everything else', () => {
    expect(pick('news')).toBe('page.html')
    expect(pick('about/team')).toBe('page.html')
  })
})
