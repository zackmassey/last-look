#!/usr/bin/env node
// Last Look scanner. Reads one live URL and prints a JSON report of what the
// site HAS (features) and the raw evidence for every check. It changes nothing,
// submits nothing and clicks only a cookie banner's Reject button.
//
// Usage: node scan.mjs <url> --owner|--public [--out scan.json] [--max-links 60] [--old <old-url>]
//
// --owner: the person running it owns or runs this site (or has the owner's permission).
//   Turns on the private-path, broken-request, cookie-banner and database checks.
// --public (the default): reads the site like a normal visitor and nothing more.
//
// Needs Node 18+. Uses Playwright when it is installed (full mode: trackers,
// consent test, mobile layout, speed). Without it, runs in "fetch" mode: HTML,
// headers, files and DNS only, and says which checks it skipped.

import dns from 'node:dns/promises';
import fs from 'node:fs';

const args = process.argv.slice(2);
if (!args[0] || args[0].startsWith('--')) {
  console.error('Usage: node scan.mjs <url> --owner|--public [--out scan.json] [--max-links 60]');
  process.exit(2);
}
const opt = (name, dflt) => {
  const i = args.indexOf(`--${name}`);
  return i > -1 ? args[i + 1] : dflt;
};
let target = args[0];
if (!/^https?:\/\//.test(target)) target = 'https://' + target;
const OUT = opt('out', null);
// The deeper checks (private paths, a broken request, database rules, clicking Reject) only run with
// --owner, which the skill passes once the person says the site is theirs or they run it.
// Without it the scan is a normal visitor's read: the same as --public.
const OWNER = args.includes('--owner') && !args.includes('--public');
const PUBLIC = !OWNER;
const MAX_LINKS = Number(opt('max-links', 60));
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 LastLook/1.0';

// Some sites hide their trackers from automated browsers. Look like a normal visitor so the scan sees what people get.
const HIDE_AUTOMATION = () => { try { Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }); } catch { /* already defined */ } };

const url = new URL(target);
const origin = url.origin;
const host = url.hostname;
const apex = host.replace(/^www\./, '');

// ---------------------------------------------------------------- catalogs
const TRACKERS = [
  ['Meta Pixel', /connect\.facebook\.net|facebook\.com\/tr/],
  ['Google Analytics', /google-analytics\.com|googletagmanager\.com\/gtag|\/g\/collect/],
  ['Google Tag Manager', /googletagmanager\.com\/gtm\.js/],
  ['Google Ads', /googleadservices\.com|doubleclick\.net|googlesyndication\.com|google\.com\/pagead/],
  ['TikTok Pixel', /analytics\.tiktok\.com/],
  ['LinkedIn Insight', /snap\.licdn\.com|px\.ads\.linkedin\.com/],
  ['X (Twitter) Pixel', /static\.ads-twitter\.com|analytics\.twitter\.com|ads-api\.x\.com/],
  ['Pinterest Tag', /ct\.pinterest\.com|s\.pinimg\.com\/ct/],
  ['Snap Pixel', /sc-static\.net|tr\.snapchat\.com/],
  ['Reddit Pixel', /redditstatic\.com\/ads|alb\.reddit\.com/],
  ['Microsoft Clarity', /clarity\.ms/],
  ['Hotjar', /hotjar\.com|hotjar\.io/],
  ['FullStory', /fullstory\.com/],
  ['Microsoft Ads (UET)', /bat\.bing\.com/],
  ['Segment', /cdn\.segment\.com|api\.segment\.io/],
  ['Mixpanel', /mixpanel\.com/],
  ['Amplitude', /amplitude\.com/],
  ['Heap', /heapanalytics\.com/],
  ['PostHog', /posthog\.com|i\.posthog/],
  ['Klaviyo', /klaviyo\.com/],
  ['HubSpot', /hs-scripts\.com|hs-analytics\.net|hubspot\.com/],
];
// Session replay tools record what people type and click: highest wiretap risk.
const SESSION_REPLAY = new Set(['Hotjar', 'FullStory', 'Microsoft Clarity', 'PostHog', 'Heap']);
const AD_PIXELS = new Set(['Meta Pixel', 'Google Ads', 'TikTok Pixel', 'LinkedIn Insight', 'X (Twitter) Pixel', 'Pinterest Tag', 'Snap Pixel', 'Reddit Pixel', 'Microsoft Ads (UET)']);
const COOKIELESS = new Set(['Plausible', 'Fathom', 'Simple Analytics', 'Vercel Analytics', 'Cloudflare Web Analytics']);
const SOFT_ANALYTICS = [
  ['Plausible', /plausible\.io/],
  ['Fathom', /usefathom\.com|cdn\.usefathom/],
  ['Simple Analytics', /simpleanalytics/],
  ['Vercel Analytics', /\/_vercel\/insights|va\.vercel-scripts\.com/],
  ['Cloudflare Web Analytics', /static\.cloudflareinsights\.com/],
];
const CHAT = [
  ['Intercom', /intercom(cdn)?\.(io|com)|widget\.intercom/],
  ['Drift', /drift\.com|driftt\.com/],
  ['Crisp', /crisp\.chat/],
  ['Tawk.to', /tawk\.to/],
  ['HubSpot chat', /js\.usemessages\.com|hubspot\.com\/conversations/],
  ['Zendesk', /zdassets\.com|zendesk\.com/],
  ['Tidio', /tidio\.co/],
  ['LiveChat', /livechatinc\.com/],
  ['Chatbase (AI)', /chatbase\.co/],
  ['Voiceflow (AI)', /voiceflow\.com/],
  ['Botpress (AI)', /botpress\.cloud/],
  ['Olark', /olark\.com/],
  ['Gorgias', /gorgias\.chat|gorgias\.io/],
];
const PAYMENTS = [
  ['Stripe', /js\.stripe\.com|checkout\.stripe\.com|buy\.stripe\.com/],
  ['Shopify', /cdn\.shopify\.com|myshopify\.com|\/cart\.js/],
  ['Lemon Squeezy', /lemonsqueezy\.com/],
  ['Paddle', /paddle\.(com|js)|cdn\.paddle/],
  ['Gumroad', /gumroad\.com/],
  ['PayPal', /paypal\.com\/sdk|paypalobjects\.com/],
  ['Square', /squarecdn\.com|square\.site|squareup\.com/],
  ['WooCommerce', /woocommerce/],
  ['Polar', /polar\.sh/],
  ['Whop', /whop\.com/],
];
const BOOKING = [
  ['Calendly', /calendly\.com/], ['Cal.com', /cal\.com\//], ['Acuity', /acuityscheduling\.com/],
  ['SavvyCal', /savvycal\.com/], ['HubSpot meetings', /meetings\.hubspot\.com/], ['Square Appointments', /squareup\.com\/appointments/],
];
const CONSENT_TOOLS = [
  ['Cookiebot', /cookiebot\.com/], ['OneTrust', /onetrust\.com|cookielaw\.org/], ['Osano', /osano\.com/],
  ['Termly', /termly\.io/], ['iubenda', /iubenda\.com/], ['CookieYes', /cookieyes\.com/],
  ['Usercentrics', /usercentrics\.eu/], ['Didomi', /didomi\.io/], ['Complianz', /complianz/],
  ['Enzuzo', /enzuzo\.com/], ['Klaro', /klaro/], ['Silktide', /silktide/],
];
const NEWSLETTER = [
  ['Mailchimp', /list-manage\.com|mailchimp\.com|chimpstatic/], ['Kit (ConvertKit)', /convertkit\.com|kit\.com\/forms|ck\.page/],
  ['beehiiv', /beehiiv\.com/], ['Substack', /substack\.com/], ['Klaviyo', /klaviyo\.com/], ['MailerLite', /mailerlite\.com/],
  ['Buttondown', /buttondown\.(email|com)/], ['Loops', /loops\.so/], ['Resend', /resend\.com/], ['Flodesk', /flodesk\.com/],
];
const REVIEWS = [
  ['Trustpilot', /trustpilot\.com/], ['Elfsight', /elfsight/], ['Google reviews widget', /featurable|reviews\.io|embedsocial|trustindex/],
  ['Yotpo', /yotpo\.com/], ['Judge.me', /judge\.me/], ['Senja', /senja\.io/], ['Testimonial.to', /testimonial\.to/],
];
const AUTH = [
  ['Supabase', /supabase\.co/], ['Firebase', /firebaseio\.com|firebaseapp\.com|identitytoolkit/], ['Clerk', /clerk\.(com|dev|accounts)/],
  ['Auth0', /auth0\.com/], ['Memberstack', /memberstack/], ['Outseta', /outseta\.com/], ['Kinde', /kinde\.com/],
];
const AI_DIRECT = /api\.openai\.com|api\.anthropic\.com|generativelanguage\.googleapis\.com|api\.groq\.com|api\.mistral\.ai|openrouter\.ai\/api/;
const BUILDERS = [
  ['Lovable', /lovable\.(app|dev)|gptengineer/], ['Bolt', /bolt\.new|stackblitz/], ['Webflow', /webflow\.(com|io)|website-files\.com/],
  ['Framer', /framer(usercontent)?\.com|framer\.website/], ['Wix', /wix(static)?\.com|parastorage/], ['Squarespace', /squarespace(-cdn)?\.com/],
  ['WordPress', /wp-content|wp-includes/], ['Shopify', /cdn\.shopify\.com/], ['Vercel', /_vercel|vercel\.app/], ['Netlify', /netlify/],
  ['Replit', /replit\.(app|dev)/], ['v0', /v0\.dev/], ['Next.js', /\/_next\//], ['Astro', /\/_astro\//],
];
// Secret patterns. Public keys (pk_, anon) are fine and listed apart.
const SECRETS = [
  ['OpenAI key', /\bsk-(proj-)?[A-Za-z0-9_-]{20,}/],
  ['Anthropic key', /\bsk-ant-[A-Za-z0-9_-]{20,}/],
  ['Stripe secret key', /\b(sk|rk)_live_[A-Za-z0-9]{16,}/],
  ['Stripe test secret key', /\bsk_test_[A-Za-z0-9]{16,}/],
  ['AWS access key', /\bAKIA[0-9A-Z]{16}\b/],
  ['GitHub token', /\bgh[pousr]_[A-Za-z0-9]{30,}/],
  ['Slack token', /\bxox[baprs]-[A-Za-z0-9-]{10,}/],
  ['SendGrid key', /\bSG\.[A-Za-z0-9_-]{16,}\.[A-Za-z0-9_-]{16,}/],
  ['Resend key', /\bre_[A-Za-z0-9]{8,}_[A-Za-z0-9]{16,}/],
  ['Twilio auth', /\bSK[0-9a-f]{32}\b/],
  ['Mailgun key', /\bkey-[0-9a-f]{32}\b/],
  ['Private key block', /-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----/],
  ['Groq key', /\bgsk_[A-Za-z0-9]{30,}/],
  ['Replicate token', /\br8_[A-Za-z0-9]{30,}/],
];
const SUPABASE_JWT = /eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g;

const matchAll = (list, s) => list.filter(([, re]) => re.test(s)).map(([n]) => n);
const uniq = (a) => [...new Set(a)];

// Raw errors: stack traces and framework error pages a visitor should never see.
const RAW_ERROR = [
  ['JavaScript stack trace', /\n\s+at [\w.$<>]+ \(?[^\s)]+:\d+:\d+\)?/],
  ['node_modules path', /node_modules\/[\w@.-]+\//],
  ['Python traceback', /Traceback \(most recent call last\)/],
  ['PHP error', /(Fatal error|Warning|Parse error): .{0,200} on line \d+/],
  ['Database error', /SQLSTATE\[|PG::|PrismaClient\w*Error|duplicate key value violates|relation "[^"]+" does not exist|ER_[A-Z_]{6,}/],
  ['Framework debug page', /Whoops! There was an error|Django Version:|Werkzeug Debugger|<title>Error: .{0,80}<\/title>|Application error: a server-side exception/],
  ['Server path', /\/(home|var|usr|Users|app)\/[\w.-]+\/[\w./-]+\.(js|ts|mjs|py|php|rb)\b/],
];
// Cookie names that usually carry a login session.
const SESSION_COOKIE = /sess|^sid$|auth|token|jwt|login|remember|^sb-.*-auth/i;

// ---------------------------------------------------------------- helpers
async function get(u, { method = 'GET', redirect = 'follow', timeout = 15000, headers = {} } = {}) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), timeout);
  try {
    const r = await fetch(u, { method, redirect, signal: ctl.signal, headers: { 'user-agent': UA, ...headers } });
    const body = method === 'HEAD' ? '' : await r.text().catch(() => '');
    return { ok: true, status: r.status, url: r.url, headers: Object.fromEntries(r.headers), body };
  } catch (e) {
    return { ok: false, status: 0, error: String(e.message || e) };
  } finally {
    clearTimeout(t);
  }
}
const txt = async (name) => { try { return (await dns.resolveTxt(name)).map((r) => r.join('')); } catch { return []; } };

