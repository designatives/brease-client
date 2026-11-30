export type LocaleStrategy = 'PREFIX_EXCEPT_DEFAULT' | 'PREFIX_ALL' | 'CUSTOM'

export type UrlSettings = {
  locales: string[]
  defaultLocale: string
  localeStrategy: LocaleStrategy
  urlTemplate?: string | null
}

export type Robots = { index?: boolean; follow?: boolean }

export type OpenGraph = { type?: string; title?: string; description?: string; image?: string }

export type Twitter = {
  card?: 'summary' | 'summary_large_image'
  site?: string
  creator?: string
  title?: string
  description?: string
  image?: string
}

export type PageSeo = {
  title?: string
  // false: the title is shown as written, without the site's title template.
  useTitleTemplate?: boolean
  description?: string
  canonical?: string
  robots?: Robots
  openGraph?: OpenGraph
  twitter?: Twitter
  structuredData?: Record<string, unknown>[]
  customCode?: string
}

// The site defaults pages fall back to (resolvedSeo is already resolved; these are the raw settings).
export type SiteSeo = {
  titleTemplate?: string
  siteName?: string
  description?: string
  defaultImage?: string
  favicon?: string
  robots?: Robots
  openGraph?: Pick<OpenGraph, 'type' | 'image'>
  twitter?: Pick<Twitter, 'card' | 'site' | 'creator'>
  structuredData?: Record<string, unknown>[]
  customHead?: string
  customCode?: string
}

export type ResolvedSeo = {
  title: string
  description?: string
  canonical?: string
  robots: { index: boolean; follow: boolean }
  openGraph: OpenGraph & { url?: string; siteName?: string }
  twitter: Twitter
  structuredData: Record<string, unknown>[]
  alternates: Record<string, string>
  customHead?: string
  customCode?: string
  favicon?: string
  // Site-ownership tags Brease adds for a search engine, e.g. Google Search Console's meta-tag verification.
  verification?: { google?: string }
}

export type Site = {
  name: string
  locales: string[]
  defaultLocale: string
  localeStrategy: LocaleStrategy
  urlTemplate: string | null
  seo: Record<string, SiteSeo>
  // The GA4 tag to render with ga4Tag(); absent from servers before it existed.
  analytics?: { ga4: string } | null
  // Search engine verification tags, also in every page's resolvedSeo.verification (rendered by the head helpers).
  verification?: { google: string } | null
  // The site's public address (its primary domain, e.g. "https://www.example.com"), the one canonical URLs
  // use; null before a domain is set. Use it for sitemaps and metadataBase.
  url?: string | null
}

// An image field in page content. `widths`: the resized WebP copies Brease made (see imageProps).
export type BreaseImage = {
  assetId: string
  url: string
  alt?: string
  width?: number
  height?: number
  widths?: number[]
}

// A link field in page content. An internal link also names its page: the delivery API sets its href to that
// page's URL in the requested locale, so renaming a page never breaks it. An external link is just the href.
export type BreaseLink = { label?: string; href: string; pageId?: string; target?: '_self' | '_blank' }

export type Page<T = Record<string, unknown>> = {
  pageId: string
  name: string
  // The page's parent in the page tree (null at the top level): pick the page's layout by it. Absent from servers
  // before 0.19.2.
  parentId?: string | null
  locale: string
  slug: string
  url: string
  hidden: boolean
  content: T
  seo: PageSeo
  resolvedSeo: ResolvedSeo
  alternates: Record<string, string>
  // Languages the page is left out of on purpose: it has no version there, and a locale switcher leaves them out.
  excludedLocales?: string[]
}

// The extra fields are absent from servers before they existed.
export type PageRef<T = Record<string, unknown>> = Pick<
  Page,
  'pageId' | 'locale' | 'slug' | 'url' | 'hidden'
> & {
  name?: string
  // false when the page is kept out of search (noindex): left out of sitemap().
  index?: boolean
  // The page tree as arranged in Brease.
  parentId?: string | null
  order?: number
  // With getPages({ withContent: true }).
  content?: T
}

export type NavigationItem = {
  id: string
  label: string
  url: string
  pageId?: string
  target?: '_self' | '_blank'
  children: NavigationItem[]
}

export type Navigation = { key: string; locale: string; items: NavigationItem[] }

export type Redirect = { source: string; destination: string; status: 301 | 302 | 307 | 308 }

export type Release = { id: string; number: number; commitSha: string; liveAt: string | null }

export type SitemapEntry = { url: string; lastModified?: string; alternates: Record<string, string> }
