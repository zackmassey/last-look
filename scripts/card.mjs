#!/usr/bin/env node
// Last Look score card and HTML report.
//
// Usage: node card.mjs [--dir .] [--result .last-look/result.json] [--hide-site]
//
// Reads .last-look/result.json (written at the end of a run, see references/report.md)
// and last-look-report.md, and writes:
//   last-look-report.html   the report as a clean page to open, print or send
//   last-look-card.png      1080x1350 score card for Instagram, LinkedIn and Threads
//   last-look-card-wide.png 1200x630 score card for X and link previews
// The PNGs need Playwright. Without it, the card is saved as last-look-card.html instead.
// The card never shows findings, file names or keys: only the score, the grade, the
// group scores and how many items sit in each list. --hide-site leaves the domain off too.

import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(`--${n}`); return i > -1 ? args[i + 1] : d; };
const DIR = path.resolve(opt('dir', '.'));
const HIDE_SITE = args.includes('--hide-site');

const resultPath = opt('result', null) ? path.resolve(opt('result')) : [path.join(DIR, '.last-look', 'result.json'), path.join(DIR, 'result.json')].find((p) => fs.existsSync(p)) || path.join(DIR, '.last-look', 'result.json');
const reportPath = path.join(DIR, 'last-look-report.md');
if (!fs.existsSync(resultPath)) { console.error(`No ${resultPath}. Write it first (see references/report.md).`); process.exit(2); }
const r = JSON.parse(fs.readFileSync(resultPath, 'utf8'));
const md = fs.existsSync(reportPath) ? fs.readFileSync(reportPath, 'utf8') : '';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const score = Math.max(0, Math.min(100, Math.round(Number(r.score) || 0)));
const grade = r.grade || (score >= 90 ? 'Ready to launch' : score >= 75 ? 'Almost there' : score >= 50 ? 'Not yet' : 'Stop and fix');
const site = HIDE_SITE ? '' : String(r.site || '').replace(/^https?:\/\//, '').replace(/\/$/, '');
const date = r.date || new Date().toISOString().slice(0, 10);
const groups = Object.entries(r.groups || {}).filter(([, v]) => Number.isFinite(Number(v)));
const counts = r.counts || {};
const nRed = counts.dontLaunch ?? 0, nWeek = counts.thisWeek ?? 0, nLater = counts.later ?? 0;
const fmtDate = (() => { const d = new Date(date + 'T12:00:00'); return isNaN(d) ? date : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); })();

const FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Anton&family=Instrument+Serif:ital@1&family=Inter+Tight:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">';
const BASE = `
  :root{--paper:#F7F6F3;--ink:#14130F;--mute:#6B675F;--rule:#D9D5CC;--lamp:#F0B24A}
  *{box-sizing:border-box;margin:0;padding:0}
  body{background:var(--paper);color:var(--ink);font-family:'Inter Tight',system-ui,sans-serif;-webkit-font-smoothing:antialiased}
  .mono{font-family:'JetBrains Mono',ui-monospace,monospace;letter-spacing:.04em;text-transform:uppercase}
  .anton{font-family:Anton,Impact,sans-serif;text-transform:uppercase;letter-spacing:.005em}
  .serif{font-family:'Instrument Serif',Georgia,serif;font-style:italic;text-transform:none}
`;

