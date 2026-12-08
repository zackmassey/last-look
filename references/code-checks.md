# Code checks (only when the code folder is open)

A scan sees what a visitor sees. The code shows what's behind it. Run these quietly with grep and file reads; never print secret values, only the file and line.

## Secrets
- Committed env files: `git ls-files | grep -E '(^|/)\.env'` (anything but `.env.example`). Also check git history for a removed `.env`: `git log --all --oneline -- .env .env.local | head`.
- Secret patterns in client code (the folders that ship to the browser: `src/`, `app/`, `pages/`, `components/`, `public/`): `sk-`, `sk-ant-`, `sk_live_`, `service_role`, `AKIA`, `-----BEGIN`, `ghp_`, `re_`, `SG.`.
- Public env prefixes holding secrets: `NEXT_PUBLIC_`, `VITE_`, `PUBLIC_`, `EXPO_PUBLIC_`, `REACT_APP_` on anything named KEY, SECRET or TOKEN that isn't meant to be public (Stripe publishable keys, Supabase anon keys and analytics IDs are fine).
- `.gitignore` covers `.env*`.

## Database rules
- Supabase: every table in `supabase/migrations/*.sql` has `enable row level security` and at least one policy. Tables without RLS are readable and writable by anyone with the anon key, which is in the page.
- Firebase: `firestore.rules` or `database.rules.json` must not be `allow read, write: if true` or open until a date that has passed.
- Storage buckets: public only when they hold public files.

## Server routes
- Rate limiting on routes that send email, call AI, create accounts or take form posts.
- Input validation on form handlers (zod, valibot, yup, or manual checks), and a size limit.
- Stripe webhooks verify the signature (`stripe.webhooks.constructEvent` or the provider's equivalent).
- Auth checks on every route that reads or changes user data (not only hidden in the UI).
- AI routes: max tokens set, user input length capped, a per-user or per-IP limit.

## Ops
- Error tracking set up (Sentry, LogRocket, Highlight, PostHog, Bugsnag).
- Robots: no `noindex` or `Disallow: /` left from staging in `robots.txt`, `next.config`, `astro.config` or meta tags for production.
- Preview deployments protected or noindexed.
- Dependencies: `npm audit --omit=dev` (or the package manager's equivalent) for critical issues only. Mention high or critical ones; skip the rest.

## Forms and follow-up
- Find every form's handler and where submissions end up (email service, CRM, database, webhook). A handler that only `console.log`s or returns success without sending anything is a lost lead.
- An auto-reply email to the person who submitted.
- UTM and referrer captured into the lead record.

## Privacy and consent in code
- Where tracking scripts are added (layout files, `_document`, `app/layout`, `index.html`, GTM). Are they wrapped in a consent check?
- Whether `navigator.globalPrivacyControl` is read anywhere.
- Whether a consent tool is installed and loads before the trackers.
