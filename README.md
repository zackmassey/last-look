# Last Look

**The pre-launch check for your website.** A free skill for Claude Code and OpenAI Codex that finds what people miss before they launch, and only reports on what your site actually has.

![Last Look running on a sample site, then the score card it makes](assets/demo.gif)

You give it your site and answer one question: what state your business is in. It loads your site like a visitor, works out what's there (forms, phone fields, a checkout, subscriptions, logins, pixels, chat, AI), and checks only those things. No checkout, no payment advice. No phone field, no text-message rules.

You get back:

- **A score out of 100**, and one for each part of your site.
- **Three lists:** Don't launch yet, Fix this week, Later. Each item says what it found, why it costs you money, leads or legal trouble, who fixes it, and a prompt to paste into the AI tool you built with.
- **A report page** (`last-look-report.html`) with a copy button on every prompt, to read, print or send to whoever built the site.
- **A score card** to share when you're proud of the number.

[See a full sample report](examples/last-look-report.md) for a made-up site.

<img src="assets/score-card.png" width="380" alt="A Last Look score card: 58 out of 100, Not yet, with scores for Site, Product, Ops and Legal">

## What it checks

36 areas in five groups. Each one only shows up in your report when your site has the thing that triggers it.

| Group | Areas |
| --- | --- |
| Your site | Pages and copy, lead paths, lead follow-up, SEO and AI search, local listings, share previews, speed and images, mobile, accessibility, links and 404s |
| Your product | Pricing page, payments and tax, refunds and receipts, onboarding, support, email deliverability, AI chatbot answers, can someone break in? |
| Behind the scenes | Ownership and access, security and secrets, AI cost and abuse limits, domain and DNS, backups and uptime, launch-day load, analytics, ads readiness |
| Is it legal | Privacy policy and terms, cookie management, state privacy laws, EU visitors, text and call consent, subscriptions, reviews and claims, image, font and music rights, email marketing |
| Launch day | Baseline numbers, who's watching, a rollback plan |

Rebuilding a site that already brings in customers? Last Look scans the old one too and checks the new one still does everything the old one did (pages, forms, phone links, redirects).

## Install

You need Node 18 or newer. [Playwright](https://playwright.dev) is optional but recommended: it powers the browser tests (cookie banner, trackers after Reject, Global Privacy Control, mobile, speed). Last Look offers to install it the first time.

### Claude Code

In Claude Code, paste:

```
/plugin install last-look --marketplace zackmassey/last-look
```

Or copy it into your skills folder by hand:

```bash
# Mac or Linux
git clone https://github.com/zackmassey/last-look.git ~/.claude/skills/last-look
```

```powershell
# Windows (PowerShell)
git clone https://github.com/zackmassey/last-look.git "$env:USERPROFILE\.claude\skills\last-look"
```

### OpenAI Codex

```bash
# Mac or Linux
git clone https://github.com/zackmassey/last-look.git ~/.agents/skills/last-look
```

```powershell
# Windows (PowerShell)
git clone https://github.com/zackmassey/last-look.git "$env:USERPROFILE\.agents\skills\last-look"
```

The scan needs the internet and a browser, which Codex's sandbox blocks by default. When Codex asks to run the scan outside the sandbox, say yes. If you say no, it still runs a lighter scan and lists what it couldn't test.

### No git?

Download the zip (green **Code** button, then **Download ZIP**), unzip it, rename the folder to `last-look`, and move it into the skills folder above (`.claude/skills` for Claude Code, `.agents/skills` for Codex, both in your home folder).

## Run it

Open Claude Code or Codex in your site's code folder if you have one (anywhere if you don't) and say:

> Run Last Look on yoursite.com

Or call it by name: `/last-look yoursite.com` in Claude Code (`/last-look:last-look` if you installed the plugin), `$last-look yoursite.com` in Codex. Saying "check my site before launch" works too.

It takes 2 to 5 minutes. After you fix things, run it again with `--recheck` to see only what changed. Running it weekly for the first 30 days after launch catches what breaks once real visitors show up.

## What it does and doesn't do

- **It runs on your computer.** Nothing is sent to me or to any Last Look server. The scan only connects to the site being checked, that site's DNS records, and the public npm registry (to check your code's packages are real). The report page and score card load their fonts from Google Fonts.
- **It only reads.** It never submits a form, logs in, buys anything or changes your code without asking. With your OK it can fix what it finds, one group at a time.
- **The deeper checks only run on your own site.** On a site you own or run, it also clicks Reject on the cookie banner, tries a few private-sounding pages (like `/admin`) to see if they open without a login, and checks whether your database can be read with the public key in your page (it counts rows, it never keeps them). On anyone else's site it does a normal visitor's read and nothing more.
- **It never prints a secret.** If it finds a live key, it tells you to rotate it first and shows only the last few characters.
- **Law notes aren't legal advice.** Each one says which feature on your site triggers it, whether it **Applies** or **Might apply**, and links the source. The law list is dated (last updated December 2026), and Last Look checks the sources again when it's more than 90 days old.

## Files it makes

In the folder you run it from:

- `last-look-report.md` and `last-look-report.html`: the full report.
- `last-look-card.png` (1080x1350) and `last-look-card-wide.png` (1200x630): the score card. It shows the score, the grade and the counts, never a finding.
- `.last-look/`: the raw scan and the baseline for rechecks. Add it to `.gitignore`.

## License

MIT. Made by [Zack Massey](https://zackmassey.com). If it finds something you want a second pair of eyes on: [zackmassey.com/work](https://zackmassey.com/work)
