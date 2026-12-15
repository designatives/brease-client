// Copied from @brease/shared markup.ts (the package has no dependencies): keep the two in step.
// Content that would run script where a site or the editor shows it. Checked on every content write (agent, editor,
// dashboard, MCP); only problems a change adds block it. Code is the developer's own and isn't checked here.
// Deliberately coarse: any string with markup is read as HTML, and a match anywhere in it counts.

const BLOCKED_TAGS = [
  'script',
  'style',
  'frame',
  'frameset',
  'object',
  'embed',
  'applet',
  'base',
  'meta',
  'link',
  'form',
  'template',
  'noscript',
  'xmp',
  'plaintext',
  'math',
  'portal',
  // Inline SVG can set a link's target from an animation (<animate attributeName="href" values="javascript:…">).
  'svg',
  'animate',
  'set'
]
// One run of spaces on each side of the slash, so a long run of spaces is read once (no backtracking).
const BLOCKED_TAG = new RegExp(`<\\s*(?:/\\s*)?(${BLOCKED_TAGS.join('|')})\\b`, 'i')
// <iframe> only for embeds from these hosts, over https (srcdoc is refused with the other attributes).
const EMBED_HOSTS = new Set([
  'www.youtube.com',
  'youtube.com',
  'www.youtube-nocookie.com',
  'youtube-nocookie.com',
  'player.vimeo.com',
  'www.google.com',
  'maps.google.com',
  'open.spotify.com',
  'www.loom.com',
  'calendly.com'
])
const IFRAME_TAG = /<\s*iframe\b((?:"[^"]*"|'[^']*'|[^'">])*)>?/gi
const SRC_ATTR = /(?:^|[\s"'/])src\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi

function badEmbed(attrs: string): string | null {
  const sources = [...attrs.matchAll(SRC_ATTR)].map((m) =>
    squeeze((m[1] as string).replace(/^["']|["']$/g, ''))
  )
  if (!sources.length) return 'An <iframe> needs an https src from a known embed host'
  for (const src of sources) {
    let host = ''
    try {
      const url = new URL(src)
      if (url.protocol === 'https:') host = url.hostname.toLowerCase()
      if (host === 'www.google.com' && !url.pathname.startsWith('/maps/embed')) host = ''
    } catch {}
    if (!EMBED_HOSTS.has(host))
      return 'Embeds (<iframe>) are only allowed from YouTube, Vimeo, Google Maps, Spotify, Loom and Calendly'
  }
  return null
}

const EVENT_ATTR = /[\s"'/]on[a-z]+\s*=/i
const OTHER_ATTR = /[\s"'/](srcdoc|formaction|xlink:href)\s*=/i
const STYLE_CODE = /expression\s*\(|@import|behavior\s*:|-moz-binding/i
const ANY_SCHEME = /^([a-z][a-z0-9+.-]*):/i
const RASTER_DATA = /^data:image\/(png|jpe?g|gif|webp|avif);/i

const NAMED: Record<string, string> = {
  colon: ':',
  tab: '\t',
  newline: '\n',
  lpar: '(',
  rpar: ')',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  amp: '&',
  sol: '/',
  bsol: '\\'
}

function decodeEntities(value: string): string {
  return value.replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z]+);?/gi, (whole, body: string) => {
    if (body[0] === '#') {
      const code =
        body[1] === 'x' || body[1] === 'X' ? Number.parseInt(body.slice(2), 16) : Number(body.slice(1))
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : ''
    }
    return NAMED[body.toLowerCase()] ?? whole
  })
}

// How a browser reads a URL's scheme: entities decoded, control characters and whitespace dropped.
// biome-ignore lint/complexity/useRegexLiterals: a literal would hold the control characters biome refuses
const INVISIBLE_IN_URL = new RegExp(
  '[\\u0000-\\u0020\\u007f-\\u009f\\u00ad\\u200b-\\u200f\\u2028\\u2029\\ufeff]',
  'g'
)
const squeeze = (value: string) => decodeEntities(decodeEntities(value)).replace(INVISIBLE_IN_URL, '')

function badScheme(value: string, allowed: (scheme: string) => boolean): string | null {
  const url = squeeze(value)
  const scheme = ANY_SCHEME.exec(url)?.[1]?.toLowerCase()
  if (!scheme || allowed(scheme)) return null
  if (scheme === 'data' && RASTER_DATA.test(url)) return null
  return `${scheme}: links aren't allowed`
}

const LINK_SCHEMES = new Set(['http', 'https', 'mailto', 'tel'])
const IMAGE_SCHEMES = new Set(['http', 'https'])

// A link's href: http(s), mailto, tel, relative paths and #anchors.
export const unsafeHref = (href: string) => badScheme(href, (s) => LINK_SCHEMES.has(s))
// An image or media URL: http(s), relative, or an inline raster image.
export const unsafeSrc = (src: string) => badScheme(src, (s) => IMAGE_SCHEMES.has(s))

// Why a string would run script if shown as HTML, or null when it wouldn't.
export function unsafeMarkup(value: string): string | null {
  if (!value.includes('<') && !value.includes('&')) return null
  for (const text of [value, decodeEntities(value)]) {
    if (!text.includes('<')) continue
    const tag = BLOCKED_TAG.exec(text)
    if (tag) return `<${(tag[1] as string).toLowerCase()}> isn't allowed in content`
    for (const m of text.matchAll(IFRAME_TAG)) {
      const bad = badEmbed(m[1] ?? '')
      if (bad) return bad
    }
    if (EVENT_ATTR.test(text)) return 'Event handler attributes (on…=) aren’t allowed in content'
    const other = OTHER_ATTR.exec(text)
    if (other) return `The ${(other[1] as string).toLowerCase()} attribute isn't allowed in content`
    if (STYLE_CODE.test(text)) return 'Script in styles isn’t allowed in content'
    for (const m of text.matchAll(
      /(?:href|src|action|poster|background|data|cite|values|to|from)\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi
    )) {
      const raw = (m[1] as string).replace(/^["']|["']$/g, '')
      const bad = badScheme(raw, (s) => LINK_SCHEMES.has(s))
      if (bad) return bad
    }
    for (const m of text.matchAll(/url\s*\(([^)]*)\)/gi)) {
      const bad = unsafeSrc((m[1] as string).trim().replace(/^["']|["']$/g, ''))
      if (bad) return bad
    }
  }
  return null
}
