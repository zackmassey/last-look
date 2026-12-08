# Rebuild mode

On when a new site is about to replace one that's live on the same domain. This is the mode for Brad Smith's story: he rebuilt a website that brought in 30 to 50 leads a month, launched it, and got zero leads for four months until he switched back.

The rule here is simple: everything the old site did for the business, the new one must still do. Scan both and compare.

## Steps

1. **Scan both.** Run `scan.mjs` on the live site (old) and on the staging or preview URL (new), into `.last-look/old.json` and `.last-look/new.json`.
2. **Every old page has a home.** Get the old site's URLs from its sitemap (`/sitemap.xml`), plus the main menu and footer links. For each, find the matching new URL. Old URLs that disappear need a 301 redirect to the closest new page. Write the redirect map in the format their host uses (`vercel.json` redirects, `netlify.toml`, `_redirects`, `next.config` redirects, Webflow or Framer redirect settings) and offer to add it.
3. **Every lead path still works.** Compare forms, phone links, booking widgets and email links. Each old way a customer could reach the business has a working twin on the new site. A form that existed on the old site and has no handler on the new one is the most common way leads go to zero.
4. **Tracking carries over.** Same analytics property and ad pixels (or deliberately new ones), same conversion events, so the numbers before and after can be compared.
5. **Search signals carry over.** Titles and descriptions on the top pages, structured data, the sitemap, and no `noindex` left from staging.
6. **Keep what was working.** Ask (or check analytics if they can share it) which pages brought the most leads or traffic. Those pages keep their URL, their main headline and their offer unless there's a reason to change them.
7. **Backup and rollback.** The old site is backed up and can go back up in minutes: an export, the old deployment kept, or DNS that can point back.
8. **After launch.** Save the old site's baseline (pages, forms, trackers, plus any traffic and lead numbers the user gives) to `.last-look/baseline.json`. On `/last-look --recheck`, compare: new 404s from old URLs, forms that stopped arriving, traffic and leads against the baseline. If leads drop by half for two weeks in a row, say so plainly and suggest the rollback.

## Sorting

Missing redirects for pages that get traffic, a lead path with no twin, or no rollback plan is **Don't launch yet**. Tracking that doesn't carry over is **Fix this week**.
