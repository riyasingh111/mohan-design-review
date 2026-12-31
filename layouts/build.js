/* Builds the alternative home page layouts from the locked index.html.
   Run from anywhere:  node layouts/build.js
   index.html is only read, never written. Every feature, link, form and script comes from it,
   so when index.html changes, run this again and all five layouts pick the change up. */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const art = require('./art.js');
const story = require('./art-story.js');
const menu = require('./menu.js');
const V = 3;

/* ---- cut one element out of the source, from its opening tag to its matching close ---- */
function cutAt(html, start) {
  const tag = /^<([a-z0-9]+)/i.exec(html.slice(start))[1];
  const re = new RegExp('<' + tag + '\\b|</' + tag + '>', 'gi');
  re.lastIndex = start; let depth = 0, m;
  while ((m = re.exec(html))) {
    depth += m[0][1] === '/' ? -1 : 1;
    if (!depth) return html.slice(start, re.lastIndex);
  }
  throw new Error('Unclosed <' + tag + '>');
}
function cut(html, open) {
  const i = html.indexOf(open);
  if (i < 0) throw new Error('Not found in index.html: ' + open);
  return cutAt(html, i);
}
function cutAround(html, text, open) {
  const t = html.indexOf(text), i = html.lastIndexOf(open, t);
  if (t < 0 || i < 0) throw new Error('Not found in index.html: ' + text);
  return cutAt(html, i);
}

const rail = cut(src, '<div class="hx-rail"');
const mast = cut(src, '<header class="hx-mast">');
const mega = cut(src, '<nav class="megabar"');
const main = cut(src, '<main id="main"');
const foot = cut(src, '<footer class="hx-foot">');
const intro = cut(main, '<section class="hx-intro">');
const S = {
  banner: cut(main, '<section class="hx-banner"'),
  ticker: cut(main, '<div class="hx-ticker"'),
  quick: cut(main, '<nav class="hx-quick"'),
  stats: cut(main, '<section class="hx-stats"'),
  happening: cut(main, '<section class="band hx-sec" id="happening">'),
  memorial: cut(main, '<section class="band hx-memorial"'),
  card: cut(main, '<section class="band hx-sec hx-cc"'),
  ambassadors: cut(main, '<section class="band hx-sec hx-amb"'),
  news: cut(main, '<section class="band sky hx-sec hx-newsroom"'),
  centres: cut(main, '<section class="band sky hx-sec" id="centres">'),
  figures: cut(main, '<section class="band ink hx-sec hx-figsec"'),
  courses: cutAround(main, '<h2>Learn with us</h2>', '<section').replace('class="band hx-sec"', 'class="band hx-sec lx-courses"'),
  triomph: cut(main, '<div class="wrap hx-triomph">'),
  involve: cutAround(main, '<h2>Get involved</h2>', '<section').replace('class="band hx-sec"', 'class="band hx-sec lx-involve"'),
  supporters: cut(main, '<section class="band sky hx-sup')
};
const H = {
  find: cut(intro, '<form class="hx-find"') + '\n' + cut(intro, '<p class="hx-try">'),
  actions: cut(intro, '<div class="hx-actions">'),
  kicker: cut(intro, '<p class="kicker">')
};

/* ---- the five layouts ---- */
const L = [
  { n: 1, id: 'family-wall', name: 'Family wall', order: 'ticker memorial stats banner card happening figures ambassadors centres news courses triomph involve supporters' },
  { n: 2, id: 'eight-windows', name: 'Eight windows', order: 'stats figures card memorial banner ticker centres happening ambassadors news courses triomph involve supporters' },
  { n: 3, id: 'dinner-table', name: 'Dinner table', order: 'ticker card stats news banner ambassadors memorial happening courses centres figures involve triomph supporters' },
  { n: 4, id: 'one-line', name: 'One line', order: 'ticker figures memorial card stats banner ambassadors happening courses involve triomph centres news supporters',
    chapters: { figures: 'Someone is waiting', memorial: 'Someone said yes', card: 'Now it is your turn', ambassadors: 'Pass it on', happening: 'Meet us', courses: 'Learn', involve: 'Stand with us', centres: 'Find help near you', news: 'Keep up' } },
  { n: 5, id: 'living-tree', name: 'Living tree', order: 'banner ticker stats involve memorial ambassadors card happening courses centres figures news triomph supporters' },
  /* 6 keeps the standard top bars of index.html, the flow of One line, and all five themes in one story */
  { n: 6, id: 'our-story', name: 'Our story', order: 'ticker figures memorial stats card banner ambassadors happening courses involve triomph centres news supporters',
    chapters: { figures: 'Someone is waiting', memorial: 'Someone said yes', card: 'Now it is your turn', ambassadors: 'Pass it on', happening: 'See us at work', courses: 'Learn', involve: 'Stand with us', centres: 'Find help near you', news: 'Keep up' } }
];

