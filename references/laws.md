# Laws a website can break on day one (US-first)

**As of: 2026-12-08.** Laws change often. If today is more than 90 days after this date, open the sources at the bottom before you label anything **Applies**, and say in the report which date you checked against.

How to use this file:
1. Only raise a law when the site has the feature that triggers it. Name the feature in the finding.
2. Label it **Applies** (the trigger is there and the threshold is clearly met or there isn't one) or **Might apply** (the trigger is there but a threshold depends on facts you can't see). Leave everything else out.
3. One line on why, one line on the fix, the source link.
4. End the report with: "This isn't legal advice. Take the 'Applies' list to a lawyer before you rely on it."

## 1. Laws with no size threshold (any business)

| Law | Trigger on the site | What it requires | Source |
| --- | --- | --- | --- |
| California Online Privacy Protection Act (CalOPPA), Bus. & Prof. Code 22575 to 22579 | Collects any personal info (form, newsletter, account, checkout, tracker) from people in California, which almost every US site does | A conspicuous privacy policy: what's collected, who it's shared with, how users can review or change it, how the site responds to Do Not Track, effective date | [CA AG](https://oag.ca.gov/privacy/privacy-laws) |
| Delaware Online Privacy and Protection Act, 6 Del. C. 1205C | Same, for Delaware residents | A privacy policy, similar to CalOPPA | [Delaware Code](https://delcode.delaware.gov/title6/c012c/index.html) |
| Nevada NRS 603A.340 | Same, for Nevada residents | A privacy notice; a sale opt-out request route | [Nevada Legislature](https://www.leg.state.nv.us/nrs/nrs-603a.html) |
| CAN-SPAM Act (federal) | Marketing emails | Working unsubscribe honored within 10 business days, physical postal address, honest subject and from lines | [FTC guide](https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business) |
| FTC rule on fake reviews and testimonials, 16 CFR Part 465 (effective Oct 21, 2024) | Testimonials, reviews, review widgets | No fake or AI-written reviews, no undisclosed insider reviews, no review suppression; civil penalties per violation | [FTC](https://www.ftc.gov/legal-library/browse/rules/rule-use-consumer-reviews-testimonials) |
| FTC Endorsement Guides, 16 CFR Part 255 | Affiliate links, sponsored posts, paid or gifted testimonials | Clear and conspicuous disclosure of the connection | [FTC](https://www.ftc.gov/business-guidance/resources/ftcs-endorsement-guides-what-people-are-asking) |
| FTC Act Section 5 (deceptive claims) | Results claims, "guaranteed", before-and-after | Claims need proof; atypical results need a typical-results statement | [FTC](https://www.ftc.gov/business-guidance/advertising-marketing) |
| ADA Title III (federal) plus California Unruh Act and New York State and City human rights laws | Any public site of a business that serves the public | No DOJ rule for private sites, but courts and demand letters use WCAG 2.1 AA; Unruh adds $4,000 minimum damages per violation | [DOJ guidance](https://www.ada.gov/resources/web-guidance/) |
| Washington My Health My Data Act (RCW 19.373) | Any consumer health data: health, wellness, fitness, therapy, fertility, location near clinics, from Washington consumers or processed in Washington | Separate consumer health privacy policy linked on the home page, consent before collecting or sharing, no geofencing near health facilities; private right of action | [WA AG](https://www.atg.wa.gov/protecting-washingtonians-personal-health-data-and-privacy) |
| Nevada SB 370 (consumer health data) | Same, for Nevada | Similar to Washington, no private right of action | [Nevada Legislature](https://www.leg.state.nv.us/Session/82nd2023/Bills/SB/SB370_EN.pdf) |
| COPPA (federal), amended rule compliance date Apr 22, 2026 | Site or app aimed at children under 13, or actual knowledge of child users | Verifiable parental consent before collecting kids' data, a children's privacy notice, data retention limits | [FTC](https://www.ftc.gov/business-guidance/resources/complying-coppa-frequently-asked-questions) |
| California companion chatbot law, SB 243 (Bus. & Prof. Code 22601 to 22606, in force Jan 1, 2026) | A chatbot people use for company, emotional support or a character, not one used only for customer service or business operations | Tell users it's an AI, a protocol that answers self-harm talk with crisis referrals, publish that protocol on the site, extra rules for minors; people can sue for $1,000 per violation | [Bill text](https://leginfo.legislature.ca.gov/faces/billNavClient.xhtml?bill_id=202520260SB243) |
| New York AI companion law, General Business Law Article 47 (in force Nov 5, 2025) | Same kind of companion bot, for New York users | Detect and respond to self-harm talk with crisis referrals; remind users at the start and every 3 hours that it's not a human; enforced by the attorney general | [NY GBL](https://www.nysenate.gov/legislation/laws/GBS/1701) |
| California SB 478, Civil Code 1770(a)(29) (in force Jul 1, 2024) | Prices shown to Californians | The first price shown includes every mandatory fee; only government taxes and real shipping can be added later; restaurants and bars may show a mandatory fee clearly wherever prices appear (SB 1524) | [CA AG FAQ](https://oag.ca.gov/hiddenfees) |
| FTC Guides Against Deceptive Pricing, 16 CFR 233 | Struck-through "was" prices, "compare at" prices | A former price must be one the item was really offered at, in good faith, for a reasonable time | [eCFR](https://www.ecfr.gov/current/title-16/chapter-I/subchapter-B/part-233) |
| FTC final order against accessiBe (Apr 22, 2025) | Accessibility overlay widgets and "ADA compliant" claims | $1 million; an overlay can't be claimed to make a site compliant | [FTC](https://www.ftc.gov/news-events/news/press-releases/2025/04/ftc-approves-final-order-requiring-accessibe-pay-1-million) |
| DMCA safe harbor, 17 U.S.C. 512(c) | Users can upload files or post content | Register a designated agent with the Copyright Office ($6, renew every 3 years) and act on takedown notices; without it, no safe harbor | [Copyright Office](https://www.copyright.gov/dmca-directory/) |
| Clickwrap enforceability, Berman v. Freedom Financial Network (9th Cir. 2022) | Terms of service on sign-up or checkout | Terms bind users when the notice is clear and next to the button, and the user takes an action that shows agreement | [Opinion](https://cdn.ca9.uscourts.gov/datastore/opinions/2022/03/30/20-16278.pdf) |
| TCPA (federal) | Phone field used for marketing texts or autodialed calls | Prior express written consent for marketing texts and calls, opt-out honored; $500 to $1,500 per message in private suits | [FCC](https://www.fcc.gov/general/telemarketing-and-robocalls) |

## 2. Comprehensive state privacy laws (thresholds)

Trigger on the site: trackers, ad pixels, accounts, newsletters, or any data that's sold or "shared" for ads. Ad pixels (Meta, TikTok, Google Ads and similar) usually count as selling or sharing for targeted advertising, which brings in the opt-out duties.

**Home state rule:** if the business's home state is on this list, check its threshold. **Visitor rule:** these laws protect residents, so an out-of-state law can apply to a business anywhere. List the home state's law, plus California's, plus Texas's and Nebraska's (no numeric floor), as **Might apply** when ad pixels run, unless the user's answers rule them out.

Most small businesses fall under the numeric thresholds. Say so plainly: "Below 35,000 Connecticut visitors a year, this law likely doesn't apply to you." Ask the visitor-count question in step 5 only when it would change a "Don't launch yet" item.

| State and law | In effect | Applies to businesses that, each year | Must honor GPC |
| --- | --- | --- | --- |
| California CCPA/CPRA | Jan 1, 2020 | Revenue over $26,625,000, or 100,000 CA consumers or households, or 50% of revenue from selling or sharing data | Yes |
| Virginia VCDPA | Jan 1, 2023 | 100,000 consumers, or 25,000 plus over 50% of revenue from selling data | No |
| Colorado CPA | Jul 1, 2023 | 100,000 consumers, or 25,000 plus any revenue from selling data | Yes |
| Connecticut CTDPA | Jul 1, 2023 (lower threshold from Jul 1, 2026) | 35,000 consumers, or any volume if processing sensitive data or selling data | Yes |
| Utah UCPA | Dec 31, 2023 | Revenue of $25M or more AND (100,000 consumers, or 25,000 plus over 50% of revenue from selling) | No |
| Florida FDBR | Jul 1, 2024 | Over $1B global revenue plus specific business models; selling sensitive data needs consent for any for-profit business | No |
| Oregon OCPA | Jul 1, 2024 | 100,000 consumers, or 25,000 plus 25% or more of revenue from selling | Yes |
| Texas TDPSA | Jul 1, 2024 | No numeric floor: any business that isn't a small business by SBA standards; selling sensitive data needs consent even for small businesses | Yes |
| Montana MCDPA | Oct 1, 2024 (lower threshold from Oct 1, 2025) | 25,000 consumers, or 15,000 plus over 25% of revenue from selling | Yes |
| Iowa ICDPA | Jan 1, 2025 | 100,000 consumers, or 25,000 plus over 50% of revenue from selling | No |
| Delaware DPDPA | Jan 1, 2025 (lower threshold from Jan 1, 2027) | 35,000 consumers, or 10,000 plus over 20% of revenue from selling; from 2027, 10,000 or 5,000 plus over 20% | Yes |
| Nebraska NDPA | Jan 1, 2025 | No numeric floor: any business that isn't a small business by SBA standards | Yes |
| New Hampshire NHDPA | Jan 1, 2025 | 35,000 consumers, or 10,000 plus over 25% of revenue from selling | Yes |
| New Jersey NJDPA | Jan 15, 2025 | 100,000 consumers, or 25,000 plus any revenue from selling | Yes |
| Tennessee TIPA | Jul 1, 2025 | Revenue over $25M AND (175,000 consumers, or 25,000 plus over 50% of revenue from selling) | No |
| Minnesota MNCDPA | Jul 31, 2025 | 100,000 consumers, or 25,000 plus over 25% of revenue from selling | Yes |
| Maryland MODPA | Oct 1, 2025 | 35,000 consumers, or 10,000 plus over 20% of revenue from selling | Yes |
| Indiana INCDPA | Jan 1, 2026 | 100,000 consumers, or 25,000 plus over 50% of revenue from selling | No |
| Kentucky KCDPA | Jan 1, 2026 | 100,000 consumers, or 25,000 plus over 50% of revenue from selling | No |
| Rhode Island RIDTPPA | Jan 1, 2026 | 35,000 consumers, or 10,000 plus 20% or more of revenue from selling; its privacy notice duty reaches all commercial websites | No |
| Oklahoma OKCDPA | Jan 1, 2027 | 100,000 consumers, or 25,000 plus over 50% of revenue from selling | No |
| Louisiana LDPA | Jan 1, 2027 | Revenue over $25M, or 75,000 consumers, households or devices, or 50% of revenue from selling | No |
| Alabama APDPA | May 1, 2027 | More than 25,000 consumers, or more than 25% of revenue from selling | No |
| Vermont VDPOSA | Jan 1, 2028 | 35,000 consumers, or sensitive data of 3,000, or data of 3,000 offered for sale | Yes, from 2028 |

When one of these Applies, the site needs: a privacy notice with that law's sections; a way to opt out of sale, sharing and targeted ads (a "Do Not Sell or Share My Personal Information" or "Your Privacy Choices" link) where ad pixels run; GPC honored where the table says Yes; consent before processing sensitive data (health, precise location, race, religion, sexual orientation, biometrics, kids' data) in most of these states; a way to request access and deletion, and an appeal process.

For laws signed but not yet in effect, say "Starts on [date]" and put them under **Fix this week**, not "Don't launch yet".

## 3. Wiretap and pixel lawsuits

Trigger: session replay (Hotjar, FullStory, Clarity), chat widgets that record conversations, or ad pixels that send page activity to Meta, TikTok or others, especially before consent.

Plaintiffs' firms sue under old state wiretap and "pen register" laws, claiming the site let a third party listen in without consent. The busiest are California's Invasion of Privacy Act (Penal Code 631 and 638.51), Pennsylvania's Wiretap Act (WESCA), Washington's privacy act, Massachusetts and Florida. Results vary by court, and some 2024 to 2026 rulings narrowed these claims, but demand letters to small businesses keep coming because settling is cheaper than fighting.

Label **Might apply** (this is lawsuit risk, not a clear rule). The fix is the same either way: a clear notice before session replay, chat recording or ad pixels run, consent where possible, and a privacy policy that names the tools.

Sources: [Kaufman Dolowich, July 2026](https://www.kaufmandolowich.com/news-resources/state-wiretapping-laws-create-website-privacy-risks-for-businesses-nationwide-7-1-2026/).

## 4. Text and call laws (state "mini-TCPA" laws)

Trigger: a phone field used for marketing texts or calls, or a "we'll text you" promise.

| State | Law | Key points |
| --- | --- | --- |
| Florida | Florida Telephone Solicitation Act (2021, amended 2023) | Prior express written consent for autodialed marketing calls and texts; private suits at $500 per violation; 15-day chance to fix after a STOP request before suing |
| Oklahoma | Oklahoma Telephone Solicitation Act (2022) | Modeled on Florida's; private suits |
| Maryland | Stop the Spam Calls Act (2024) | Consent for automated marketing calls and texts; limits on time of day and number of attempts |
| Connecticut | Telemarketing law (2023 update) | Covers texts; time-of-day limits; consent rules |
| Washington | Commercial Electronic Mail Act and telemarketing rules | Marketing texts without consent are banned; private suits |
| Virginia | Telephone Privacy Protection Act (text opt-out update, 2025) | STOP must be honored for texts; private suits |

The fix for every one: a consent line next to the phone field (who will text, about what, how often, "Msg & data rates may apply", "Reply STOP to opt out", consent not required to buy), an unticked checkbox, stored consent records, and calls or texts only during allowed hours. Source: [state mini-TCPA tracker, July 2026](https://enzodialer.com/resources/compliance/state-mini-tcpa-laws).

## 5. Auto-renewal and subscription laws

Trigger: recurring prices, free trials that convert, "cancel anytime".

The federal FTC "click to cancel" rule was struck down by the Eighth Circuit in July 2025, so state laws carry this now. About 30 states have automatic renewal laws. The strictest:

- **California** Automatic Renewal Law (Bus. & Prof. Code 17600 to 17606, amended by AB 2863, in force Jul 1, 2025): clear terms next to the buy button, affirmative consent to the renewal, a confirmation with terms and how to cancel, online cancellation through the same medium as signup (a "click to cancel" button), reminders before a free trial over 31 days converts, an annual reminder, consent records kept.
- **New York** General Business Law 527-a: clear disclosure, consent, and an easy cancellation route.
- **Minnesota** (Minn. Stat. 325G.56 to .62, from Jan 1, 2025): online cancellation, reminders, no forced retention offers that block cancelling.
- Others with renewal rules include Colorado, Virginia, Illinois, Oregon, Vermont, Delaware and the District of Columbia.

If the business sells subscriptions to consumers anywhere in the US, treat California's rules as the bar: it's the strictest and it reaches anyone selling to Californians. Label **Applies** when subscriptions are sold to consumers online.

## 6. EU and UK visitors

Trigger: euro prices, EU or UK shipping, VAT, or the user says they sell there.

- GDPR and ePrivacy (EU), UK GDPR and PECR (UK): opt-in consent before any non-essential cookie or tracker, a GDPR privacy notice, rights handling, records of consent, no pre-ticked boxes.
- Fonts from Google's servers: Landgericht München I, Jan 20, 2022 (3 O 17493/20) held that loading Google Fonts from Google sends the visitor's IP address to Google without a legal basis, and awarded damages. Serving the fonts from the site itself avoids it.
- EU VAT on digital services to consumers from the first sale (One Stop Shop), or use a merchant of record (Paddle, Lemon Squeezy) that handles it.

Label **Applies** when the site clearly targets EU or UK buyers (EU prices or shipping); **Might apply** when only some visitors are in Europe.

## 7. AI chatbots

Trigger: an AI chat widget.

- Courts can hold a business to what its bot says (Moffatt v. Air Canada, BC Civil Resolution Tribunal, 2024).
- California's bot disclosure law (Bus. & Prof. Code 17940 to 17943) bans using an undisclosed bot to mislead people in order to sell something; Utah's AI law (2024, narrowed 2025) requires disclosure when a person asks or in regulated jobs.

Label **Might apply**. The fix: say it's an AI, give a way to reach a person, and keep it from inventing prices, refunds or promises.

## Sources

- [IAPP US State Privacy Legislation Tracker](https://iapp.org/resources/article/us-state-privacy-legislation-tracker)
- [RegWatch US State Privacy Laws Tracker (as of Oct 1, 2026)](https://www.regwatch.io/blog/us-state-privacy-laws-tracker)
- [Gunster: 2026 data privacy developments and universal opt-out](https://www.gunster.com/newsroom/publications/2026-data-privacy-laws-state-changes-universal-opt-out-compliance)
- [Foley state privacy law comparison chart (Jan 2026)](https://www.foley.com/wp-content/uploads/2026/01/U.S.-State-Comprehensive-Consumer-Privacy-Law-Comparison-Chart_V16.pdf)
- [Kaufman Dolowich: state wiretapping laws and website privacy risks (Jul 2026)](https://www.kaufmandolowich.com/news-resources/state-wiretapping-laws-create-website-privacy-risks-for-businesses-nationwide-7-1-2026/)
- [State mini-TCPA tracker (Jul 2026)](https://enzodialer.com/resources/compliance/state-mini-tcpa-laws)
- [Global Privacy Control](https://globalprivacycontrol.org/)
