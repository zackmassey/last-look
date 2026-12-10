# Legal areas

Read laws.md alongside this file. Every legal finding names the feature that triggers it and the law, labels it **Applies** or **Might apply**, and links the source. Laws that don't apply stay out of the report. This is a checklist to take to a lawyer, not legal advice, and the report says so.

## Privacy policy and terms (privacy policy on when the site collects anything: a form, tracker, login, checkout or newsletter; terms on with accounts, payments, uploads or an AI chatbot)

Quick pass:
1. A privacy policy is linked from every page, usually the footer (`features.legalLinks.privacy`). California's CalOPPA requires one for any commercial site that collects personal info from Californians, at any size, and Delaware and Nevada have similar rules.
2. It names what the site actually collects. Compare against the scan: every tracker in `features.trackers`, the chat tool, the payment provider, the newsletter tool, the form fields. A policy that says "we don't use cookies" on a site with a Meta Pixel is worse than no policy.
3. It says how people can ask for their data or have it deleted, and how the site responds to "Do Not Track" or Global Privacy Control (CalOPPA asks for the DNT disclosure).
4. A short notice at the point of collection: a line under the form like "We'll use this to reply to you. See our privacy policy."
5. It has an effective date.
6. It says where people's data goes, by name: every outside service that receives what they type or upload, including AI. A form, chat or upload that sends people's words to an AI model (an AI chat widget, AI SDKs in the code, a lead-research step) needs a line saying so and naming the provider. "Your details stay with me" next to a form that sends leads to five services is a contradiction.
7. Promises match the code. When the policy or the page promises something ("uploads are deleted after 30 days", "we never store your files", "we don't keep chat logs"), the code pass looks for what makes it true: a delete job, a storage lifecycle rule, a TTL. A promise with nothing behind it is a false statement.
8. Forms ask only for what they need (`features.formAsks`, listed as "form type: field"). A newsletter that asks for a date of birth, a gender, a street address or a phone number, or any form that asks for a Social Security number without a clear reason, collects data the business then has to protect, disclose and delete on request. Less data means fewer laws apply and less to lose in a breach. A date of birth or an age question also turns COPPA on if a child answers it. Say which field to drop.

9. A way to ask for your data or delete it actually exists (`features.deletePath`, `features.privacyEmail`): a "Delete my account" button in the account, a privacy request form, or a privacy email that works. A policy that promises deletion with no way to ask is a promise nobody can use. State privacy laws give 45 days to answer a request. With accounts, check the delete button really deletes (or ask).

Terms of service (`areasOn.terms`):
10. Terms are linked (`features.legalLinks.terms`) and written for this business: its name, what it sells, its state for the governing law. Copied templates often name another company.
11. People actually agree to them (`features.formsWithoutTermsAgree` lists sign-up and checkout forms with no agreement line). Courts enforce terms when the button says something like "By creating an account you agree to the Terms" with a link right next to it, or a checkbox. A footer link alone usually isn't enough (Berman v. Freedom Financial Network, 9th Cir. 2022).
12. They cover what this product does: who owns what users post or upload, what users may not do, refunds and cancelling (matching the refund policy), limits on liability, and, with AI features, that answers can be wrong and aren't professional advice.
13. With file uploads or user posts (`areasOn.uploads`): a way to report stolen work, and a DMCA agent registered with the US Copyright Office ($6, renewed every 3 years at dmca.copyright.gov). Without it, the owner loses the safe harbor that protects them when a user uploads someone else's work. Ask if it's done.

Deep pass: if a state privacy law applies (see below), the policy needs that law's sections: categories collected, purposes, who it's shared with, whether data is "sold" or "shared" for ads, rights and how to use them, an appeal process, and a contact. Many AI-generated policies are copied templates naming the wrong business or state: check the business name and contact in it.

Sorting: no privacy policy while collecting data is **Don't launch yet**. A policy that contradicts what the site does is **Don't launch yet**, and so is data sent to an AI provider or other outside service that the policy doesn't name, or a deletion promise with nothing in the code behind it. A Social Security number asked for with no clear need is **Don't launch yet**; other fields a form doesn't need are **Fix this week**. No way to ask for deletion when the policy promises it is **Fix this week**. Accounts or payments with no terms at all, or a sign-up or checkout with no agreement line, is **Fix this week**; no DMCA agent with user uploads is **Fix this week**. Missing state-law sections when that law Applies is **Don't launch yet**; when it Might apply, **Fix this week**.