/* every link, id, and control hook, counted, so nothing can go missing quietly */
function hooks(html) {
  const c = {};
  const body = html.slice(html.indexOf('<body'));
  for (const m of body.matchAll(/\s(href|id|src|for|data-[a-z-]+)="([^"]*)"/g)) {
    if (m[1] === 'data-chapter') continue;
    const k = m[1] + '=' + m[2]; c[k] = (c[k] || 0) + 1;
  }
  for (const m of body.matchAll(/\s(data-(?:open|close|hx|act|cal|sv|let|tick|start|easy|ribbon|help|proto|mft|replay|skip|splash)[a-z-]*)(?=[\s>])/g)) c[m[1]] = (c[m[1]] || 0) + 1;
  return c;
}

const want = hooks(src);
let bad = 0;
for (const l of L) {
  const file = `layout-${l.n}-${l.id}.html`;
  const self = s => s.replace(/href="index\.html"/g, `href="${file}"`);
  const list = l.order.split(' ');
  const lost = Object.keys(S).filter(k => k !== 'quick' && !list.includes(k));
  if (lost.length || new Set(list).size !== list.length) throw new Error(file + ' section list is wrong: ' + lost);
  const secs = list.map(k => {
    let h = S[k];
    if (l.chapters && l.chapters[k]) h = h.replace('<div class="wrap', `<p class="lx-chap" aria-hidden="true"><i></i>${l.chapters[k]}</p><div class="wrap`);
    if (l.n === 6 && story.tune[k]) h = story.tune[k](h);
    if (l.n === 6 && story.before[k]) h = story.before[k]() + '\n' + h;
    return h;
  }).join('\n\n');
  const hero = (l.n === 6 ? story.hero(H) : art[l.id](H)) + '\n' + S.quick;
  const mainOpen = '<main id="main" class="hx">\n';
  let head, body;
  if (l.n === 2) { head = rail + '\n' + mast; body = mainOpen + hero + '\n' + mega + '\n' + secs + '\n</main>'; }
  else if (l.n === 3) { head = rail + '\n<div class="lx-side">' + mast + '\n' + mega + '</div>'; body = mainOpen + hero + '\n' + secs + '\n</main>'; }
  else if (l.n === 4) {
    const btn = '<button type="button" class="lx-menu" aria-expanded="false" aria-controls="lx-mega"><span aria-hidden="true"><i></i><i></i></span><b>Menu</b></button>';
    head = rail + '\n' + mast.replace('<div class="wrap">', '<div class="wrap">' + btn) + '\n' + mega.replace('<nav class="megabar"', '<nav id="lx-mega" class="megabar"');
    body = mainOpen + hero + '\n' + secs + '\n</main>';
  } else { head = rail + '\n' + mast + '\n' + (l.n === 6 ? menu.bar(mega) : mega); body = mainOpen + hero + '\n' + secs + '\n</main>'; }

  let out = src;
  const swap = (a, b) => { if (!out.includes(a)) throw new Error('swap failed'); out = out.replace(a, () => b); };
  swap(rail, ''); swap(mega, ''); swap(mast, head); swap(main, body);
  if (l.n === 6) { const d = cut(src, '<div class="drawer m-only"'), k = cut(src, '<nav class="dock m-only"'); swap(d, menu.drawer(d)); swap(k, menu.dock(k)); }
  if (l.n === 5) swap(foot, art.hill() + foot);
  if (l.n === 2) swap(foot, art.roofs() + foot);
  out = self(out)
    .replace('<body class="hx-home">', `<body class="hx-home lx lx-${l.id}">`)
    .replace('<link rel="icon"', `<link rel="stylesheet" href="layouts/shared.css?v=${V}"><link rel="stylesheet" href="layouts/${l.n}-${l.id}.css?v=${l.n === 6 ? 6 : V}">\n<meta name="robots" content="noindex">\n<link rel="icon"`)
    .replace(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^>]+>/, m => l.n === 6 ? '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alegreya+Sans:wght@400;500;700;800&family=Eczar:wght@500;600;700&display=swap">' : m)
    .replace('</body>', `<script src="layouts/layouts.js?v=${V}" defer></script>${l.n === 6 ? '<script src="layouts/story.js?v=14" defer></script><script src="layouts/story-games.js?v=7" defer></script>' : ''}\n</body>`);
  /* the name in full, as the Foundation gave it for this design; index.html still carries the old one */
  if (l.n === 6) out = out.replace(/Multi Organ Harvesting Aid Network/g, 'Multi Organ Hope and Advocacy Network');
  fs.writeFileSync(path.join(root, file), out);

  const got = hooks(out.split(`href="${file}"`).join('href="index.html"'));
  const miss = Object.keys(want).filter(k => (got[k] || 0) < want[k] && !(l.n === 6 && menu.agreed.includes(k)));
  const ids = [...out.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
  const srcIds = [...src.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  const newDup = dup.filter(x => srcIds.filter(y => y === x).length < 2);
  if (miss.length || newDup.length) bad++;
  console.log(`${file}  ${Object.keys(want).length} hooks checked, missing ${miss.length}, new duplicate ids ${newDup.length}`, miss.slice(0, 8), newDup);
}
if (bad) process.exit(1);
