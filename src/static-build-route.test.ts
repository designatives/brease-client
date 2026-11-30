import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { templateFor } from './static-build'

// The HTML file is picked by where the page sits, not by a field in its content.
describe('templateFor', () => {
  const root = mkdtempSync(join(tmpdir(), 'brease-templates-'))
  mkdirSync(join(root, 'templates', 'news'), { recursive: true })
  mkdirSync(join(root, 'templates', '_posts'))
  for (const f of [
    'home.html',
    'page.html',
    'contact.html',
    'news.html',
    'news/page.html',
    '_posts/page.html'
  ])
    writeFileSync(join(root, 'templates', f), f)
  const pick = (slug: string) => templateFor(root, { slug })?.split('/templates/').pop()

  it('uses home.html for the home page', () => expect(pick('')).toBe('home.html'))
  it('uses <slug>.html for that one page', () => {
    expect(pick('contact')).toBe('contact.html')
    expect(pick('news')).toBe('news.html')
  })
  it('uses <first segment>/page.html for the pages under it', () => {
    expect(pick('news/open-day')).toBe('news/page.html')
  })
  it('uses <parent slug>/page.html for the children of a page, whatever their own slug', () => {
    expect(
      templateFor(root, { slug: '2024/05/hello', parentSlug: '_posts' })?.endsWith('_posts/page.html')
    ).toBe(true)
    expect(templateFor(root, { slug: 'test-article', parentSlug: 'news' })?.endsWith('news/page.html')).toBe(
      true
    )
  })
  it('uses page.html for everything else', () => expect(pick('about/team')).toBe('page.html'))
})
