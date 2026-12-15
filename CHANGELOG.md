# Changelog

## 0.19.3

- `brease-client build`: content that would run script is never rendered. HTML with `<script>`, event handlers
  (`onerror=`…) or `javascript:` links is shown as text, links and images with script URLs are left out, and
  background image URLs can't break out of their `style`.

## 0.19.2

- `getPage()` returns the page's `parentId`: pick a page's layout by its parent (`page.parentId === news.pageId`).
- `brease-client build` also picks `templates/<parent's slug>/page.html` for the children of a page, whatever their
  own slugs are.

## 0.19.1

- `brease-client build`: `templates/<slug>.html` for one page and `templates/<first segment>/page.html` for the pages under it.

## 0.19.0

- Breaking: page templates are no longer a Brease concept. `getPages()` drops the `template` option and page
  references no longer carry `template`; a `template` field in a page's content is plain data like any other.
  Pick a page's layout from its route (the home page, pages under a parent such as `news/`) and build lists from a
  parent page's children with `getPages({ parentId, withContent: true })`.
- `brease-client build` picks the HTML file by route: `templates/home.html` for the home page, `templates/<slug>.html`
  for that one page, `templates/<first segment>/page.html` for the pages under it, else `templates/page.html`.
