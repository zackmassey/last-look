# Site areas

Each area: when it's on, the quick pass (always run), the deep pass (when the quick pass fails), and how to sort findings. Scan fields are from `scan.json`.

## Pages and copy (always on)

Quick pass:
1. A visitor can tell in five seconds who this is for and what they get. Read the hero: headline, subhead, first button.
2. One main call to action per page. Two equal buttons fighting ("Book a call" and "Shop now" side by side) split attention.
3. No placeholder or test text: `basics.placeholderText`, "Lorem ipsum", "Your Company", (555) numbers, example@example.com, an old copyright year (`basics.copyrightYear` behind the current year).
4. Every page says what happens next after the button (a reply in 24 hours, a confirmation email).
5. The pages tell one story: what the pricing page sells matches what the home page offers (a photography studio selling a $29/month software plan is leftover template), and every page has the same menu and footer so nobody gets stuck. Look at the mobile screenshot: a page with no styling (browser-default black text and blue links) means the export or build lost its CSS.
6. `pagesSampled[].placeholderText` and `copyrightYear` cover the other pages; quote the page where you found it. Words like "your company name" inside an FAQ answer or legal text aren't placeholders: read the sentence before reporting it.

Deep pass: typos and broken sentences on the main pages, proof near the CTA (reviews, logos, numbers), a clear price or "how pricing works", an About with a real person, a contact route on every page.

Sorting: placeholder text on a live page is **Don't launch yet** (it reads as a scam). Weak headline or split CTA is **Fix this week**. Proof and polish are **Later**.

## Lead paths (on with any form, phone link or booking widget)

Quick pass:
1. Every form has a visible submit button, labels, and error messages that make sense.
2. Every `tel:` link uses a full number with country code, and every `mailto:` goes to a real address on the business's domain.
3. The booking widget loads and shows open times.
4. After submit, there's a thank-you message or page (find it in the code, or ask to test).

Deep pass, only with the user's OK: submit each form once with test data ("Last Look test, please ignore", a test email they give you) and confirm the thank-you page appears and the entry arrives where they expect. Check spam protection on forms: a honeypot field, Turnstile, hCaptcha or reCAPTCHA, or server-side rate limits.

Sorting: a form that errors or a dead phone link is **Don't launch yet** (it loses leads silently). No spam protection is **Fix this week** (bots fill forms within days of launch).

## Lead follow-up (on with any form or booking)

Brad Smith's leads didn't stop because the form broke. They stopped because nothing caught them. This area is about what happens after a submit.

Quick pass (mostly from the code, the rest goes to "things only you can answer"):
1. Where does the form go? Find the handler: an email service, a CRM (HubSpot, Pipedrive, GoHighLevel, Airtable, Notion, Supabase), a webhook, Formspree, Netlify Forms.
2. Does someone get notified, and is that inbox watched? (Ask.)
3. Does the person who submitted get an auto-reply that sets expectations?
4. Is the lead's source kept (UTM fields, page, referrer) so the owner knows which marketing works?

Sorting: a form that goes nowhere or to an unwatched inbox is **Don't launch yet**. No auto-reply or no source tracking is **Fix this week**.

## SEO and AI search (always on)

Quick pass:
1. `basics.robotsMeta` has no `noindex`, and `files.robots.body` doesn't `Disallow: /` (the classic staging setting left on at launch).
2. Every page has a unique title (under about 60 characters) and meta description (under about 155).
3. One H1 per page (`basics.h1Count`).
4. `files.sitemap.isXml` is true and listed in robots.txt.
5. `basics.canonical` points at the real domain, not a preview URL (`.vercel.app`, `.lovable.app`, `.netlify.app`, `localhost`).

6. `redirectChains`: http, the other host (www or bare) and http on the other host should each reach the final URL in **one** 301 or 308. Two or three hops, or a 302, is the most common slip on new builds.
7. `xRobotsTag`: a `noindex` in the response header hides the page just like the meta tag, and it's easy to miss.
8. `basics.canonical` matches the final URL exactly (https, the one host, no parameters, same trailing slash), and the sitemap uses the same form.
9. `robotsBlocks.search`: Googlebot, Bingbot or the AI search crawlers (OAI-SearchBot, PerplexityBot, Claude-SearchBot) shut out of the whole site. Blocking training crawlers (`robotsBlocks.training`: GPTBot, ClaudeBot, Google-Extended) is the owner's choice and doesn't hide the site from search. If `robotsBlocks.cloudflareManaged`, tell them to open Cloudflare's AI crawler settings: one toggle there can also block search crawlers.

