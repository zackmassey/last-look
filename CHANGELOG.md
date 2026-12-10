# Changelog

## 1.0.0 (December 2026)

First public release.

- 36 areas in five groups, switched on only by what the site has.
- New area: Can someone break in? (open admin pages, customer lists, database tables readable with the public key, plus a code pass for prices set in the browser and success pages trusted over the payment webhook).
- Launch-day SEO checks: redirect chains, a hidden noindex header, canonicals that don't match the real address, search crawlers blocked by mistake, Search Console and Bing verification, site-name schema, favicon size.
- Security checks: raw error pages, open CORS, weak session cookies, packages an AI tool made up, keys left in git history.
- Score card images and an HTML report with copy buttons (`scripts/card.mjs`).
- "Do these 3 today" at the top of every report, and "Who fixes it" on every item.
- The deeper checks only run on a site the person owns or runs (`--owner`); everything else gets a normal visitor's read.
- Works in OpenAI Codex as well as Claude Code. Installs as a Claude Code plugin.
- Law list dated December 2026.