## Cookie management (on with any tracker, ad pixel, session replay or chat widget)

This area is tested live, not guessed. The scan loads the site fresh, records what fires before anyone clicks, finds the cookie banner, clicks Reject, reloads, and records what still fires. It also loads the site again with the Global Privacy Control signal on.

Quick pass:
1. **Trackers before consent** (`trackersBeforeConsent`; consent-denied Google pings are listed apart in `consentModeDeniedBeforeConsent` and are not a finding). For US-only sites, analytics before consent is common and allowed in most states, but ad pixels and session replay before any notice carry wiretap-lawsuit risk (see laws.md, "Wiretap and pixel lawsuits"). For sites with EU or UK visitors, nothing but strictly necessary cookies may load before consent.
2. **A banner exists when it should** (`consentBanner.found` and its `text`, `features.consentTool`). Needed when ad pixels, session replay or chat recording run, or when EU visitors are expected. A banner alone protects nothing: the lawsuits are about what fires the second the page opens, before anyone clicks. Judge by item 1 and item 4, not by whether a banner shows.
3. **Reject is as easy as Accept** (`consentBanner.reject` vs `.accept`): Reject on the first layer, similar size and weight. "Accept" plus a buried "Manage settings" is a dark pattern under California's rules and the GDPR.
4. **Reject actually works** (`trackersAfterReject`, `trackingCookiesAfterReject`). Any ad pixel or session replay still firing after Reject, or a tracking cookie (`_ga`, `_fbp`, `_gcl_`...) set after Reject, is the worst result here: the site says one thing and does another. Google tags that keep sending pings marked as consent-denied (`consentModeDeniedAfterReject`, Google Consent Mode) are not a failure: say they run in cookieless mode and move on. Google Tag Manager loading by itself is not a tracker firing; judge by what it sends.
5. **Global Privacy Control is honored** (`gpc.adPixelsWithGpcOn`). In the 12 states that require it (laws.md), ad pixels should not fire for a visitor sending GPC, without them clicking anything.
6. **A cookie list or policy** says what each cookie or tag is for, and the banner links to it.
7. **Consent is recorded**: the consent tool logs choices (most CMPs do). A home-made banner usually doesn't. Records matter if a regulator or a lawsuit asks.

Fixes to suggest: a consent tool that blocks scripts until consent (Cookiebot, CookieYes, Osano, Termly, iubenda, Usercentrics, or Google Consent Mode v2 wired through GTM), Reject on the first layer, GPC honored, ad pixels loaded only after consent. If the site only needs basic stats, the simplest fix is a cookieless analytics tool and no banner.

Sorting: ad pixels or session replay still firing after Reject, or ignoring GPC in a state where it's required, is **Don't launch yet**. Session replay or ad pixels before any notice is **Don't launch yet** if the business or its visitors are in California, Pennsylvania, Washington, Massachusetts or Florida; otherwise **Fix this week**. Uneven buttons, no cookie list or no consent records is **Fix this week**.

## State privacy laws (on with trackers, ad pixels, accounts, newsletters, health or kids signals)