// ------------------------------------------------------------------ card
function cardHtml(w, h) {
  const wide = w > h;
  const S = wide ? 0.62 : 1; // scale for the wide card
  const px = (n) => `${Math.round(n * S)}px`;
  const tail = grade.replace(/[.:]\s*.*$/, '');
  const words = tail.split(' ');
  const last = words.pop();
  const gradeHtml = `${esc(words.join(' '))} <span class="serif">${esc(last)}.</span>`;
  const bars = groups.map(([g, v]) => `
    <div class="g"><span class="mono gl">${esc(g)}</span><span class="bar"><i style="width:${Math.max(2, Number(v))}%"></i></span><span class="mono gv">${Math.round(Number(v))}</span></div>`).join('');
  return `<!doctype html><html><head><meta charset="utf-8">${FONTS}<style>${BASE}
  html,body{width:${w}px;height:${h}px;overflow:hidden}
  .card{width:${w}px;height:${h}px;padding:${px(72)} ${px(80)};display:flex;flex-direction:column}
  .top{display:flex;justify-content:space-between;align-items:baseline;border-bottom:1.5px solid var(--ink);padding-bottom:${px(20)};font-size:${px(22)}}
  .top b{font-weight:500}
  .main{flex:1;display:flex;${wide ? 'display:grid;grid-template-columns:1.15fr 1fr;align-items:center;gap:64px' : 'flex-direction:column;justify-content:center'}}
  .score{display:flex;align-items:flex-end;gap:${px(20)}}
  .n{font-size:${px(wide ? 330 : 360)};line-height:.82}
  .of{font-size:${px(34)};color:var(--mute);padding-bottom:${px(22)}}
  .grade{font-size:${px(wide ? 74 : 86)};line-height:1;margin-top:${px(34)}}
  .grade .serif{font-size:1.08em}
  .site{font-size:${px(24)};color:var(--mute);margin-top:${px(26)}}
  .right{${wide ? '' : 'margin-top:' + px(60) + ';'}}
  .g{display:grid;grid-template-columns:${px(150)} 1fr ${px(56)};align-items:center;gap:${px(18)};padding:${px(14)} 0;border-top:1px solid var(--rule);font-size:${px(22)}}
  .g:last-child{border-bottom:1px solid var(--rule)}
  .bar{height:${px(14)};background:#E9E6DF;display:block;position:relative}
  .bar i{position:absolute;inset:0 auto 0 0;background:var(--ink)}
  .gv{text-align:right}
  .lists{display:flex;gap:${px(14)};margin-top:${px(30)};font-size:${px(20)}}
  .lists span{white-space:nowrap;padding:${px(10)} ${px(14)};border:1.5px solid var(--ink)}
  .lists .red{background:var(--lamp);border-color:var(--lamp)}
  .foot{display:flex;justify-content:space-between;align-items:baseline;border-top:1.5px solid var(--ink);padding-top:${px(20)};font-size:${px(20)}}
  .foot .anton{font-size:${px(30)}}
  </style></head><body><div class="card">
    <div class="top mono"><b>Last Look</b><span>Pre-launch check · ${esc(fmtDate)}</span></div>
    <div class="main">
      <div>
        <div class="score"><span class="anton n">${score}</span><span class="mono of">/ 100</span></div>
        <div class="anton grade">${gradeHtml}</div>
        ${site ? `<div class="mono site">${esc(site)}</div>` : ''}
      </div>
      <div class="right">
        ${bars}
        <div class="lists mono"><span class="${nRed ? 'red' : ''}">${nRed} don't launch yet</span><span>${nWeek} this week</span><span>${nLater} later</span></div>
      </div>
    </div>
    <div class="foot mono"><span class="anton">Checked with Last Look</span><span>free · zackmassey.com/get/last-look</span></div>
  </div></body></html>`;
}

