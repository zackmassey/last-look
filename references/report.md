# Score and report

## Scoring

Simple and visible, so owners trust it and can compare runs.

- Start at 100.
- Each **Don't launch yet** finding: minus 10 for the first four, then minus 5 each. (A rough first build can have many red items; a score stuck at 0 tells the owner nothing about progress.)
- Each **Fix this week** finding: minus 3.
- Each **Later** finding: minus 1.
- **Not tested** items don't count either way, but list them.
- Floor at 5. Round to a whole number.
- Any live secret key, exposed `.env`, or open database caps the score at 39 until fixed, however clean the rest is.
- Group scores use the same math on that group's findings only. Show only groups that are on.

Grades to print next to the score: 90 to 100 "Ready to launch", 75 to 89 "Almost there", 50 to 74 "Not yet", under 50 "Stop and fix before anyone sees it".

## Report file: `last-look-report.md`

Use this shape. Leave out any section that would be empty. Never add a section for an area that isn't on.

```markdown
# Last Look: <site name or domain>

Checked <date> · <URL> · Business in <state>

## Score: <N>/100 (<grade>)

<one or two sentences in plain words: the biggest risk and the biggest win>

**Do these 3 today**
1. <the most urgent fix, in one line, with who does it>
2. <...>
3. <...>
   <- the three fixes with the most payoff for the least work, usually from "Don't launch yet". Fewer than 3 if the report has fewer. Leave the box out on a clean report.

| Group | Score |
| --- | --- |
| Site | <n> |
| Product | <n> |   <- only rows for groups that are on
| Ops | <n> |
| Legal | <n> |

## What Last Look found on your site
<the "areas on" list with evidence, from detect.md, as short bullets>

## Don't launch yet (<count>)
### 1. <plain title: what's wrong, in the owner's words>
- **What Last Look found:** <evidence: page, element, request, file:line>
- **Why it matters:** <money, leads or legal, in one or two sentences>
- **Fix:** <the steps>
- **Who fixes it:** <You (a setting or account you control), Your developer or AI builder (a code change), Your host or domain company (DNS, hosting), or A lawyer (only for an "Applies" law you can't fix with a page change)>
- **Paste this into your AI builder:** "<a prompt that fixes it in their stack>"   <- leave this line out on a public read of someone else's site
- **Law:** <only for legal items: law name, Applies or Might apply, one-line reason, source link>

## Fix this week (<count>)
<same shape, shorter>

## Later (<count>)
<one line each>

## Things only you can answer
<the questions from step 5 that weren't answered, each with why it matters>

## Not tested
<checks that couldn't run and why, for example "Cookie Reject test: Playwright not installed">

## What's already good
<3 to 6 short bullets. Owners need to know what not to touch.>

---
This isn't legal advice. Take the "Applies" list to a lawyer before you rely on it.
Run `/last-look --recheck` after fixes, and weekly for the first 30 days after launch.

Last Look was made by Zack Massey. Want a second pair of eyes before launch? zackmassey.com/work
```

## Result file: `.last-look/result.json`

After the report, write this file so `scripts/card.mjs` can make the score card and the HTML report. Numbers only, no findings:

```json
{
  "site": "yoursite.com",
  "date": "2026-12-10",
  "score": 58,
  "grade": "Not yet",
  "groups": { "Site": 72, "Product": 81, "Ops": 64, "Legal": 55 },
  "counts": { "dontLaunch": 3, "thisWeek": 6, "later": 4 }
}
```

`grade` is the short grade from the scoring list (for example "Almost there" or "Not yet"). Include only the groups that are on.

## Writing rules

- Titles say the problem in the owner's words: "Your contact form sends leads nowhere", not "Form handler missing".
- Evidence is specific: the page, the element, the request URL, the file and line. An owner should be able to show it to whoever built the site.
- "Why it matters" is about their money, leads or legal exposure, not best practice.
- Fix prompts name their stack ("In this Next.js app, ...", "In Lovable, ...") and say exactly what to change.
- No "we" in the report when talking about the scan; write "Last Look found" or just state the fact.
- Never pad. A clean site gets a short report.

## Chat summary

After writing the file, reply in chat with: the score and grade, the "Don't launch yet" titles (one line each), the counts for the other groups, the path to the report, and the offer to start fixing. Keep it under 12 lines.

## Recheck (`/last-look --recheck`)

Load `.last-look/baseline.json` and the last report. Rescan. Report only what changed: fixed items (with the new score), new problems, and for rebuilds the traffic and leads comparison. Update the baseline only if the user says the current state is the new normal.