function textOf(html) {
  return html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
}
const attr = (tag, a) => { const m = tag.match(new RegExp(`${a}\\s*=\\s*["']([^"']*)["']`, 'i')); return m ? m[1] : null; };
const meta = (html, key) => {
  const tags = html.match(/<meta[^>]+>/gi) || [];
  for (const t of tags) {
    const k = (attr(t, 'name') || attr(t, 'property') || '').toLowerCase();
    if (k === key) return attr(t, 'content');
  }
  return null;
};

// ---------------------------------------------------------------- static pass (no browser)
async function staticPass() {
  const out = { mode: 'fetch' };
  const home = await get(target);
  out.fetch = { status: home.status, finalUrl: home.url, error: home.error || null };
  const html = home.body || '';
  out.html = html;
  out.headers = home.headers || {};

  // HTTPS redirect
  const httpRes = await get(`http://${host}/`, { redirect: 'manual' });
  out.httpRedirect = { status: httpRes.status, location: httpRes.headers?.location || null };
  // www vs apex both resolve
  const other = host.startsWith('www.') ? apex : `www.${host}`;
  const otherRes = await get(`https://${other}/`, { redirect: 'follow' });
  out.wwwVariant = { host: other, status: otherRes.status, finalUrl: otherRes.url || null, error: otherRes.error || null };
  // Redirect chains: every other version of the address should reach the final URL in one 301/308.
  const hops = async (start) => {
    const chain = []; let u = start;
    for (let i = 0; i < 6; i++) {
      const r = await get(u, { redirect: 'manual', timeout: 10000 });
      chain.push({ url: u, status: r.status });
      const loc = r.headers?.location;
      if (!(r.status >= 300 && r.status < 400) || !loc) break;
      u = new URL(loc, u).href;
    }
    return { start, hops: chain.length - 1, codes: chain.slice(0, -1).map((c) => c.status), final: chain[chain.length - 1]?.url, finalStatus: chain[chain.length - 1]?.status };
  };
  out.redirectChains = await Promise.all([`http://${host}/`, `http://${other}/`, `https://${other}/`].map(hops));
  out.xRobotsTag = (home.headers || {})['x-robots-tag'] || null;

  // Files
  const [robots, sitemap, llms, notFound, securityTxt] = await Promise.all([
    get(`${origin}/robots.txt`), get(`${origin}/sitemap.xml`), get(`${origin}/llms.txt`),
    get(`${origin}/last-look-404-check-${Date.now()}`), get(`${origin}/.well-known/security.txt`),
  ]);
  out.files = {
    robots: { status: robots.status, body: (robots.body || '').slice(0, 30000) },
    sitemap: { status: sitemap.status, isXml: /<(urlset|sitemapindex)/.test(sitemap.body || ''), isIndex: /<sitemapindex/.test(sitemap.body || ''), urls: ((sitemap.body || '').match(/<loc>/g) || []).length },
    llms: { status: llms.status, length: (llms.body || '').length },
    notFound: { status: notFound.status, looksCustom: notFound.status === 404 && (notFound.body || '').length > 500, rawError: matchAll(RAW_ERROR, notFound.body || '') },
    securityTxt: { status: securityTxt.status },
  };
  // A sitemap index lists other sitemaps: count the pages inside them.
  if (out.files.sitemap.isIndex) {
    const subs = ((sitemap.body || '').match(/<loc>([^<]+)<\/loc>/g) || []).map((x) => x.replace(/<\/?loc>/g, '').trim()).slice(0, 10);
    let n = 0;
    for (const u of subs) { const r = await get(u, { timeout: 12000 }); n += ((r.body || '').match(/<loc>/g) || []).length; }
    out.files.sitemap.urls = n;
    out.files.sitemap.childSitemaps = subs.length;
  }
  // Exposed files vibe-coded deploys often leak
  const leakPaths = ['/.env', '/.env.local', '/.git/config', '/config.json', '/.DS_Store'];
  out.exposedFiles = [];
  for (const p of PUBLIC ? [] : leakPaths) {
    const r = await get(origin + p, { timeout: 8000 });
    const b = r.body || '';
    const real = r.status === 200 && !/<html/i.test(b.slice(0, 500)) && b.length > 0 &&
      (p.includes('env') ? /=/.test(b) : p.includes('git') ? /\[core\]/.test(b) : p.endsWith('.json') ? /^\s*[{[]/.test(b) : true);
    if (real) out.exposedFiles.push(p);
  }

  // DNS: email auth and CAA
  const [spf, dmarc, mx] = await Promise.all([
    txt(apex).then((r) => r.filter((x) => x.startsWith('v=spf1'))),
    txt(`_dmarc.${apex}`).then((r) => r.filter((x) => x.toLowerCase().startsWith('v=dmarc1'))),
    dns.resolveMx(apex).catch(() => []),
  ]);
  const dkimSelectors = ['google', 'default', 'selector1', 'selector2', 'k1', 'resend', 's1', 's2', 'mail', 'dkim', 'mx', 'smtp', 'pm', 'mandrill', 'sendgrid', 'zoho'];
  const dkim = [];
  for (const s of dkimSelectors) {
    const r = await txt(`${s}._domainkey.${apex}`);
    if (r.some((x) => /p=/.test(x))) dkim.push(s);
  }
  const apexTxt = await txt(apex);
  out.searchVerification = { googleDns: apexTxt.some((x) => /^google-site-verification=/.test(x)), bingDns: apexTxt.some((x) => /^MS=|msvalidate/i.test(x)) };
  out.dns = { spf, dmarc, mx: mx.map((m) => m.exchange), dkimSelectorsFound: dkim, dkimNote: 'DKIM selectors are guessed from common names; none found does not prove DKIM is missing.' };

  out.basics = basicsFromHtml(html);
  out.features = featuresFromHtml(html, '');
  out.secrets = await secretScan(html);

  // Links on the home page, checked
  out.links = await checkLinks(html);
  return out;
}

function basicsFromHtml(html) {
  const imgs = html.match(/<img[^>]*>/gi) || [];
  const h1 = (html.match(/<h1[\s>]/gi) || []).length;
  const icons = (html.match(/<link[^>]+rel=["'][^"']*icon[^"']*["'][^>]*>/gi) || []);
  return {
    title: (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1]?.trim() || null,
    metaDescription: meta(html, 'description'),
    lang: (html.match(/<html[^>]*\slang=["']([^"']+)/i) || [])[1] || null,
    viewport: meta(html, 'viewport'),
    robotsMeta: meta(html, 'robots'),
    canonical: (html.match(/<link[^>]+rel=["']canonical["'][^>]*>/i) || [])[0] ? attr(html.match(/<link[^>]+rel=["']canonical["'][^>]*>/i)[0], 'href') : null,
    h1Count: h1,
    og: { title: meta(html, 'og:title'), description: meta(html, 'og:description'), image: meta(html, 'og:image'), url: meta(html, 'og:url') },
    twitterCard: meta(html, 'twitter:card'),
    favicon: icons.length > 0,
    faviconSizes: uniq(icons.map((i) => attr(i, 'sizes')).filter(Boolean)),
    verificationMeta: { google: Boolean(meta(html, 'google-site-verification')), bing: Boolean(meta(html, 'msvalidate.01')) },
    schemaWebSiteName: /"@type"\s*:\s*"WebSite"[\s\S]{0,400}"name"\s*:/.test(html) || /"name"\s*:[^,}]+,[\s\S]{0,200}"@type"\s*:\s*"WebSite"/.test(html),
    schemaSameAs: ((html.match(/"sameAs"\s*:\s*\[([^\]]*)\]/) || [])[1] || '').split(',').filter((x) => x.trim()).length,
    appleTouchIcon: /apple-touch-icon/i.test(html),
    jsonLdTypes: uniq((html.match(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi) || [])
      .flatMap((s) => (s.match(/"@type"\s*:\s*"([^"]+)"/g) || []).map((x) => x.split('"')[3]))),
    images: { count: imgs.length, missingAlt: imgs.filter((i) => !/\salt=/i.test(i)).length, emptyAlt: imgs.filter((i) => /\salt=["']["']/i.test(i)).length },
    placeholderText: /lorem ipsum|your (company|business) name|example@example\.com|123 main st|\(555\)|TODO:|placeholder text/i.test(textOf(html)),
    copyrightYear: (textOf(html).match(/(©|copyright)\s*(\d{4})/i) || [])[2] || null,
  };
}

const US_STATES = { AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California', CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware', DC: 'District of Columbia', FL: 'Florida', GA: 'Georgia', HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa', KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland', MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi', MO: 'Missouri', MT: 'Montana', NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey', NM: 'New Mexico', NY: 'New York', NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont', VA: 'Virginia', WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming' };
// Clues to the business's home state, each with where it came from. The skill confirms the guess with the user; it never decides alone.
function stateHints(html, text) {
  const hints = [];
  const byName = (n) => Object.values(US_STATES).find((v) => v.toLowerCase() === n.toLowerCase());
  const region = (html.match(/"addressRegion"\s*:\s*"([^"]{2,30})"/) || [])[1];
  if (region) { const st = US_STATES[region.toUpperCase()] || byName(region); if (st) hints.push(`${st} (business schema)`); }
  const law = (text.match(/laws? of the (?:state|commonwealth) of ([A-Z][a-z]+(?: [A-Z][a-z]+)?)/) || [])[1];
  if (law && byName(law)) hints.push(`${byName(law)} (governing-law line)`);
  for (const m of text.matchAll(/,\s*([A-Z]{2})\s+\d{5}(?:-\d{4})?\b/g)) if (US_STATES[m[1]]) hints.push(`${US_STATES[m[1]]} (address on the page)`);
  return uniq(hints).slice(0, 4);
}
const OVERLAYS = [
  ['accessiBe', /acsbapp\.com|accessibe\.com/], ['UserWay', /userway\.org/], ['AudioEye', /audioeye\.com/],
  ['EqualWeb', /equalweb\.com/], ['Recite Me', /reciteme\.com/], ['Max Access', /maxaccess\.io/], ['Accessibility Adapter', /accessibilityadapter\.com/],
];
const FONT_HOSTS = [
  ['Google Fonts', /fonts\.googleapis\.com|fonts\.gstatic\.com/],
  ['Adobe Fonts', /use\.typekit\.net|p\.typekit\.net/],
];
// Fields a form rarely needs, matched on name, id, autocomplete, placeholder, aria-label and label text.
const ASK_FIELDS = [
  ['date of birth', /\b(dob|birth|bday|birthday|date.?of.?birth)\b/i],
  ['street address', /street|address.?line|address1|["'\s]address["'\s]/i],
  ['gender', /\b(gender|sex)\b/i],
  ['social security number', /\bssn\b|social.?security/i],
  ['phone number', /\b(phone|mobile|cell)\b|type=["']tel["']/i],
];
function formAsks(forms) {
  const asks = [];
  for (const f of forms.slice(0, 12)) {
    const fields = (f.match(/<(input|select|textarea)[^>]*>/gi) || []).filter((i) => !/type=["'](hidden|submit|button|checkbox|radio)["']/i.test(i));
    if (!fields.length) continue;
    const labels = (f.match(/<label[\s\S]*?<\/label>/gi) || []).map(textOf).join(' | ');
    const blob = (fields.join(' ') + ' ' + labels).replace(/e-?mail[ _-]?address/gi, 'email');
    const t = textOf(f);
    const kind = fields.some((i) => /type=["']password["']/i.test(i)) ? 'sign-up'
      : /checkout|payment|card number|billing|shipping/i.test(blob + ' ' + t) ? 'checkout'
      : fields.length <= 4 && /subscribe|newsletter|updates|join (the |our )?(list|waitlist)|get (the )?(guide|pdf|download)/i.test(t) ? 'newsletter'
      : 'contact';
    // Checkouts need an address and often a phone; contact and booking forms often need a phone. Only flag what is clearly extra.
    for (const [name, re] of ASK_FIELDS) {
      if (!re.test(blob)) continue;
      if (kind === 'checkout' && /street address|phone number/.test(name)) continue;
      if (kind === 'contact' && /phone number|street address/.test(name)) continue;
      if (kind === 'sign-up' && name === 'phone number') continue; // often used for sign-in codes
      asks.push(`${kind}: ${name}`);
    }
  }
  return uniq(asks);
}

function featuresFromHtml(html, requestBlob) {
  const all = html + '\n' + requestBlob;
  const text = textOf(html);
  const forms = html.match(/<form[\s\S]*?<\/form>/gi) || [];
  const inputs = html.match(/<input[^>]*>/gi) || [];
  const telInputs = inputs.filter((i) => /type=["']tel["']|name=["'][^"']*phone|id=["'][^"']*phone|autocomplete=["']tel/i.test(i)).length;
  const emailInputs = inputs.filter((i) => /type=["']email["']|name=["'][^"']*email/i.test(i)).length;
  const pwInputs = inputs.filter((i) => /type=["']password["']/i.test(i)).length;
  const links = (html.match(/<a[^>]+href=["'][^"']+["'][^>]*>[\s\S]*?<\/a>/gi) || []);
  const hrefs = links.map((a) => ({ href: attr(a, 'href') || '', text: textOf(a).slice(0, 80) }));
  const legalLinks = {};
  // Each legal page: match the link text first ("Privacy policy"), then a path that IS that page (/privacy, /privacy-policy).
  const LEGAL = [
    ['privacy', /^(privacy|privacy (policy|notice|statement))$/i, /\/privacy(-policy|-notice)?(\.html)?\/?$/i],
    ['terms', /^(terms|terms (of (use|service)|and conditions|& conditions)|conditions of use)$/i, /\/(terms|tos|terms-of-(use|service)|terms-and-conditions)(\.html)?\/?$/i],
    ['cookies', /^cookie (policy|notice|settings|preferences)$|^cookies$/i, /\/cookie(s|-policy)?(\.html)?\/?$/i],
    ['accessibility', /^accessibility( statement)?$/i, /\/accessibility(-statement)?(\.html)?\/?$/i],
    ['refund', /^(refund|refunds|returns?|refund policy|return policy|cancellation policy|shipping & returns)$/i, /\/(refunds?|returns?|refund-policy|return-policy|cancellation(-policy)?)(\.html)?\/?$/i],
    ['doNotSell', /do not sell|your privacy choices|opt.?out/i, /do-?not-?sell|privacy-choices|opt-?out/i],
    ['sms', /sms terms|text message terms|messaging terms/i, /sms-terms|text-terms|messaging-terms/i],
    ['affiliateDisclosure', /affiliate|^disclosures?$/i, /affiliate|\/disclosures?(\.html)?\/?$/i],
  ];
  for (const [k, textRe, hrefRe] of LEGAL) {
    const hit = hrefs.find((h) => textRe.test(h.text.trim())) || hrefs.find((h) => hrefRe.test(h.href.replace(/[?#].*$/, '')));
    legalLinks[k] = hit ? hit.href : null;
  }
  const attrText = (html.match(/(placeholder|aria-label|title)=("[^"]{3,200}"|'[^']{3,200}')/gi) || []).join(' ');
  const smsConsentText = /(agree|consent)[^.]{0,120}(text|sms|messages)|msg (&|and) data rates|reply stop/i.test(text);
  const LOCAL_TYPES = /"@type"\s*:\s*"(LocalBusiness|Restaurant|Store|CafeOrCoffeeShop|BarOrPub|Dentist|MedicalClinic|Physician|LegalService|Attorney|RealEstateAgent|AutoRepair|HairSalon|BeautySalon|DaySpa|HealthClub|ExerciseGym|Plumber|Electrician|HVACBusiness|RoofingContractor|GeneralContractor|HomeAndConstructionBusiness|ProfessionalService|FoodEstablishment|LodgingBusiness|Hotel|ChildCare|Optician|VeterinaryCare|AccountingService|InsuranceAgency|FinancialService|Bakery|ClothingStore|Florist)"/;
  const addressHint = LOCAL_TYPES.test(html) || /\b\d{2,5}\s+([NSEW]\.?\s+)?[A-Z][a-zA-Z]+(\s[A-Z][a-zA-Z]+)?\s+(St|Street|Ave|Avenue|Rd|Road|Blvd|Boulevard|Dr|Drive|Ln|Lane|Way|Pkwy|Parkway|Hwy|Pike|Ct|Court|Pl|Place)\b\.?,?\s+[A-Z][a-z]+/.test(text);
  return {
    builder: matchAll(BUILDERS, all),
    legalLinks,
    forms: forms.length,
    emailInputs, telInputs, passwordInputs: pwInputs,
    smsConsentText,
    textMePromise: /text (me|us)|we'?ll text|sms updates|text message|text you/i.test(text + ' ' + attrText),
    telLinks: hrefs.filter((h) => h.href.startsWith('tel:')).map((h) => h.href),
    mailtoLinks: uniq(hrefs.filter((h) => h.href.startsWith('mailto:')).map((h) => h.href.replace(/\?.*/, ''))),
    loginSignup: uniq(hrefs.filter((h) => /log ?in|sign ?in|sign ?up|register|create (an )?account|my account|dashboard/i.test(h.href + ' ' + h.text)).map((h) => (h.text || h.href).slice(0, 40))).slice(0, 8),
    trackers: matchAll(TRACKERS, all),
    cookielessAnalytics: matchAll(SOFT_ANALYTICS, all).filter((n) => !apex.includes(n.toLowerCase().split(' ')[0])),
    chat: matchAll(CHAT, all),
    payments: matchAll(PAYMENTS, all),
    booking: matchAll(BOOKING, all),
    consentTool: matchAll(CONSENT_TOOLS, all),
    newsletter: matchAll(NEWSLETTER, all),
    reviewWidgets: matchAll(REVIEWS, all),
    auth: matchAll(AUTH, all),
    aiDirectCalls: AI_DIRECT.test(all),
    subscriptionWords: /\/\s?mo(nth)?\b|per month|monthly|billed (annually|yearly)|free trial|cancel anytime|subscribe and save|subscription/i.test(text),
    prices: uniq((text.match(/[$€£]\s?\d[\d,]*(\.\d{2})?/g) || []).slice(0, 12)),
    euro: /€\s?\d|\d\s?€|EUR\b/.test(text),
    euSignals: /ships? to (the )?(EU|Europe|UK)|worldwide shipping|international shipping|VAT\b/i.test(text),
    testimonials: /testimonial|what (our )?(clients|customers) say|reviews?\b.*★|★★★|5 stars|"[^"]{30,200}"\s*[-–—]\s*[A-Z][a-z]+/i.test(text),
    resultsClaims: /((?<!(not|no|n't|never) )(guarantee|guaranteed)|\d+x (more|growth)|increase (your )?\w+ by \d+%|\d+% (more|increase)|results in \d+ days|risk.?free)/i.test(text.replace(/(do|does|can|will) not guarantee|no guarantee/gi, '')),
    affiliateLinks: hrefs.filter((h) => /amzn\.to|amazon\.[a-z.]+\/.*tag=|shareasale|impact\.com|go\.skimresources|rstyle\.me|awin1|partnerstack|\?ref=|\?via=/i.test(h.href)).length + links.filter((a) => /rel=["'][^"']*sponsored/i.test(a)).length,
    addressOnPage: addressHint,
    healthWords: /\b(therapy|therapist|clinic|patient|diagnos|medical|health ?care|mental health|fertility|pregnan|prescription|telehealth|dental|chiropract|wellness)\b/i.test(text),
    kidsWords: /\b(for kids|kids'? (camp|classes?|club|program|activities|games)|children'?s (program|classes?|camp)|for (children|teens)|teen (program|camp|classes?)|ages? \d{1,2}\s?(-|–|to)\s?1[0-7]\b|grades? (k|\d{1,2})\s?(-|–|to))/i.test(text),
    financeWords: /\b(loan|credit score|mortgage|invest(ing|ment) advice|financial advis|tax prep)\b/i.test(text),
    adUtmLinks: hrefs.filter((h) => /utm_source=(facebook|meta|google|tiktok|ig)|gclid|fbclid/i.test(h.href)).length,
    // Fonts served from a third party's servers send each visitor's IP address there (Munich court, Jan 2022).
    thirdPartyFonts: matchAll(FONT_HOSTS, all),
    // What each form asks for beyond what it needs ("newsletter: date of birth").
    formAsks: formAsks(forms),
    // Sign-up and checkout forms with no "By signing up you agree to the Terms" line and link (click-to-agree).
    formsWithoutTermsAgree: uniq(forms.filter((f) => /type=["']password["']|card number|checkout|place order|pay now|subscribe now|start (my |your )?(free )?trial/i.test(f))
      .filter((f) => !(/(agree|accept|consent)[\s\S]{0,160}terms|terms[\s\S]{0,80}(agree|accept)/i.test(textOf(f)) && /href=["'][^"']*(terms|tos|conditions)/i.test(f)))
      .map((f) => (/type=["']password["']/i.test(f) ? 'sign-up' : 'checkout'))),
    accessibilityOverlay: matchAll(OVERLAYS, all),
    // Price tricks worth a human look: struck-through "was" prices, countdowns, fees added on top.
    strikePrices: (html.match(/<(s|del|strike)\b[^>]*>[^<]{0,40}[$€£]\s?\d[^<]{0,20}<\/(s|del|strike)>/gi) || []).length + (text.match(/\b(was|regularly|reg\.|compare at)\s*[$€£]\s?\d/gi) || []).length,
    countdownWords: /offer ends in|sale ends in|ends in \d{1,2}\s?(h|hours|:)|only \d+ (left|spots? left|seats? left)|price goes up in|\d{1,2}:\d{2}:\d{2}\s*(left|remaining)/i.test(text),
    addedFees: uniq((text.match(/\b(service|convenience|processing|booking|handling|platform|admin(istrative)?|resort|cleaning) fees?\b/gi) || []).map((x) => x.toLowerCase())).slice(0, 5),
    // A way to ask for your data or have it deleted.
    deletePath: hrefs.some((h) => /delete (my |your )?(account|data)|privacy request|data (subject )?request|your privacy choices|request (my|your) data/i.test(h.text + ' ' + h.href)) || /delete (my |your )?account|request (deletion|to delete)/i.test(text),
    privacyEmail: uniq(hrefs.filter((h) => /^mailto:(privacy|dpo|data|legal)@/i.test(h.href)).map((h) => h.href.replace(/\?.*/, ''))),
    stateHints: stateHints(html, text),
    fileUploads: (html.match(/<input[^>]+type=["']file["']/gi) || []).length,
    socialLinks: uniq(hrefs.map((h) => h.href).filter((h) => /instagram\.com|tiktok\.com|x\.com|twitter\.com|linkedin\.com|youtube\.com|facebook\.com/.test(h))).slice(0, 10),
    googleBusiness: hrefs.some((h) => /^https?:\/\/(g\.page\/|maps\.app\.goo\.gl\/|(www\.)?google\.com\/maps|business\.google\.com|goo\.gl\/maps)/.test(h.href)),
    comingSoon: /coming soon|launching soon|join the waitlist|notify me when|launches on|opening (soon|on)/i.test(text),
    images: (html.match(/<img[^>]*>/gi) || []).length,
    videoOrAudio: /<video|<audio|youtube\.com\/embed|player\.vimeo|spotify\.com\/embed|soundcloud/i.test(html),
  };
}

async function secretScan(html, extraScripts = []) {
  const srcs = uniq([...(html.match(/<script[^>]+src=["']([^"']+)["']/gi) || []).map((s) => attr(s, 'src')), ...extraScripts])
    .filter(Boolean).map((s) => new URL(s, origin).href).filter((s) => new URL(s).hostname.endsWith(apex)).slice(0, 40);
  const findings = [];
  const publicKeys = [];
  const supa = { url: null, key: null };
  const routeHints = new Set();
  const firebaseDbs = new Set();
  const scan = (body, where) => {
    // Where the app talks to Supabase or Firebase, and which private-sounding routes it knows about.
    const su = body.match(/https:\/\/[a-z0-9]{20}\.supabase\.co/);
    if (su && !supa.url) supa.url = su[0];
    const pk = body.match(/\bsb_publishable_[A-Za-z0-9_-]{20,}/);
    if (pk && !supa.key) supa.key = pk[0];
    for (const m of body.match(/https:\/\/[a-z0-9-]+(-default-rtdb)?\.(firebaseio\.com|[a-z0-9-]+\.firebasedatabase\.app)/g) || []) firebaseDbs.add(m);
    for (const m of body.match(/["'`](\/(?:admin|dashboard|internal|manage|staff|backoffice|superuser|moderator|api\/admin|api\/internal|api\/users)(?:\/[a-z0-9_-]+)?)["'`]/gi) || []) routeHints.add(m.slice(1, -1).toLowerCase());
    for (const [name, re] of SECRETS) {
      const m = body.match(re);
      if (m) findings.push({ type: name, where, sample: m[0].slice(0, 8) + '…' + m[0].slice(-4) });
    }
    if (/\bpk_live_[A-Za-z0-9]{10,}/.test(body)) publicKeys.push('Stripe publishable key (fine to be public)');
    for (const jwt of body.match(SUPABASE_JWT) || []) {
      try {
        const payload = JSON.parse(Buffer.from(jwt.split('.')[1], 'base64url').toString());
        if (payload.role === 'service_role') findings.push({ type: 'Supabase service_role key (full database access)', where, sample: jwt.slice(0, 10) + '…' });
        else if (payload.role === 'anon') { publicKeys.push('Supabase anon key (fine only if Row Level Security is on for every table)'); if (!supa.key) supa.key = jwt; }
      } catch { /* not a JWT we can read */ }
    }
    if (AI_DIRECT.test(body) && /authorization|x-api-key|bearer/i.test(body)) findings.push({ type: 'AI API called straight from the browser with an auth header', where, sample: '' });
  };
  scan(html, 'home page HTML');
  for (const s of srcs) {
    const r = await get(s, { timeout: 12000 });
    if (r.body) scan(r.body, s.replace(origin, ''));
  }
  if (supa.key && /^sb_publishable_/.test(supa.key)) publicKeys.push('Supabase publishable key (fine only if Row Level Security is on for every table)');
  return { scriptsScanned: srcs.length + 1, findings, publicKeys: uniq(publicKeys), _supabase: supa, routeHints: [...routeHints].slice(0, 20), firebaseDbs: [...firebaseDbs] };
}

async function checkLinks(html) {
  const hrefs = uniq((html.match(/<a[^>]+href=["']([^"'#]+)["']/gi) || []).map((a) => attr(a, 'href')))
    .filter((h) => h && !/^(mailto:|tel:|javascript:|sms:|data:)/.test(h) && !/\/cdn-cgi\//.test(h) && !/[\s<>{}`]|\$\{|&&/.test(h)).map((h) => { try { return new URL(h, origin).href; } catch { return null; } })
    .filter(Boolean).slice(0, MAX_LINKS);
  const imgs = uniq((html.match(/<img[^>]+src=["']([^"']+)["']/gi) || []).map((t) => attr(t, 'src')))
    .filter((x) => x && !x.startsWith('data:')).map((x) => { try { return new URL(x, origin).href; } catch { return null; } })
    .filter((x) => x && new URL(x).hostname.endsWith(apex)).slice(0, 30);
  const imgResults = await Promise.all(imgs.map(async (u) => { const r = await get(u, { method: 'HEAD', timeout: 10000 }); const r2 = r.status >= 400 || !r.ok ? await get(u, { timeout: 12000 }) : r; return { url: u, status: r2.status }; }));
  const brokenImages = imgResults.filter((r) => r.status === 404 || r.status === 410);
  const results = await Promise.all(hrefs.map(async (h) => {
    let r = await get(h, { method: 'HEAD', timeout: 10000 });
    if (!r.ok || r.status >= 400 || r.status === 0) r = await get(h, { timeout: 12000 });
    // Some sites answer bots with a 404. Try once more as a plain browser before calling it broken.
    if (r.status === 404) {
      const plain = await get(h, { timeout: 12000, headers: { 'user-agent': UA.replace(' LastLook/1.0', ''), accept: 'text/html,application/xhtml+xml', 'accept-language': 'en-US,en;q=0.9' } });
      if (plain.status && plain.status < 400) r = plain;
    }
    return { url: h, status: r.status, internal: new URL(h).hostname.endsWith(apex) };
  }));
  // Social sites and many CDNs refuse bots (LinkedIn 999, Facebook 400, Cloudflare 403, 429).
  // Those are "couldn't check", not broken. A 404 or 410 is broken; a 5xx or no answer on our own domain is broken.
  const blocked = (r) => !r.internal && [400, 401, 403, 405, 429, 999].includes(r.status);
  const broken = results.filter((r) => !blocked(r) && (r.status === 404 || r.status === 410 || (r.internal && (r.status >= 400 || r.status === 0)) || (!r.internal && r.status >= 500)));
  return { checked: results.length, broken, brokenImages, couldNotCheck: results.filter(blocked).map((r) => ({ url: r.url, status: r.status })), internalPages: results.filter((r) => r.internal && r.status < 400).map((r) => r.url) };
}

// ---------------------------------------------------------------- browser pass
async function browserPass(out) {
  let pw;
  try { pw = await import('playwright'); } catch { try { const { createRequire } = await import('node:module'); pw = createRequire(process.cwd() + '/')('playwright'); } catch { try { const { execSync } = await import('node:child_process'); const root = execSync('npm root -g', { encoding: 'utf8' }).trim(); const { createRequire } = await import('node:module'); pw = createRequire(root + '/')('playwright'); } catch { /* none */ } } }
  if (!pw) {
    out.skipped = ['tracker firing order', 'cookie Reject test', 'Global Privacy Control test', 'mobile layout', 'page speed', 'cookies set before consent'];
    out.skipNote = 'Playwright is not installed. Ask the user before installing it (npm i -D playwright && npx playwright install chromium); without it these checks are judged from HTML only.';
    return out;
  }
  const launch = () => pw.chromium.launch().catch(() => pw.chromium.launch({ channel: 'chrome' }));
  let browser;
  try { browser = await launch(); } catch (e) {
    // A sandboxed agent (for example Codex's default sandbox on a Mac) can block the browser from starting.
    out.skipped = ['tracker firing order', 'cookie Reject test', 'Global Privacy Control test', 'mobile layout', 'page speed', 'cookies set before consent'];
    out.skipNote = `The browser could not start (${String(e.message || e).split('\n')[0].slice(0, 120)}). If this runs inside a sandbox, ask the user to approve running the scan outside it and rerun; otherwise these checks are judged from HTML only.`;
    return out;
  }
  out.mode = 'browser';
  try {
    // 1) First visit, no interaction
    const ctx = await browser.newContext({ userAgent: UA, viewport: { width: 1366, height: 900 } });
    await ctx.addInitScript(HIDE_AUTOMATION);
    const page = await ctx.newPage();
    const reqs = [];
    page.on('request', (r) => reqs.push({ url: r.url(), type: r.resourceType(), t: Date.now() }));
    const resp = await page.goto(target, { waitUntil: 'domcontentloaded', timeout: 45000 }).catch((e) => ({ err: e.message }));
    await page.waitForLoadState('networkidle', { timeout: 12000 }).catch(() => {});
    await page.waitForTimeout(2500);
    const html = await page.content();
    const blob = reqs.map((r) => r.url).join('\n');
    out.basics = { ...out.basics, ...basicsFromHtml(html) };
    out.features = featuresFromHtml(html, blob);
    out.securityHeaders = pickSecurityHeaders(resp?.headers ? await resp.allHeaders().catch(() => out.headers) : out.headers);
    // Requests Google marks as consent-denied pings (gcs=G100) are listed apart: cookieless, usually compliant.
    const deniedRe = /[?&]gcs=G100\b/;
    out.trackersBeforeConsent = uniq(matchAll(TRACKERS, reqs.map((r) => r.url).filter((u) => !deniedRe.test(u)).join('\n')));
    out.consentModeDeniedBeforeConsent = uniq(matchAll(TRACKERS, reqs.map((r) => r.url).filter((u) => deniedRe.test(u)).join('\n')));
    out.sessionReplayBeforeConsent = out.trackersBeforeConsent.filter((t) => SESSION_REPLAY.has(t));
    out.adPixels = out.features.trackers.filter((t) => AD_PIXELS.has(t));
    // Same-site API calls the page makes (used for the CORS and raw-error probes later).
    out.apiEndpoints = uniq(reqs.filter((r) => (r.type === 'fetch' || r.type === 'xhr') && (() => { try { const u = new URL(r.url); return u.hostname.replace(/^www\./, '').endsWith(apex) && !/\.(js|css|json|png|jpe?g|svg|webp|woff2?)$/i.test(u.pathname); } catch { return false; } })())
      .map((r) => r.url.replace(/#.*$/, ''))).slice(0, 6);
    const cookies0 = await ctx.cookies();
    out.cookieFlags = cookies0.filter((c) => c.domain.replace(/^\./, '').endsWith(apex)).map((c) => ({
      name: c.name, session: SESSION_COOKIE.test(c.name), secure: c.secure, httpOnly: c.httpOnly, sameSite: c.sameSite,
    }));
    out.cookiesBeforeConsent = cookies0.map((c) => ({ name: c.name, domain: c.domain, thirdParty: !c.domain.replace(/^\./, '').endsWith(apex) }));

    // Banner and its buttons
    const banner = await page.evaluate(() => {
      const vis = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && s.opacity !== '0'; };
      const COOKIE = /\bcookies?\b|\bconsent\b|privacy (choices|preferences|settings)|tracking technologies/i;
      // Known consent tools first: their containers are reliable.
      const CMP = '#onetrust-banner-sdk, #CybotCookiebotDialog, .cky-consent-container, .cky-consent-bar, .cmplz-cookiebanner, #usercentrics-root, .osano-cm-dialog, #truste-consent-track, .fc-consent-root, #qc-cmp2-container, #termly-code-snippet-support, .termly-styles-root, #iubenda-cs-banner, .cc-window, .cookie-notice-container, #cookie-law-info-bar, #moove_gdpr_cookie_info_bar, #shopify-pc__banner, .wix-cookie-banner, #cookiescript_injected, #axeptio_overlay, #didomi-host';
      const known = [...document.querySelectorAll(CMP)].filter(vis);
      // Otherwise a fixed, sticky or dialog element that talks about cookies or consent and has buttons.
      const generic = [...document.querySelectorAll('body *')].filter((el) => {
        const s = getComputedStyle(el);
        const fixed = s.position === 'fixed' || s.position === 'sticky' || el.getAttribute('role') === 'dialog' || el.getAttribute('aria-modal') === 'true' || /cookie|consent|gdpr|ccpa|cmp/i.test((el.id || '') + ' ' + (typeof el.className === 'string' ? el.className : ''));
        if (!fixed || !vis(el)) return false;
        const t = (el.innerText || '').slice(0, 3000);
        return t.length > 20 && t.length < 3000 && COOKIE.test(t) && el.querySelector('button, a, [role=button]');
      });
      const containers = known.length ? known : generic;
      const nBtns = (el) => [...el.querySelectorAll('button, a, [role=button], input[type=button], input[type=submit]')].filter(vis).length;
      const withBtns = containers.filter((el) => nBtns(el) > 0);
      const pool = withBtns.length ? withBtns : containers;
      const box = pool.sort((a, b) => (a.innerText || '').length - (b.innerText || '').length)[0] || null;
      const scope = box ? [...box.querySelectorAll('button, a, [role=button], input[type=button], input[type=submit]')] : [];
      const btns = scope.filter(vis);
      const label = (b) => (b.innerText || b.value || b.getAttribute('aria-label') || '').trim().toLowerCase().replace(/\s+/g, ' ').slice(0, 60);
      const accept = btns.find((b) => /^(accept|accept all|accept cookies|allow|allow all|allow cookies|i agree|agree|got it|ok|okay|i understand|continue)\b/.test(label(b)));
      const reject = btns.find((b) => /(reject|decline|deny|refuse|necessary only|only necessary|essential only|strictly necessary|do not accept|don't accept|no thanks|opt out)/.test(label(b)));
      const manage = btns.find((b) => /(manage|preferences|settings|customi[sz]e|options|choices)/.test(label(b)) && label(b).length < 40);
      const size = (b) => { if (!b) return null; const r = b.getBoundingClientRect(); const s = getComputedStyle(b); return { w: Math.round(r.width), h: Math.round(r.height), bg: s.backgroundColor, color: s.color, label: label(b) }; };
      if (reject) reject.setAttribute('data-lastlook-reject', '1');
      return { found: Boolean(box), via: box ? (known.length ? 'consent tool' : 'page element') : null, text: box ? (box.innerText || '').trim().slice(0, 300) : null, accept: size(accept), reject: size(reject), manage: size(manage) };
    });
    out.consentBanner = banner;

    // 2) Click Reject (only a Reject button, never anything else) and watch
    if (banner.reject && !PUBLIC) {
      const before = reqs.length;
      await page.locator('[data-lastlook-reject]').first().click({ timeout: 5000 }).catch(() => {});
      await page.waitForTimeout(1500);
      const sub = (await ctx.pages())[0];
      await sub.reload({ waitUntil: 'domcontentloaded' }).catch(() => {});
      await sub.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
      await sub.waitForTimeout(2000);
      const afterUrls = reqs.slice(before).map((r) => r.url);
      // Google Consent Mode: tags may still load after Reject but send cookieless pings
      // (gcs=G100 means ads and analytics storage both denied). Count those separately.
      const isDenied = (u) => /[?&]gcs=G100\b/.test(u);
      const strict = afterUrls.filter((u) => !isDenied(u));
      out.trackersAfterReject = uniq(matchAll(TRACKERS, strict.join('\n')));
      out.consentModeDeniedAfterReject = uniq(matchAll(TRACKERS, afterUrls.filter(isDenied).join('\n')));
      const TRACK_COOKIE = /^(_ga|_gid|_gcl_|_fbp|_fbc|_clck|_clsk|_hj|_uet|_tt_|_ttp|ajs_|mp_|_pin_|_rdt_|li_|hubspotutk|__hstc)/;
      const after = await (await ctx.pages())[0].context().cookies().catch(() => []);
      const beforeNames = new Set(cookies0.map((c) => c.name));
      out.trackingCookiesAfterReject = uniq(after.filter((c) => TRACK_COOKIE.test(c.name) && !beforeNames.has(c.name)).map((c) => c.name));
      out.note = 'trackersAfterReject counts only requests not marked as Google Consent Mode denied pings. Tag Manager loading on its own is normal; judge by what it sends.';
    } else {
      out.trackersAfterReject = null;
    }
    await ctx.close();

    // 3) Global Privacy Control: fresh visit with the GPC signal on
    const gctx = await browser.newContext({ userAgent: UA, extraHTTPHeaders: { 'Sec-GPC': '1' } });
    await gctx.addInitScript(() => Object.defineProperty(Navigator.prototype, 'globalPrivacyControl', { get: () => true }));
    await gctx.addInitScript(HIDE_AUTOMATION);
    const gpage = await gctx.newPage();
    const greqs = [];
    gpage.on('request', (r) => greqs.push(r.url()));
    await gpage.goto(target, { waitUntil: 'domcontentloaded', timeout: 45000 }).catch(() => {});
    await gpage.waitForLoadState('networkidle', { timeout: 12000 }).catch(() => {});
    await gpage.waitForTimeout(2500);
    out.gpc = { adPixelsWithGpcOn: uniq(matchAll(TRACKERS, greqs.join('\n'))).filter((t) => AD_PIXELS.has(t)) };
    await gctx.close();

    // 4) Mobile layout + speed
    const mctx = await browser.newContext({ ...pw.devices['iPhone 13'], userAgent: pw.devices['iPhone 13'].userAgent + ' LastLook/1.0' });
    await mctx.addInitScript(HIDE_AUTOMATION);
    const mpage = await mctx.newPage();
    let bytes = 0; const bigImages = [];
    mpage.on('response', async (r) => {
      const len = Number(r.headers()['content-length'] || 0);
      bytes += len;
      if (r.request().resourceType() === 'image' && len > 300000) bigImages.push({ url: r.url().slice(0, 140), kb: Math.round(len / 1024) });
    });
    await mpage.addInitScript(() => {
      window.__lcp = 0; window.__cls = 0;
      try {
        new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
        new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
      } catch {}
    });
    await mpage.goto(target, { waitUntil: 'load', timeout: 60000 }).catch(() => {});
    await mpage.waitForTimeout(3000);
    out.mobile = await mpage.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0];
      const taps = [...document.querySelectorAll('a, button, input:not([type=hidden]), select, textarea, [role=button]')].filter((el) => {
        const r = el.getBoundingClientRect();
        if (!(r.width > 0 && r.height > 0 && (r.width < 24 || r.height < 24))) return false;
        const cs = getComputedStyle(el);
        if (r.width <= 2 || r.height <= 2 || cs.opacity === '0' || cs.visibility === 'hidden' || cs.clip === 'rect(0px, 0px, 0px, 0px)') return false;
        if (el.tagName === 'A' && getComputedStyle(el).display === 'inline' && el.closest('p, li, td, span')) return false;
        return true;
      });
      const smallText = [...document.querySelectorAll('p, li, span, a')].filter((el) => el.innerText && parseFloat(getComputedStyle(el).fontSize) < 12).length;
      return {
        horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth + 2,
        tinyTapTargets: taps.length,
        tinyTapExamples: taps.slice(0, 5).map((el) => (el.innerText || el.getAttribute('aria-label') || el.tagName).trim().slice(0, 40)),
        smallTextElements: smallText,
        lcpMs: Math.round(window.__lcp),
        cls: Number(window.__cls.toFixed(3)),
        loadMs: nav ? Math.round(nav.loadEventEnd) : null,
        ttfbMs: nav ? Math.round(nav.responseStart) : null,
        stickyCallButton: [...document.querySelectorAll('a[href^="tel:"]')].some((a) => ['fixed', 'sticky'].includes(getComputedStyle(a.closest('[style],*') || a).position)),
      };
    });
    out.mobile.transferKb = Math.round(bytes / 1024);
    out.mobile.bigImages = bigImages.slice(0, 10);
    await mpage.screenshot({ path: (OUT ? OUT.replace(/\.json$/, '') : 'last-look') + '-mobile.png' }).catch(() => {});
    await mctx.close();
  } finally {
    await browser.close();
  }
  return out;
}

function pickSecurityHeaders(h = {}) {
  const lower = Object.fromEntries(Object.entries(h).map(([k, v]) => [k.toLowerCase(), v]));
  const keys = ['strict-transport-security', 'content-security-policy', 'x-frame-options', 'x-content-type-options', 'referrer-policy', 'permissions-policy'];
  return Object.fromEntries(keys.map((k) => [k, lower[k] || null]));
}

// ---------------------------------------------------------------- run
const started = Date.now();
const out = await staticPass();
out.target = target;
out.access = OWNER ? 'owner' : 'public';
if (!OWNER) out.accessNote = 'Public read: private paths, the broken-request test, database rules and the cookie Reject test were skipped. Rerun with --owner on a site you own or run.';
out.scannedAt = new Date().toISOString();
out.securityHeaders = pickSecurityHeaders(out.headers);
await browserPass(out);
// Other pages: features often live off the home page (pricing, contact, sign-up, checkout).
const PRIORITY = /pricing|plans|contact|about|sign-?up|register|checkout|cart|shop|store|book|schedule|subscribe|demo|quote|services|privacy|terms|refund|faq/i;
const candidates = uniq((out.links?.internalPages || []).map((u) => u.replace(/[?#].*$/, '')))
  .filter((u) => u.replace(/\/$/, '') !== origin && !/\.(png|jpe?g|gif|svg|webp|pdf|xml|txt|zip|mp4)$/i.test(u));
const picked = [...candidates.filter((u) => PRIORITY.test(new URL(u).pathname)), ...candidates.filter((u) => !PRIORITY.test(new URL(u).pathname))].slice(0, 8);
out.pagesSampled = [];
for (const u of picked) {
  const r = await get(u, { timeout: 15000 });
  if (!r.ok || !r.body || r.status >= 400) continue;
  const pf = featuresFromHtml(r.body, '');
  const pb = basicsFromHtml(r.body);
  const path = new URL(u).pathname;
  const found = [];
  for (const [k, v] of Object.entries(pf)) {
    const cur = out.features[k];
    if (Array.isArray(v)) { const add = v.filter((x) => !(cur || []).includes(x)); if (add.length) { out.features[k] = uniq([...(cur || []), ...v]); found.push(k); } }
    else if (typeof v === 'number') { if (v > 0 && !cur) found.push(k); out.features[k] = (cur || 0) + v; }
    else if (typeof v === 'boolean') { if (v && !cur) { out.features[k] = true; found.push(k); } }
    else if (v && typeof v === 'object' && cur && typeof cur === 'object') { for (const [kk, vv] of Object.entries(v)) if (vv && !cur[kk]) cur[kk] = vv; }
  }
  for (const [name, re] of SECRETS) {
    const m = r.body.match(re);
    if (m) out.secrets.findings.push({ type: name, where: `${path} HTML`, sample: m[0].slice(0, 8) + '…' + m[0].slice(-4) });
  }
  out.pagesSampled.push({ path, newFeatures: found, placeholderText: pb.placeholderText, copyrightYear: pb.copyrightYear, h1Count: pb.h1Count, title: pb.title, robotsMeta: pb.robotsMeta });
}
// API probe: open CORS and raw errors. GET only, nothing is written.
out.apiProbe = { cors: [], rawErrors: [] };
{
  const FAKE_ORIGIN = 'https://last-look-cors-check.example';
  const endpoints = uniq([...(out.apiEndpoints || []), `${origin}/api/last-look-check-${Date.now()}`]).slice(0, 6);
  for (const u of endpoints) {
    const r = await get(u, { timeout: 10000, headers: { origin: FAKE_ORIGIN, accept: 'application/json' } });
    if (!r.ok) continue;
    const h = Object.fromEntries(Object.entries(r.headers || {}).map(([k, v]) => [k.toLowerCase(), v]));
    const acao = h['access-control-allow-origin'] || null;
    const creds = (h['access-control-allow-credentials'] || '') === 'true';
    // The made-up path only tests for raw errors: a 404 that allows any origin exposes nothing.
    if (!u.includes('last-look-check-') && (acao === '*' || acao === FAKE_ORIGIN)) out.apiProbe.cors.push({ path: new URL(u).pathname, allowOrigin: acao === FAKE_ORIGIN ? 'echoes any site' : '*', withCredentials: creds });
    const raw = matchAll(RAW_ERROR, r.body || '');
    if (raw.length) out.apiProbe.rawErrors.push({ path: new URL(u).pathname, status: r.status, kinds: raw });
    // One malformed request to each real endpoint, only on the user's own site.
    if (!PUBLIC && !u.includes('last-look-check-')) {
      const bad = await get(u + (u.includes('?') ? '&' : '?') + 'id=%7B%22', { timeout: 10000, headers: { accept: 'application/json' } });
      const raw2 = matchAll(RAW_ERROR, bad.body || '');
      if (raw2.length) out.apiProbe.rawErrors.push({ path: new URL(u).pathname + ' (malformed id)', status: bad.status, kinds: raw2 });
    }
  }
  if (out.files?.notFound?.rawError?.length) out.apiProbe.rawErrors.push({ path: '404 page', status: out.files.notFound.status, kinds: out.files.notFound.rawError });
  out.apiProbe.sessionCookiesWeak = (out.cookieFlags || []).filter((c) => c.session && (!c.httpOnly || !c.secure || c.sameSite === 'None'));
}
// robots.txt: which named crawlers are shut out of the whole site. Search crawlers and AI
// search crawlers matter for being found; training crawlers are the owner's call.
{
  const body = out.files?.robots?.body || '';
  const groups = []; let cur = null;
  for (const raw of body.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, '').trim(); if (!line) continue;
    const [k, ...rest] = line.split(':'); const v = rest.join(':').trim(); const key = k.trim().toLowerCase();
    if (key === 'user-agent') { if (!cur || cur.rules.length) { cur = { agents: [], rules: [] }; groups.push(cur); } cur.agents.push(v.toLowerCase()); }
    else if (cur && (key === 'disallow' || key === 'allow')) cur.rules.push({ key, v });
  }
  const blocksAll = (g) => g.rules.some((r) => r.key === 'disallow' && r.v === '/') && !g.rules.some((r) => r.key === 'allow' && r.v === '/');
  const SEARCH = ['googlebot', 'bingbot', 'oai-searchbot', 'perplexitybot', 'claude-searchbot', 'applebot', 'duckduckbot'];
  const TRAINING = ['gptbot', 'claudebot', 'google-extended', 'ccbot', 'anthropic-ai', 'applebot-extended', 'bytespider', 'meta-externalagent'];
  const star = groups.find((g) => g.agents.includes('*'));
  const blocked = (bot) => { const g = groups.find((x) => x.agents.includes(bot)); return g ? blocksAll(g) : Boolean(star && blocksAll(star)); };
  out.robotsBlocks = { search: SEARCH.filter(blocked), training: TRAINING.filter(blocked), listsSitemap: /^\s*sitemap:/im.test(body), cloudflareManaged: /cloudflare managed|content-signal/i.test(body) };
}

// Break-in probe (own site only): private-sounding routes that answer without a login, and
// database rules that let the public key read tables. GET only; row contents are never kept.
out.breakIn = { openRoutes: [], routesChecked: 0, supabase: null, firebase: [] };
if (!PUBLIC) {
  const LOGIN = /type=["']?password|sign ?in|log ?in|login|unauthori[sz]ed|forbidden|access denied/i;
  const ADMINISH = /\badmin\b|dashboard|all users|manage users|delete user|\borders\b|\brevenue\b|\brefund\b|"email"\s*:/i;
  const paths = uniq(['/admin', '/dashboard', '/api/admin', '/api/users', '/internal', '/manage', ...(out.secrets?.routeHints || [])]).slice(0, 14);
  const home = await get(origin + '/', { timeout: 12000 });
  const homeLen = (home.body || '').length;
  for (const p of paths) {
    const r = await get(origin + p, { timeout: 10000 });
    out.breakIn.routesChecked++;
    if (r.status !== 200 || !r.body) continue;
    const body = r.body;
    const finalPath = (() => { try { return new URL(r.url).pathname; } catch { return p; } })();
    if (finalPath !== p && finalPath !== p + '/') continue; // redirected (usually to a login)
    if (LOGIN.test(body.slice(0, 20000))) continue;
    // A single-page app returns its shell for every path; only flag JSON, or HTML that differs from home and reads like an admin screen.
    const isJson = /^\s*[{[]/.test(body);
    const isShell = !isJson && Math.abs(body.length - homeLen) < 200;
    if (isShell) continue;
    if (isJson ? /"(email|role|is_admin|password|phone|address|stripe_customer)"\s*:/i.test(body) : ADMINISH.test(textOf(body).slice(0, 5000))) {
      out.breakIn.openRoutes.push({ path: p, kind: isJson ? 'JSON with user fields' : 'admin-looking page', bytes: body.length });
    }
  }
  const supa = out.secrets?._supabase;
  if (supa?.url && supa?.key) {
    const h = { apikey: supa.key, authorization: `Bearer ${supa.key}`, accept: 'application/openapi+json' };
    const spec = await get(`${supa.url}/rest/v1/`, { timeout: 12000, headers: h });
    let tables = [];
    try { tables = Object.keys(JSON.parse(spec.body || '{}').paths || {}).map((k) => k.replace(/^\//, '')).filter((k) => k && !k.startsWith('rpc/')); } catch { /* no spec */ }
    const readable = [];
    for (const t of tables.slice(0, 25)) {
      const r = await get(`${supa.url}/rest/v1/${encodeURIComponent(t)}?select=*&limit=1`, { timeout: 10000, headers: { apikey: supa.key, authorization: `Bearer ${supa.key}`, accept: 'application/json' } });
      let n = 0; try { n = JSON.parse(r.body || '[]').length || 0; } catch { /* not json */ }
      if (r.status === 200 && n > 0) readable.push(t); // contents are not kept
    }
    out.breakIn.supabase = { project: supa.url.replace('https://', ''), tablesListed: tables.length, readableWithPublicKey: readable };
  }
  for (const db of out.secrets?.firebaseDbs || []) {
    const r = await get(`${db}/.json?shallow=true`, { timeout: 10000 });
    out.breakIn.firebase.push({ db: db.replace('https://', ''), openToRead: r.status === 200 && !/permission denied/i.test(r.body || '') && (r.body || 'null').trim() !== 'null' });
  }
}
if (out.secrets) delete out.secrets._supabase;
delete out.html;
delete out.headers;
// Derived switches: which areas the report may talk about
const f = out.features;
out.areasOn = {
  forms: f.forms > 0 || f.emailInputs > 0,
  phone: f.telInputs > 0 || f.textMePromise,
  trackers: f.trackers.length > 0,
  adPixels: (out.adPixels || f.trackers.filter((t) => AD_PIXELS.has(t))).length > 0 || f.adUtmLinks > 0,
  sessionReplay: f.trackers.some((t) => SESSION_REPLAY.has(t)),
  chat: f.chat.length > 0,
  aiChat: f.chat.some((c) => /AI/.test(c)),
  payments: f.payments.length > 0,
  subscriptions: f.subscriptionWords && (f.payments.length > 0 || f.prices.length > 0),
  pricing: f.prices.length > 0,
  accounts: f.passwordInputs > 0 || f.loginSignup.length > 0,
  booking: f.booking.length > 0,
  newsletter: f.newsletter.length > 0,
  reviews: f.testimonials || f.reviewWidgets.length > 0,
  claims: f.resultsClaims,
  affiliate: f.affiliateLinks > 0,
  localBusiness: f.addressOnPage || f.googleBusiness,
  eu: f.euro || f.euSignals,
  thirdPartyFonts: (f.thirdPartyFonts || []).length > 0,
  formAsks: (f.formAsks || []).length > 0,
  terms: f.passwordInputs > 0 || f.loginSignup.length > 0 || f.payments.length > 0 || (f.fileUploads || 0) > 0 || f.chat.some((c) => /AI/.test(c)),
  overlay: (f.accessibilityOverlay || []).length > 0,
  priceTricks: (f.strikePrices || 0) > 0 || f.countdownWords || (f.addedFees || []).length > 0,
  uploads: (f.fileUploads || 0) > 0,
  health: f.healthWords,
  kids: f.kidsWords,
  finance: f.financeWords,
  aiInBrowser: f.aiDirectCalls,
  launchSoon: f.comingSoon,
  media: f.images > 0 || f.videoOrAudio,
};
out.durationSec = Math.round((Date.now() - started) / 1000);
const json = JSON.stringify(out, null, 2);
if (OUT) fs.writeFileSync(OUT, json);
console.log(json);