// ------------------------------------------------------------------ report
// A small markdown renderer for the report's own shape: headings, lists, tables,
// bold, code, links and paragraphs. Nothing else is needed.
function inline(s) {
  let t = esc(s);
  t = t.replace(/`([^`]+)`/g, '<code>$1</code>');
  t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  t = t.replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2">$1</a>');
  t = t.replace(/(^|[\s(])(https?:\/\/[a-z0-9.-]+\.[a-z]{2,}[^\s<)\[\]]*)/gi, '$1<a href="$2">$2</a>');
  return t;
}
function mdToHtml(src) {
  const lines = src.replace(/\r/g, '').split('\n');
  const out = []; let i = 0; let section = '';
  const listStack = [];
  const closeLists = (depth = 0) => { while (listStack.length > depth) out.push(`</${listStack.pop()}>`); };
  while (i < lines.length) {
    const line = lines[i];
    if (/^```/.test(line)) { closeLists(); const buf = []; i++; while (i < lines.length && !/^```/.test(lines[i])) buf.push(esc(lines[i++])); i++; out.push(`<pre>${buf.join('\n')}</pre>`); continue; }
    if (/^\s*$/.test(line)) { closeLists(); i++; continue; }
    if (/^---+\s*$/.test(line)) { closeLists(); out.push('<hr>'); i++; continue; }
    if (/^>\s?/.test(line)) { closeLists(); let q = ''; while (i < lines.length && /^>/.test(lines[i])) q += ' ' + lines[i++].replace(/^>\s?/, ''); out.push(`<blockquote>${inline(q.trim())}</blockquote>`); continue; }
    const h = line.match(/^(#{1,4})\s+(.*)$/);
    if (h) {
      closeLists();
      const lvl = h[1].length; const text = h[2];
      if (lvl === 2) {
        if (section) out.push('</section>');
        const kind = /^don.t launch/i.test(text) ? 'red' : /^fix this week/i.test(text) ? 'week' : /^later/i.test(text) ? 'later' : /^score/i.test(text) ? 'score' : 'plain';
        section = kind; out.push(`<section class="s-${kind}">`);
      }
      out.push(`<h${lvl}>${inline(text)}</h${lvl}>`); i++; continue;
    }
    if (/^\|/.test(line)) {
      closeLists(); const rows = [];
      while (i < lines.length && /^\|/.test(lines[i])) rows.push(lines[i++]);
      const cells = (r) => r.replace(/^\||\|\s*$/g, '').split('|').map((c) => c.trim());
      const body = rows.filter((r) => !/^\|[\s:|-]+\|?\s*$/.test(r));
      out.push('<table>' + body.map((r, k) => `<tr>${cells(r).map((c) => k ? `<td>${inline(c)}</td>` : `<th>${inline(c)}</th>`).join('')}</tr>`).join('') + '</table>');
      continue;
    }
    const li = line.match(/^(\s*)([-*]|\d+\.)\s+(.*)$/);
    if (li) {
      const depth = Math.floor(li[1].length / 2) + 1; const tag = /\d/.test(li[2]) ? 'ol' : 'ul';
      if (listStack.length < depth) { while (listStack.length < depth) { out.push(`<${tag}>`); listStack.push(tag); } }
      else closeLists(depth);
      let text = li[3]; i++;
      while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !/^\s*([-*]|\d+\.)\s/.test(lines[i])) text += ' ' + lines[i++].trim();
      const paste = text.match(/^\*\*Paste this[^*]*\*\*\s*"?(.*?)"?\s*$/i);
      if (paste) out.push(`<li class="paste"><div class="pl mono">Paste this into your AI builder <button type="button" onclick="navigator.clipboard.writeText(this.parentNode.nextElementSibling.innerText);this.textContent='Copied'">Copy</button></div><div class="pt">${inline(paste[1])}</div></li>`);
      else out.push(`<li>${inline(text)}</li>`);
      continue;
    }
    closeLists();
    let para = line; i++;
    while (i < lines.length && /\S/.test(lines[i]) && !/^(#|\||```|\s*([-*]|\d+\.)\s|---)/.test(lines[i])) para += ' ' + lines[i++].trim();
    out.push(`<p>${inline(para)}</p>`);
  }
  closeLists(); if (section) out.push('</section>');
  return out.join('\n');
}

