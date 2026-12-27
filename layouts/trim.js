/* Makes one light stylesheet for layout 6: only the rules its page and scripts can use.
   Run after build.js:  node layouts/trim.js
   Edit the readable files (css/*.css, layouts/shared.css, layouts/6-our-story.css), never the .min.css. */
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const root = path.join(__dirname, '..'), page = path.join(root, 'layout-6-our-story.html');
const OUT = 'layouts/6-our-story.min.css';
let html = fs.readFileSync(page, 'utf8');
const links = [...html.matchAll(/<link rel="stylesheet" href="((?:css|layouts)\/[^"?]+)(?:\?[^"]*)?"(?: media="([^"]+)")?>/g)];
if (links.some(l => l[1] === OUT) || !links.length) throw new Error('run build.js first');
const scripts = [...html.matchAll(/<script[^>]*src="((?:js|layouts)\/[^"?]+)/g)].map(m => m[1]).filter(s => !/search-index|kb\.js/.test(s));
const words = new Set((html + scripts.map(s => fs.readFileSync(path.join(root, s), 'utf8')).join('\n')).match(/[A-Za-z_][\w-]*/g));

function parse(s) { /* -> [{ head, body | kids }] */
  const out = []; let i = 0;
  const skip = c => { const q = c; i++; while (i < s.length && s[i] !== q) { if (s[i] === '\\') i++; i++; } i++; };
  while (i < s.length) {
    const st = i; let p = 0;
    while (i < s.length && !(p === 0 && (s[i] === '{' || s[i] === ';' || s[i] === '}'))) { if (s[i] === '"' || s[i] === "'") { skip(s[i]); continue; } if (s[i] === '(') p++; if (s[i] === ')') p--; i++; }
    const head = s.slice(st, i).trim(); if (i >= s.length) { if (head) throw new Error('css: loose text ' + head.slice(0, 60)); break; }
    if (s[i] === ';') { if (head) out.push({ head: head + ';' }); i++; continue; }
    if (s[i] === '}') throw new Error('css: extra } after ' + JSON.stringify(out[out.length - 1]).slice(0, 120));
    i++; const b = i; let d = 1;
    while (i < s.length && d) { if (s[i] === '"' || s[i] === "'") { skip(s[i]); continue; } if (s[i] === '{') d++; if (s[i] === '}') d--; i++; }
    const body = s.slice(b, i - 1);
    out.push(/^@(media|supports)/.test(head) ? { head, kids: parse(body) } : { head, body: body.trim() });
  }
  return out;
}
function split(s) { const o = []; let d = 0, q = '', c = ''; for (const ch of s) { if (q) { if (ch === q) q = ''; } else if (ch === '"' || ch === "'") q = ch; else if ('(['.includes(ch)) d++; else if (')]'.includes(ch)) d--; if (ch === ',' && !d && !q) { o.push(c.trim()); c = ''; } else c += ch; } if (c.trim()) o.push(c.trim()); return o; }
const gone = new Set();
function live(sel) {
  let m;
  while ((m = /:(not|is|where|has)\(/.exec(sel))) {
    let d = 1, j = m.index + m[0].length; const st = j; while (d) { if (sel[j] === '(') d++; if (sel[j] === ')') d--; j++; }
    if (m[1] !== 'not' && !split(sel.slice(st, j - 1)).some(live)) return false;
    sel = sel.slice(0, m.index) + sel.slice(j);
  }
  for (const [, c] of sel.replace(/\[[^\]]*\]/g, '').matchAll(/[.#]([A-Za-z_][\w-]*)/g)) if (!words.has(c)) { gone.add(c); return false; }
  return true;
}
const small = s => s.replace(/\s+/g, ' ');
const tidy = b => small(b).replace(/\s*;\s*/g, ';').replace(/;$/, '').replace(/^\s+|\s+$/g, '');
function write(rules) {
  return rules.map(r => {
    if (r.kids) { const k = write(r.kids); return k && small(r.head) + '{' + k + '}'; }
    if (r.body === undefined) return r.head;
    if (r.head[0] === '@') return small(r.head) + '{' + tidy(r.body) + '}';
    const keep = split(r.head).filter(live); return keep.length && r.body ? keep.map(small).join(',') + '{' + tidy(r.body) + '}' : '';
  }).join('');
}
let before = '', css = '';
for (const [, f, media] of links) {
  const raw = fs.readFileSync(path.join(root, f), 'utf8').replace(/^\uFEFF/, ''); before += raw;
  if (/url\((?!["']?(data:|https?:|\.\.\/|#|%23))/.test(raw)) throw new Error(f + ' has a link that would break when moved');
  const c = write(parse(raw.replace(/\/\*[\s\S]*?\*\//g, ''))); css += media ? `@media ${media}{${c}}` : c;
}
css = css.replace(/@keyframes ([\w-]+)\{((?:[^{}]|\{[^{}]*\})*)\}/g, (m, n) => new RegExp('[:\\s,]' + n + '(?![\\w-])').test(css.replace(/@keyframes [\w-]+/g, '')) ? m : '');
fs.writeFileSync(path.join(root, OUT), css);
const v = require('crypto').createHash('md5').update(css).digest('hex').slice(0, 6);
links.forEach((l, i) => { html = html.replace(l[0], i ? '' : `<link rel="stylesheet" href="${OUT}?v=${v}">`); });
fs.writeFileSync(page, html);
const kb = s => Math.round(Buffer.byteLength(s) / 1024) + ' KB', z = s => Math.round(zlib.gzipSync(s).length / 1024) + ' KB';
console.log(`css ${links.length} files, ${kb(before)} (${z(before)} sent) -> 1 file, ${kb(css)} (${z(css)} sent)`);
if (process.argv[2] === 'list') console.log([...gone].filter(x => !/^lx-/.test(x)).sort().join(' '));
