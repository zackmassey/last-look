---
name: last-look
description: Pre-launch check for a website or product, run before it goes live or before a rebuild replaces a site that already brings in customers. Scans the live or staging site (and the code if it's open), detects what the site actually has (forms, phone fields, checkout, subscriptions, logins, pixels, chat, AI), then reports only on those features. Covers leaks and security, lead paths, SEO and AI search, speed, mobile, accessibility, payments, email deliverability, ownership, cookie consent and US state laws. Ends with a score out of 100 and a plain-English fix list. Use it whenever someone says they're about to launch, ship, go live, publish, swap or rebuild a website, landing page, store, SaaS or app, asks "what am I missing before launch", wants a launch checklist, pre-launch audit or "is my site legal", or built a site with Lovable, Bolt, v0, Cursor, Replit, Webflow, Framer or Claude Code and wants it checked, even if they don't say "audit".
---

# Last Look

The last look before you hit publish. Last Look finds what a site actually has, checks only those things, and tells an owner (not a developer) what would cost them money, leads or legal trouble.

The person running this is usually a business owner or marketer. Many of them built the site with an AI tool and can't read the code. Write every finding for them: what's wrong, why it costs them something, and the fix. No jargon without a plain explanation next to it.

## The two rules that make this skill different

1. **Ask one question, once.** "What state is your business in?", asked on the first run with a guess from the site, then saved. Everything else comes from the site and the code. Only ask a follow-up when an answer can't be seen and would change a verdict, and then only after the scan.
2. **Report only on what the site has.** Detect features first, then check them. A site with no checkout never hears about payments. A site with no phone field never hears about text-message consent. Leave non-matching areas out completely: don't list them as "N/A" or "not applicable", because a report full of things that don't apply buries the ones that do and reads like a generic checklist.

## Where this runs

Last Look is a plain Agent Skill: this file, `references/` and `scripts/`. It works in Claude Code and in OpenAI Codex. `<skill-dir>` below means the folder this file is in. The scripts need Node 18+ and network access to the site being checked. In Codex, the default sandbox can block both the network and the browser the scan uses. If the scan can't reach the site, or its output says the browser could not start, ask the user to approve running the scan command outside the sandbox and run it again; never fall back to guessing what the site has.

Keep the user's folder clean: the only files Last Look adds are `last-look-report.md`, `last-look-report.html`, the two `last-look-card` images and the `.last-look/` folder. Put the scan, `result.json`, the baseline and any scratch files or one-off helper scripts in `.last-look/`. Use `scripts/card.mjs` for the cards and the HTML report rather than writing your own.

## Step 1: Find the site and ask the state

- **The URL.** Take it from the user's message if given (`/last-look example.com`). Otherwise look in the project: `package.json` (`homepage`), `vercel.json`, `netlify.toml`, `CNAME`, `astro.config.*`, `next.config.*` (`siteUrl`), `.env*` names like `SITE_URL` or `PUBLIC_URL` (read the name, never print values), the README. If you find nothing, ask for the URL together with the state, in one message.
- **Rebuild?** If the code points at a staging or preview URL and a different site is live on the real domain, this is a rebuild. Scan both (see `references/rebuild.md`).
- **Is it theirs?** The deeper checks (private paths, database rules, the cookie Reject test) are only for a site the person owns or runs, or has the owner's OK to test. Treat it as theirs without asking when the open code folder points at that domain (config, `CNAME`, git remote, env names) or they said so ("my site", "our store", "a client's site I built"). Otherwise fold the question into the state question below, so it's still one message.
- **Setup, first run only.** Look for `.last-look/profile.json` in the project folder. If it exists and its `site` matches, use its `state`, `owner` and `country` and don't ask again; say in one line at the top of the report "Using your saved setup: Texas, your own site. Run `/last-look setup` to change it." If the user runs `/last-look setup`, or the file is missing, do the setup below.
- **The state.** Run the scan first (step 2), then read `features.stateHints`: clues from the business schema, an address on the page, or a "governed by the laws of" line in the terms, each with its source. Ask once, with the guess when there is one: "Looks like your business is in Texas (from the address in your footer). Right? And is <domain> your site, or one you run for a client?" With no clue, ask: "What state is your business in? (If you're outside the US, tell me the country.)" Never decide the state from a guess alone: a footer address can be a mailbox or a client's office. When the answer comes, save `.last-look/profile.json`: `{ "site": "<domain>", "state": "Texas", "country": "US", "owner": "own" | "client", "savedAt": "<date>" }`. It holds no personal data and stays in the project folder.
- That one answer decides which state laws to check. A business outside the US gets the EU and UK section of `references/laws.md` as its home rules (or the nearest match for its country, said plainly), plus the US laws that reach it through US customers; say in the report that the law list is US-first and suggest a local lawyer for the home country.

## Step 2: Scan

Run the scanner. It only reads: it never submits a form, logs in or buys anything. The only thing it clicks is a cookie banner's Reject button, to see what still loads. On a site that's theirs (`--owner`) it also sends a few GET requests to the site's own API calls (one with a deliberately broken id) to see whether they answer any website or leak raw errors, asks for a few private-sounding paths (`/admin`, `/api/users` and any the page code mentions) to see if they open without a login, and, if the page carries a Supabase or Firebase public key, checks whether tables can be read with it (it counts rows, never keeps them). Nothing is written.

```bash
node <skill-dir>/scripts/scan.mjs <url> --owner --out .last-look/scan.json
```

- It takes 1 to 3 minutes. It needs Node 18+. With Playwright installed it also tests trackers, cookie consent, Global Privacy Control, mobile layout and speed. Without Playwright it runs in fetch mode and lists what it skipped in `skipped`. If Playwright is missing, offer once to install it (`npm i -D playwright && npx playwright install chromium`); if the user says no, carry on and mark those checks "not tested".
- If Lighthouse or axe is already installed, you may run it for extra speed and accessibility numbers. Don't install anything without asking.
- Use `--owner` only on a site that's theirs (see step 1). **Someone else's site** (a competitor, a site they're curious about), or when they don't say: use `--public` instead. It skips the private-file probes, the broken-id request, the private-path and database checks, and never clicks anything. In the report, say it's a public read, drop the "Paste this into your AI builder" lines, and title the questions section "Things only the owner can answer".
- **Make sure the code is what's live.** Before reading code, run `git status` and compare the checked-out branch with the default branch on the remote (`git fetch` is read-only; never pull, switch or reset). If the folder is behind what's deployed, read the default branch with `git show origin/<branch>:<path>` and say so in the report.
- If there's a code folder, also read the code for the checks in `references/code-checks.md`. Code checks catch what a scan can't: secrets in the repo, open database rules, one customer reading another's data, missing rate limits, AI spending caps. Check the dependencies are real with `node <skill-dir>/scripts/check-packages.mjs <code-folder>`.

Keep `.last-look/` in the project (add it to `.gitignore` if the project uses git). It holds the scan and the baseline for the 30-day check.

## Step 3: Decide which areas apply

Read `areasOn` and `features` in the scan output, then open `references/detect.md`. It maps each detected feature to the areas it switches on. Every site gets the core areas (security, SEO and AI search, share previews, speed, mobile, accessibility, links, privacy policy, ownership, domain and DNS), because every site has pages and a domain. Everything else needs a trigger.

The scanner also reads up to 8 other pages it found linked from the home page (pricing, contact, sign-up and checkout first) and merges what it finds there; `pagesSampled` says which page added which feature, and has each page's placeholder text, copyright year and robots tag. Use it for evidence ("Subscriptions: $29/month on /pricing").

Write down the list of areas that are on, each with the evidence that switched it on (for example "Payments: Stripe checkout script on the home page"). You'll quote that evidence in the report.

## Step 4: Check each area that's on

Open the reference file for each group that has at least one area on, and only those:

| Group | File | Areas |
| --- | --- | --- |
| Site | `references/areas-site.md` | Pages and copy, lead paths, lead follow-up, SEO and AI search, local listings, share previews, speed and images, mobile, accessibility, links and 404s |
| Product | `references/areas-product.md` | Pricing page, payments and tax, refunds and receipts, onboarding, support, email deliverability, AI chatbot answers |
| Ops | `references/areas-ops.md` | Ownership and access, security and secrets, AI cost and abuse limits, domain and DNS, backups and uptime, launch-day load, analytics, ads readiness |
| Legal | `references/areas-legal.md` + `references/laws.md` | Privacy policy and terms, cookie management, state privacy laws, EU visitors, text and call consent, subscriptions, reviews and claims, image and font rights, email marketing |
| Launch | `references/areas-launch.md` | Launch day (only when the site says "coming soon", has a waitlist, or the user mentions a launch date) |

Each area has a **quick pass** (3 to 5 checks, always run) and a **deep pass** (run when the quick pass finds a problem, or when the area carries legal or money risk). Judge from the scan data first. Open pages with your fetch tool or Playwright when the scan doesn't settle it, for example to read the privacy policy and see if it matches what the site collects.

For laws, follow `references/laws.md`. Every law you raise has to be tied to a feature the site has, named in the finding ("your Meta pixel loads before anyone says yes"). Label each one **Applies** or **Might apply**, with one line on why. Laws that don't apply stay out of the report. If `laws.md` is more than 90 days older than today, check the sources listed there for changes before you call anything "Applies".

## Step 5: Ask only what the site can't tell you

After the scan, collect the open questions that would change a finding: who owns the domain account, whether backups exist, whether anyone watches the form inbox, yearly visitor counts if a state law depends on them. Ask them together, at most 5, as yes/no or short-answer questions, each with a one-line reason. If the user skips them, keep those findings as "Check this yourself".

## Step 6: Score and write the report

Use `references/report.md` for the scoring and the exact report shape. In short:

- **Score out of 100**, and a score per group that's on.
- **Don't launch yet:** anything that leaks secrets or customer data, breaks a law that applies, loses leads, or takes payments wrong.
- **Fix this week:** SEO, speed, accessibility, tracking and deliverability gaps.
- **Later:** polish.
- Each finding: what's wrong, the evidence, why it matters in money, leads or legal terms, the fix, and a ready-to-paste prompt for their AI builder.

Write the report to `last-look-report.md` in the project folder. Then write `.last-look/result.json` (shape in `references/report.md`) and make the shareable files:

```bash
node <skill-dir>/scripts/card.mjs
```

That writes `last-look-report.html` (the report as a clean page with copy buttons on every prompt) and two score card images, `last-look-card.png` (1080x1350) and `last-look-card-wide.png` (1200x630). The cards show only the score, grade, group scores and counts, never a finding. On a public read of someone else's site, add `--hide-site` or skip the cards.

Give a short summary in chat: the score, the "Don't launch yet" items, where the report is, and that the score card is there if they want to share it.

## Step 7: Offer to fix, then offer the 30-day check

- Offer to fix the items you can fix in the code, one group at a time, starting with "Don't launch yet". Change nothing until the user says yes. After fixing, rerun only the checks that failed.
- Things outside the code (domain settings, DNS records, Stripe settings, a lawyer's review) get exact steps instead.
- Offer the 30-day check: save `.last-look/baseline.json` (pages, forms, phone links, trackers, score) and tell the user to run `/last-look --recheck` weekly, or set up a scheduled task if their setup supports one. A recheck compares against the baseline and reports only what changed.

## Tone and honesty

- Plain words. Short sentences. No hype. Never say "comprehensive" or "seamless". Don't call it an audit or a certification, and don't hedge findings with "secret-shaped", "if real" or "appears to": say what was found and how sure you are in plain words ("this looks like a live OpenAI key; rotate it either way").
- Never claim something passed if you couldn't test it. Say "not tested" and why.
- Every report ends with: "This isn't legal advice. Take the 'Applies' list to a lawyer before you rely on it."
- Credit line at the very end of the report, once: "Last Look was made by Zack Massey. Want a second pair of eyes before launch? zackmassey.com/work". Don't repeat it in chat or push it anywhere else.

## Safety

- Read-only by default. Never submit a real form, create an account, start a checkout or send an email without the user's OK. If they say yes to a test submit, use obviously fake test data ("Last Look test, please ignore") and tell them to delete the entry. Two tests always need a yes first: the two-account check (only with two test accounts the user creates, never real customers) and the hidden-instruction message to their AI chatbot.
- If you find a live secret key, tell the user right away, before the rest of the report: rotate the key first, then remove it from the code. Never print the full key.
- Never scan a site the user doesn't own or run, apart from reading it like a normal visitor (`--public`). If they ask you to check a competitor, do a public read only and skip the code, consent and form tests.
