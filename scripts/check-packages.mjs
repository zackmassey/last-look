#!/usr/bin/env node
/**
 * Last Look: are the packages real? AI coding tools sometimes add a dependency that doesn't
 * exist, or one whose name is a lookalike someone registered after the AI started suggesting
 * it ("slopsquatting"). Reads package.json in the folder you pass (default: current folder)
 * and asks the public npm registry about each dependency. Read-only, no installs, no keys.
 *
 *   node check-packages.mjs [folder]
 *
 * Prints JSON: { checked, missing: [...], young: [...], quiet: [...] }
 *   missing = not on npm at all (install would fail, or someone could register it later)
 *   young   = first published in the last 90 days
 *   quiet   = under 500 downloads last week
 * young + quiet together is the pattern worth a human look; either alone is usually fine.
 */
import fs from 'node:fs';
import path from 'node:path';

const dir = path.resolve(process.argv[2] || '.');
const pkgFile = path.join(dir, 'package.json');
if (!fs.existsSync(pkgFile)) { console.log(JSON.stringify({ checked: 0, note: 'No package.json here.' })); process.exit(0); }
const pkg = JSON.parse(fs.readFileSync(pkgFile, 'utf8'));
const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
const names = Object.entries(deps)
  .filter(([, v]) => typeof v === 'string' && !/^(file:|link:|workspace:|git|github:|https?:)/.test(v))
  .map(([n]) => n);

const DAY = 86400000;
const enc = (n) => n.replace('/', '%2F');
async function json(url) {
  try {
    const r = await fetch(url, { headers: { accept: 'application/json', 'user-agent': 'last-look-package-check' } });
    if (r.status === 404) return { missing: true };
    if (!r.ok) return { error: r.status };
    return await r.json();
  } catch (e) { return { error: String(e.message || e) }; }
}

const out = { checked: names.length, missing: [], young: [], quiet: [], errors: [] };
const queue = [...names];
async function worker() {
  while (queue.length) {
    const name = queue.shift();
    const meta = await json(`https://registry.npmjs.org/${enc(name)}`);
    if (meta.missing) { out.missing.push(name); continue; }
    if (meta.error) { out.errors.push({ name, error: meta.error }); continue; }
    const created = meta.time?.created ? Date.parse(meta.time.created) : null;
    const ageDays = created ? Math.round((Date.now() - created) / DAY) : null;
    const dl = await json(`https://api.npmjs.org/downloads/point/last-week/${name}`);
    const weekly = typeof dl.downloads === 'number' ? dl.downloads : null;
    if (ageDays !== null && ageDays < 90) out.young.push({ name, ageDays, weekly });
    if (weekly !== null && weekly < 500) out.quiet.push({ name, weekly, ageDays });
  }
}
await Promise.all(Array.from({ length: 6 }, worker));
out.lookAt = out.young.filter((y) => out.quiet.some((q) => q.name === y.name)).map((y) => y.name);
console.log(JSON.stringify(out, null, 2));
