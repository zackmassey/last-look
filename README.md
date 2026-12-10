# Last Look

**The pre-launch check for your website.** A free Claude Code skill that checks a website or product before it goes live.

It asks one question (what state your business is in), scans your site, works out what your site actually has (forms, phone fields, checkout, subscriptions, logins, pixels, chat, AI), and then checks only those things. You get a score out of 100 and a plain-English list: what to fix before launch, what to fix this week, and what can wait.

It looks at 36 areas, including leaks and exposed keys, whether someone can break in (open admin pages, another customer's data, prices set in the browser), packages your AI made up, whether your forms actually reach you, SEO and AI search, speed, mobile, accessibility, payments, email deliverability, who owns your accounts, cookie consent, and the US state laws that apply to the features you have.

## What you need

- Claude Code (any plan).
- Node 18 or newer.
- Optional but recommended: Playwright, for the browser tests (cookie banner, trackers before consent, Global Privacy Control, mobile). Last Look offers to install it the first time. Without it, it still runs a lighter scan.

## Install

**With git** (Mac or Linux, in Terminal):

```
git clone https://github.com/zackmassey/last-look.git "$HOME/.claude/skills/last-look"
```

**Or from the zip** (from GitHub's green Code button, or the copy emailed from zackmassey.com/get/last-look):

1. Unzip it. You get a folder called `last-look` (rename it to that if it unzipped as `last-look-main`).
2. Move that folder into the `skills` folder inside the `.claude` folder in your home folder. Make the `skills` folder if it isn't there.
   - Mac or Linux, in Terminal: `mkdir -p "$HOME/.claude/skills" && mv last-look "$HOME/.claude/skills/"`
   - Windows: move it to `C:\Users\<you>\.claude\skills\`

## Run it

Open Claude Code (in your site's code folder if you have one, anywhere if you don't) and type:

```
/last-look yoursite.com
```

You can also just say "check my site before launch" and it will pick it up.

## What it does and doesn't do

- It only reads. It never submits a form, logs in or buys anything. The one thing it clicks is a cookie banner's Reject button, to see what still loads after someone says no.
- If your code is open, it reads that too (read-only), and it never prints a secret in full.
- It writes `last-look-report.md` in the folder you ran it from, plus a `.last-look` folder with the raw scan so you can run `/last-look --recheck` after fixing things.
- It offers to fix what it can, and only changes files when you say yes.
- Law notes are a starting point, not legal advice. Each one says which feature on your site triggers it and links the source. The law list is dated; if it's more than 90 days old, Last Look checks the sources before using it.

## License

MIT. Made by Zack Massey. If it finds something you want a second pair of eyes on: zackmassey.com/work
