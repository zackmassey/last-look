# Code checks (only when the code folder is open)

A scan sees what a visitor sees. The code shows what's behind it. Run these quietly with grep and file reads; never print secret values, only the file and line.

## Secrets
- Committed env files: `git ls-files | grep -E '(^|/)\.env'` (anything but `.env.example`). Also check git history for a removed `.env`: `git log --all --oneline -- .env .env.local | head`.
- Secret patterns in client code (the folders that ship to the browser: `src/`, `app/`, `pages/`, `components/`, `public/`): `sk-`, `sk-ant-`, `sk_live_`, `service_role`, `AKIA`, `-----BEGIN`, `ghp_`, `re_`, `SG.`.
- Public env prefixes holding secrets: `NEXT_PUBLIC_`, `VITE_`, `PUBLIC_`, `EXPO_PUBLIC_`, `REACT_APP_` on anything named KEY, SECRET or TOKEN that isn't meant to be public (Stripe publishable keys, Supabase anon keys and analytics IDs are fine).
- `.gitignore` covers `.env*`.
- A key that was ever committed is burned, even if the file was deleted later: git history keeps it, and bots scan public repos within minutes. If the history check finds one, the fix is to rotate that key in the provider's dashboard (new key, old one revoked), not just to remove the file. Name the file and the provider; never print the value.

## Database rules
- Supabase: every table in `supabase/migrations/*.sql` has `enable row level security` and at least one policy. Tables without RLS are readable and writable by anyone with the anon key, which is in the page.
- Firebase: `firestore.rules` or `database.rules.json` must not be `allow read, write: if true` or open until a date that has passed.
- Storage buckets: public only when they hold public files. In Supabase look for `public: true` in migrations or `createBucket(..., { public: true })`; in Firebase, storage rules with `allow read: if true`; in S3, a bucket policy with `"Principal": "*"`. A public bucket that holds user uploads, invoices, IDs or exports is **Don't launch yet**: anyone with a file's link (and often anyone at all) can read it.
- Deletion promises: if the privacy policy or the page promises to delete uploads, chats or accounts (after a time, or on request), find the code that does it: a scheduled job, a storage lifecycle rule, a delete route. Name the promise and say if nothing backs it.
- AI providers: list every AI SDK or API call that receives user text, files or form data (`openai`, `@anthropic-ai/sdk`, `@google/genai`, Vercel AI SDK, fetches to model APIs), so the privacy policy item can check they're named.

## Server routes
- Rate limiting on routes that send email, call AI, create accounts or take form posts.
- Input validation on form handlers (zod, valibot, yup, or manual checks), and a size limit.
- Stripe webhooks verify the signature (`stripe.webhooks.constructEvent` or the provider's equivalent).
- Auth checks on every route that reads or changes user data (not only hidden in the UI).
- Ownership on every route that takes an id: after checking the user is signed in, the query must also be limited to that user's rows (`where user_id = session.user.id`, an RLS policy using `auth.uid()`, or an explicit owner check). A route that loads `params.id` straight from the database with no owner filter lets any signed-in user read anyone's record by changing the number. Name the file and line.
- Errors: catch blocks and API responses must not send `error.stack`, `error.message` from the database, or the raw error object back to the browser. Show a plain message and log the detail on the server.
- Logs: `console.log` / logger calls on whole request bodies, form submissions, headers or user objects (`req.body`, `await request.json()`, `formData`, `headers`, `user`) put emails, phone numbers, passwords and tokens into the hosting logs. Flag those lines; logging an id or a status is fine.
- File uploads (on when the site has a file input or an upload route): a size limit, an allowed-types list checked on the server (not only the `accept` attribute), files stored in a storage bucket rather than the app's own folder, and a private bucket unless the files are meant to be public.
- AI features with tools: list what the model can do (send email, issue refunds, query the database, call other APIs). Anything that changes data or spends money should need a server-side check or a person, not just the model's say-so. Text the model reads from outside (uploaded files, web pages, emails, other users' messages) can carry hidden instructions; it should be passed as data, and the model's output should never be run as code or SQL.
- AI routes: max tokens set, user input length capped, a per-user or per-IP limit.

## Break-in checks (with logins, a checkout or an AI chatbot)
- Admin: every admin page and `/api/admin*` route checks the role on the server (`if (user.role !== 'admin') return 403`, middleware, or an RLS policy). A check only in the component that renders the menu doesn't count.
- Price: find the checkout route. It must create the session from a price id (`price: 'price_...'`) or look the amount up on the server. `unit_amount: body.price`, `amount: req.body.total` or a price read from the query string means anyone can set their own price.
- Quantity: the server checks it's an integer from 1 to a sensible maximum. A missing check lets someone order -5 and get a credit, or 0 and get it free.
- Success page: access, downloads, credits or "paid" status are granted in the webhook handler (signature verified), not on `/success`, `/thank-you` or by a `?paid=true` or `session_id` the page trusts without asking the payment provider.
- Injection: queries use parameters or the ORM (no `` `select ... ${id}` `` or `'...' + input`); user text never goes into `dangerouslySetInnerHTML`, `innerHTML`, `v-html` or `{@html}` without a sanitizer; file paths are never built from user input.
- CSRF: routes that change data and rely on a cookie session use the framework's CSRF protection, or SameSite=Lax/Strict cookies plus POST-only with JSON bodies.
- Login: rate limit or lockout on login and password reset; the error message doesn't say whether the email exists.

## Ops
- Error tracking set up (Sentry, LogRocket, Highlight, PostHog, Bugsnag).
- Robots: no `noindex` or `Disallow: /` left from staging in `robots.txt`, `next.config`, `astro.config` or meta tags for production.
- Preview deployments protected or noindexed.
- Dependencies: `npm audit --omit=dev` (or the package manager's equivalent) for critical issues only. Mention high or critical ones; skip the rest.
- Are the packages real? AI tools sometimes add a dependency that doesn't exist, or a lookalike someone registered to catch exactly that. Run `node <skill-dir>/scripts/check-packages.mjs <code-folder>` (read-only, asks the public npm registry). `missing` = not on npm at all: remove it or find the real package it meant, before anyone registers that name. `lookAt` = first published in the last 90 days and under 500 downloads a week: check who publishes it and whether it's the package the code meant. Either is **Don't launch yet** until checked. For Python, check each name in `requirements.txt` or `pyproject.toml` on pypi.org the same way.

## Forms and follow-up
- Find every form's handler and where submissions end up (email service, CRM, database, webhook). A handler that only `console.log`s or returns success without sending anything is a lost lead.
- An auto-reply email to the person who submitted.
- UTM and referrer captured into the lead record.

## Privacy and consent in code
- Where tracking scripts are added (layout files, `_document`, `app/layout`, `index.html`, GTM). Are they wrapped in a consent check?
- Whether `navigator.globalPrivacyControl` is read anywhere.
- Whether a consent tool is installed and loads before the trackers.
