# Changelog

## 1.1.0 (December 2026)

- Fonts loaded from Google's or Adobe's servers are flagged for sites with EU visitors (Munich court, 2022), with the free fix: host them yourself.
- Forms that ask for more than they need (a birthday, gender or address on a newsletter, a Social Security number anywhere) are listed by form and field.
- The privacy policy check now looks for data sent to AI providers and other outside services that the policy doesn't name, and for deletion promises with nothing in the code behind them.
- Public storage buckets holding user files are a "Don't launch yet" in the code pass.
- Companion chatbots (company, support, characters) get a self-harm response test and the California SB 243 and New York AI companion laws. Customer-service bots are left out, as the laws leave them out.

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