Deep pass: `robotsBlocks.listsSitemap` (robots.txt should have a `Sitemap:` line), Search Console and Bing Webmaster Tools set up (`searchVerification` finds the DNS records, `basics.verificationMeta` the meta tags; Search Console as a Domain property via DNS covers every version of the site; Bing can import it from Search Console in a minute), a WebSite schema with the site's name on the home page (`basics.schemaWebSiteName`, it decides the name Google shows) and Organization with a logo and `sameAs` links to the owner's profiles (`basics.schemaSameAs`), a favicon of 48x48 or bigger (`basics.faviconSizes`), structured data (`basics.jsonLdTypes`: Organization or Person, LocalBusiness if there's an address, Product or Service, FAQ), `basics.lang` set, clean URLs, internal links between main pages, image alt text, AI crawlers not blocked in robots.txt by accident (GPTBot, ClaudeBot, PerplexityBot, Google-Extended) unless the owner wants that, `files.llms.status` (an llms.txt is a nice extra, not a must), Google Search Console and Bing Webmaster Tools verified (ask).

Sorting: noindex (meta or header) or Disallow-all, search crawlers blocked, or a canonical pointing at a preview URL, is **Don't launch yet** (the site won't show up in Google at all). Redirect chains and a canonical that doesn't match the final URL are **Fix this week**. Search Console and Bing not set up is **Fix this week** (do it on launch day so the first crawl shows up). Missing titles, descriptions or sitemap is **Fix this week**. Schema and llms.txt are **Later**.

## Local listings (on when the site shows a street address or a Google Maps link)

Quick pass:
1. Name, address and phone on the site match each other on every page.
2. There's a Google Business Profile, and the site links to it or embeds the map. (Ask whether they've claimed it.)
3. LocalBusiness structured data with the same name, address and phone.

Sorting: mismatched address or phone is **Fix this week** (Google trusts listings that agree everywhere). Schema is **Later**.

## Share previews (always on)

Quick pass: `basics.og.title`, `og.description`, `og.image` (absolute URL, 1200x630, opens), `twitterCard`, `favicon`, `appleTouchIcon`. Fetch the og:image URL and confirm it loads.

Sorting: missing or broken og:image is **Fix this week** (every shared link looks broken in iMessage, Slack and LinkedIn). Missing favicon is **Fix this week**. Apple touch icon is **Later**.

## Speed and images (always on)

Quick pass from `mobile`: `lcpMs` (good under 2500, poor over 4000), `cls` (good under 0.1), `transferKb` (heavy over 3000), `bigImages` (any image over 300 KB). In fetch mode, note "not tested" and judge only from image sizes you can fetch.

Deep pass: modern image formats (WebP, AVIF), lazy loading below the fold, fonts preloaded, no autoplay video with sound, third-party scripts count.

Sorting: LCP over 4 seconds on mobile is **Fix this week**. Over 8 seconds, or a page over 10 MB, is **Don't launch yet** (people leave before it loads). Format and lazy-loading tweaks are **Later**.

## Mobile and browsers (always on)

Quick pass from `mobile`: `horizontalOverflow` (the page scrolls sideways), `tinyTapTargets` (buttons and links under 24 px), `smallTextElements`, and look at the mobile screenshot the scan saved next to scan.json. If there's a phone number, a tap-to-call button that's easy to reach on mobile.

Sorting: sideways scrolling or a menu that doesn't open is **Don't launch yet**. Small tap targets and small text are **Fix this week**.

## Accessibility (always on)

Quick pass: images without alt (`basics.images.missingAlt`), form fields without labels, color contrast on the hero and buttons (look at the screenshot; body text needs 4.5:1), keyboard focus visible (tab through the home page with Playwright if available), `basics.lang` set, video has captions.

Overlay widgets (`features.accessibilityOverlay`: accessiBe, UserWay, AudioEye, EqualWeb and similar): an overlay doesn't make a site accessible and doesn't stop lawsuits. Sites running one still get sued, many disabled users block them, and in 2025 the FTC ordered accessiBe to pay $1 million for claiming its widget made sites compliant. Say this plainly when one is found: keep it if they like the features, but fix the real issues in the code, and remove any "fully ADA compliant" claim that rests on the widget.

Deep pass: if `npx @axe-core/cli` or Lighthouse is already installed, run it and fold in the serious and critical issues only.

Why it matters: in the US, ADA demand letters and lawsuits over websites run into the thousands each year, and small businesses get most of them. California's Unruh Act adds $4,000 per violation. See laws.md.

Sorting: unlabeled form fields, missing alt on images that carry meaning, or very low contrast on main text and buttons is **Fix this week**. If the site sells to the public in CA or NY, raise contrast and labels to **Don't launch yet**. An overlay with a "compliant" claim is **Fix this week**; an overlay alone is a note on the other items, not a finding. Everything else is **Later**.

## Links and 404s (always on)

Quick pass: `links.broken` (404, 410, or errors on the site's own pages; `links.couldNotCheck` lists outside sites like LinkedIn and Facebook that block automated checks, so don't report those as broken; before reporting an internal 404, open it once in the browser, since app routes like /login sometimes answer automated checks differently). `links.brokenImages` lists images on the site's own domain that return 404: a missing hero photo is **Don't launch yet** on a site that sells by looks, otherwise **Fix this week**.

When the 404s cluster on app pages (sign-up, login, dashboard, privacy) while the marketing pages load fine, the cause is often routing by network or region, not a broken site: Last Look's connection may be the only one getting 404s. Ask the owner to open one in their own browser. If nobody can confirm, put it under **Not tested** with the exact addresses and what came back, not under Don't launch yet, `files.notFound.status` is a real 404 (a 200 for a missing page confuses Google), and `files.notFound.looksCustom` (a branded 404 with a way back).

Sorting: broken links in the main menu or on a CTA are **Don't launch yet**. Other broken links are **Fix this week**. A plain 404 page is **Later**.
