# Which areas are on

Every finding in the report has to trace back to something the site has. This file maps scan evidence to areas. Field names are from `scan.json`.

## Always on (every site has pages and a domain)

| Area | Why it's always on |
| --- | --- |
| Pages and copy | Every site has a headline and a call to action |
| SEO and AI search | Every public page can be found or missed |
| Share previews | Every link gets shared somewhere |
| Speed and images | Every page loads |
| Mobile and browsers | Most visits are on phones |
| Accessibility | Every page can be used or not by someone with a disability |
| Links and 404s | Every site has links |
| Security and secrets | Every site has headers and scripts |
| Domain and DNS | Every site has a domain |
| Ownership and access | Every site lives in someone's account |
| Privacy policy | Only if the site collects anything: a form, an email field, any tracker, a login, a checkout, or a newsletter. A brochure page with none of these and no trackers skips it |

## Switched on by evidence

| Evidence in the scan | Areas it switches on |
| --- | --- |
| `areasOn.forms` (any form or email field) | Lead paths, Lead follow-up, Privacy policy (notice at collection), Email deliverability (if the site sends confirmations) |
| `features.telLinks` not empty | Lead paths (tap-to-call works on mobile) |
| `areasOn.phone` (phone field or "we'll text you") | Text and call consent |
| `areasOn.booking` | Lead paths (booking confirms), Lead follow-up |
| `areasOn.trackers` | Cookie management, State privacy laws, Analytics |
| `areasOn.adPixels` or ad UTM links | Ads readiness, Cookie management, State privacy laws (sharing for ads counts as a "sale" or "share" in most state laws) |
| `areasOn.sessionReplay` | Cookie management (wiretap risk is highest here) |
| `areasOn.chat` | Cookie management (chat widgets record conversations), Support |
| `areasOn.aiChat` or an AI chatbot found in the code | AI chatbot answers, AI cost and abuse limits, Can someone break in? |
| `areasOn.aiInBrowser` or AI SDKs in the code | AI cost and abuse limits, Security and secrets |
| `areasOn.payments` | Pricing page, Payments and tax, Refunds and receipts, Email deliverability, Launch-day load, Can someone break in? |
| `areasOn.subscriptions` | Subscriptions (auto-renewal laws), Refunds and receipts |
| `areasOn.pricing` without payments | Pricing page only |
| `areasOn.accounts` | Onboarding, Can someone break in?, Email deliverability, Backups and uptime, Launch-day load, AI cost and abuse limits (signup abuse), State privacy laws (account data) |
| `areasOn.newsletter` | Email marketing, Email deliverability |
| `areasOn.reviews` | Reviews and claims |
| `areasOn.claims` | Reviews and claims |
| `areasOn.affiliate` | Reviews and claims (disclosures) |
| `areasOn.localBusiness` (a street address in the page text, a local-business schema type, or a Google Maps link) | Local listings, but only if the business serves customers at a place or in an area. A company address in an online business's schema doesn't count. |
| `areasOn.eu` (euro prices, EU shipping, VAT) | EU visitors |
| `areasOn.thirdPartyFonts` | EU visitors (the fonts item) when `areasOn.eu` is on. Without EU signals, one **Later** line in Speed and images: "Host your fonts yourself: faster, and nothing goes to Google." Never a legal item for a US-only site. |
| `areasOn.formAsks` | Privacy policy and terms (forms ask only for what they need) |
| `areasOn.terms` (accounts, payments, uploads or an AI chatbot) | Privacy policy and terms (the terms items) |
| `areasOn.uploads` | Privacy policy and terms (DMCA agent), code checks (file uploads) |
| `areasOn.overlay` | Accessibility (the overlay item) |
| `areasOn.priceTricks` | Pricing page (full price, honest discounts, real countdowns), even without a checkout |
| `areasOn.health` | State privacy laws (health data rules, see laws.md) |
| `areasOn.kids` and the site seems aimed at children | State privacy laws (children's rules, see laws.md) |
| `areasOn.media` | Image, font and music rights (only flag when the images look like stock, AI-made or a brand's assets, or the code loads paid fonts; skip if the owner clearly made them) |
| `breakIn.openRoutes` or `breakIn.supabase.readableWithPublicKey` not empty, or `breakIn.firebase` open | Can someone break in? (even with no logins seen on the page) |
| `areasOn.launchSoon`, or the user mentions a launch date | Launch day |
| Code has a database, API routes, a server or cron jobs | Backups and uptime, Launch-day load, Security and secrets (code checks) |
| A different site is live on the domain than the one being built | Rebuild mode (`rebuild.md`) |

## How to judge "the site has it"

- The scan reads the home page and the requests it makes. Before you rule an area out, look at 3 to 5 more pages from `links.internalPages`: contact, pricing, book, shop, sign up, about. A form that only lives on /contact still counts.
- Matching on words is rough. "Monthly" in a blog post is not a subscription. Confirm with a second sign (a price, a checkout script, a "subscribe" button) before switching on a money or legal area.
- If the code is open, the code wins: a Stripe import, an auth library, an AI SDK or a `<form>` component counts even if the scan missed it.

## Write it down

Before checking anything, write the "areas on" list with evidence, for example:

```
Areas on (14):
- Core: pages and copy, SEO, share previews, speed, mobile, accessibility, links, security, domain, ownership
- Privacy policy: contact form on /contact
- Lead paths + follow-up: contact form, tel:+16155550100
- Cookie management: Meta Pixel, Google Analytics load on first visit
- Text and call consent: phone field on /contact
```

This list goes at the top of the report as "What Last Look found on your site". It shows the user why each section is there.