function reportHtml() {
  const heroHtml = `<div class="hero"><span class="n">${score}</span><div class="t"><div class="mono" style="font-size:12px;color:var(--mute)">out of 100</div><div class="gr">${(() => { const w = grade.replace(/[.:]\s*.*$/, '').split(' '); const l = w.pop(); return esc(w.join(' ')) + ' <span class="serif">' + esc(l) + '.</span>'; })()}</div></div></div>`;
  const body = mdToHtml(md || `# Last Look: ${site}\n\nNo report file found.`);
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Last Look report${site ? ': ' + esc(site) : ''}</title>${FONTS}<style>${BASE}
  body{font-size:17px;line-height:1.6}
  .wrap{max-width:760px;margin:0 auto;padding:56px 24px 96px}
  .mast{display:flex;justify-content:space-between;border-bottom:1.5px solid var(--ink);padding-bottom:12px;margin-bottom:40px;font-size:12px}
  .hero{display:flex;align-items:flex-end;gap:28px;margin-bottom:12px}
  .hero .n{font-family:Anton,Impact,sans-serif;font-size:140px;line-height:.82}
  .hero .t{padding-bottom:8px}
  .hero .gr{font-family:Anton,Impact,sans-serif;text-transform:uppercase;font-size:40px;line-height:1}
  .hero .gr .serif{font-family:'Instrument Serif',Georgia,serif;font-style:italic;text-transform:none;font-size:1.1em}
  h1{font-family:Anton,Impact,sans-serif;text-transform:uppercase;font-weight:400;font-size:44px;line-height:1.05;margin:0 0 6px}
  h2{font-family:Anton,Impact,sans-serif;text-transform:uppercase;font-weight:400;font-size:28px;letter-spacing:.01em;margin:56px 0 16px;padding-top:14px;border-top:1.5px solid var(--ink)}
  h3{font-size:19px;font-weight:600;line-height:1.35;margin:30px 0 10px}
  p{margin:0 0 14px} ul,ol{margin:0 0 16px 22px} li{margin:4px 0}
  .s-red h3{padding-left:14px;border-left:6px solid var(--lamp)}
  .s-red h2::before{content:'';display:inline-block;width:14px;height:14px;background:var(--lamp);margin-right:12px;vertical-align:4px}
  .s-score h2{display:none}
  .hero{margin:28px 0 8px}
  li.paste{list-style:none;margin:12px 0 12px -22px;border:1.5px solid var(--ink);background:#fff}
  li.paste .pl{display:flex;justify-content:space-between;align-items:center;font-size:11px;padding:8px 12px;border-bottom:1px solid var(--rule)}
  li.paste button{font:inherit;background:var(--ink);color:var(--paper);border:0;padding:5px 10px;cursor:pointer}
  li.paste .pt{padding:12px 14px;font-size:15px}
  @media print{li.paste button{display:none}}
  table{border-collapse:collapse;width:100%;margin:8px 0 20px;font-size:15px}
  th,td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--rule)} th{font-family:'JetBrains Mono',monospace;font-size:12px;text-transform:uppercase;letter-spacing:.05em;font-weight:500;border-bottom:1.5px solid var(--ink)}
  code{font-family:'JetBrains Mono',monospace;font-size:.86em;background:#ECE9E2;padding:1px 5px;word-break:break-word}
  pre{font-family:'JetBrains Mono',monospace;font-size:13px;background:var(--ink);color:var(--paper);padding:16px;overflow:auto;margin:0 0 16px}
  a{color:inherit;text-decoration-thickness:1px;text-underline-offset:3px}
  blockquote{background:var(--lamp);padding:16px 20px;margin:24px 0}
  hr{border:0;border-top:1.5px solid var(--ink);margin:56px 0 18px}
  hr ~ p{font-size:14px;color:var(--mute)}
  @media print{.wrap{padding:0}h2{break-after:avoid}h3{break-after:avoid}}
  </style></head><body><div class="wrap">
  <div class="mast mono"><span>Last Look</span><span>${esc(fmtDate)}</span></div>

  ${(() => { const k = body.indexOf('</p>', body.indexOf('</h1>')); return k > -1 ? body.slice(0, k + 4) + heroHtml + body.slice(k + 4) : heroHtml + body; })()}
  </div></body></html>`;
}

// ------------------------------------------------------------------ write
const written = [];
fs.writeFileSync(path.join(DIR, 'last-look-report.html'), reportHtml());
written.push('last-look-report.html');

let pw = null;
try { pw = await import('playwright'); } catch { try { const { createRequire } = await import('node:module'); pw = createRequire(DIR + '/')('playwright'); } catch { /* none */ } }
let browser = null;
if (pw) browser = await pw.chromium.launch().catch(() => pw.chromium.launch({ channel: 'chrome' })).catch(() => null);
if (browser) {
  for (const [w, h, name] of [[1080, 1350, 'last-look-card.png'], [1200, 630, 'last-look-card-wide.png']]) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    await page.setContent(cardHtml(w, h), { waitUntil: 'networkidle' }).catch(() => {});
    await page.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});
    await page.screenshot({ path: path.join(DIR, name) });
    await page.close();
    written.push(name);
  }
  await browser.close();
} else {
  fs.writeFileSync(path.join(DIR, 'last-look-card.html'), cardHtml(1080, 1350));
  written.push(`last-look-card.html (${pw ? 'the browser could not start, for example inside a sandbox' : 'Playwright is not installed'}, so no PNG: open it and take a screenshot, or rerun this outside the sandbox)`);
}
console.log(JSON.stringify({ written }, null, 2));