Follow laws.md, "Comprehensive state privacy laws". In short:
- Start from the home state. If it has a comprehensive privacy law, check its threshold. Most need 100,000 residents a year (some 25,000 to 35,000) or a share of revenue from selling data. Texas and Nebraska have no visitor threshold; they cover any business that isn't a small business by the SBA's size standards.
- Ad pixels usually count as "selling" or "sharing" data under these laws. That's what turns on the opt-out link ("Do Not Sell or Share My Personal Information" or "Your Privacy Choices") and GPC.
- Out-of-state laws (California's CCPA is the big one) apply based on the visitors, not where the business sits. Mark them **Might apply** with the threshold, and ask the visitor-count question once in step 5 if it would change the verdict.
- Health or kids signals switch on the special rules in laws.md, some with no threshold at all.

Sorting: an applying law with no opt-out link while ad pixels run is **Don't launch yet**. A law that might apply is **Fix this week** with the question that settles it.

## EU visitors (on with euro prices, EU shipping, VAT mentions, or the user says they sell to Europe or the UK)

Quick pass: consent before any non-essential cookie (opt-in, not opt-out), a privacy policy with GDPR sections (lawful basis, rights, contact, transfers outside the EU), no pre-ticked boxes, VAT collected on digital sales to EU consumers (Stripe Tax, Paddle or Lemon Squeezy as merchant of record handle this).

Fonts: fonts loaded from Google's or Adobe's servers (`features.thirdPartyFonts`) send every visitor's IP address to that company before any consent. A Munich court fined a site owner for exactly this in January 2022 (LG München I, 3 O 17493/20), and a wave of demand letters followed in Germany. The fix is free: download the font files and serve them from the site itself (Google Fonts are open-licensed, so this is allowed; Fontsource or google-webfonts-helper do it in a few minutes). Check the request list, not just the HTML: fonts are often pulled in from a CSS file or a theme.

Sorting: trackers before consent with EU visitors is **Don't launch yet**. Missing GDPR sections, VAT setup or fonts from Google's servers is **Fix this week**.

## Text and call consent (on with a phone field or a "we'll text you" promise)

Quick pass:
1. If the site will text or auto-dial people who leave a number, a consent line sits next to the phone field: who will text, what about, roughly how often, "Msg & data rates may apply", "Reply STOP to opt out", and that consent isn't required to buy (`features.smsConsentText`).
2. The consent checkbox is unticked by default and separate from the terms checkbox.
3. SMS terms are linked (`features.legalLinks.sms`), and the privacy policy says mobile numbers aren't shared for marketing (carriers require this for A2P 10DLC registration).
4. Consent is stored with a time stamp and the wording shown.

Why: the federal TCPA allows $500 to $1,500 per text without proper consent, and Florida, Oklahoma, Maryland and others have their own versions that people sue under. See laws.md.

Sorting: a phone field that feeds marketing texts with no consent line is **Don't launch yet**. A phone field used only for a callback about the inquiry is **Fix this week** (add a short notice anyway).

## Subscriptions (on with recurring prices, trials or "cancel anytime")

Quick pass:
1. Right next to the buy button: the price, how often it renews, that it renews until cancelled, and how to cancel. Not hidden in terms.
2. A checkbox or clear action where the buyer agrees to the renewal terms.
3. A confirmation email that repeats the terms and how to cancel.
4. Cancel online the same way they signed up (a "Cancel" button in the account or the provider's customer portal), with no forced phone call. California and several other states require this.
5. Free trial: say when it converts and the price, and send a reminder before it does if the trial is longer than a month (California).

Sorting: no clear renewal terms at checkout or no online cancellation is **Don't launch yet**. Missing reminder or confirmation email is **Fix this week**.

## Reviews and claims (on with testimonials, review widgets, results claims or affiliate links)

Quick pass:
1. Testimonials are from real customers, not made up or AI-written. (Ask.) The FTC's 2024 rule bans fake reviews and testimonials with civil penalties per violation.
2. Testimonials from friends, employees or paid people say so.
3. Results claims ("3x more leads", "guaranteed") have proof the owner could show, and typical results are stated if the example isn't typical.
4. Affiliate links have a clear disclosure near the link, not only in the footer ("I earn a commission if you buy through this link").
5. No review gating (only asking happy customers to post).

Sorting: made-up testimonials or unprovable guarantees are **Don't launch yet**. Missing disclosures are **Fix this week**.

## Image, font and music rights (on with images, video or audio that the owner may not have made)

Quick pass (most of this is a question for the owner):
1. Stock photos came from a source they have a license for. Google Images is not a license.
2. AI-made images: fine to use in the US in most cases, but they shouldn't copy a brand, a real person's face, or a recognizable artwork.
3. Paid fonts loaded from the site have a web license (check the `@font-face` files in the code against known paid families). Google Fonts and Adobe Fonts through a subscription are fine.
4. Music in videos is licensed for business use (personal Spotify or Epidemic Personal plans don't cover ads).
5. No other brands' logos used as if they're clients without permission.

Why: copyright demand letters for a single stock photo often ask for $1,000 to $10,000.

Sorting: images the owner can't trace to a license are **Fix this week** (**Don't launch yet** for ads). Fonts and music are **Fix this week**.

## Email marketing (on with a newsletter signup or marketing emails)

Quick pass:
1. Every marketing email has an unsubscribe link that works and a physical mailing address (CAN-SPAM; a P.O. box or registered virtual mailbox is fine).
2. The signup says what they'll get and how often.
3. A record of how and when each person signed up (most email tools keep this; a home-made form writing to a sheet usually doesn't).
4. No pre-ticked "subscribe me" box on checkout or contact forms. Double opt-in for EU signups.
5. The from-domain has SPF, DKIM and DMARC (see Email deliverability).

Sorting: no unsubscribe or address in the template is **Don't launch yet**. The rest is **Fix this week**.
