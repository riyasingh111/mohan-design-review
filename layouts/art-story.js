/* Layout 6, "Our story": one line that never leaves the screen and becomes each of the five themes in turn.
   Used by build.js only. All drawings share one 1600 x 620 canvas; the pictures live in x 760 to 1560,
   so a phone simply shows that part of the canvas. */
const base = require('./art.js');
const PH = 'https://www.mohanfoundation.org/donor-memorial/images/';
const none = { find: '', actions: '', kicker: '' };
const take = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('art: ' + a); return s.slice(i + a.length, j); };

/* ---------- the pictures ---------- */
/* one normal heartbeat as an ECG draws it: P wave, PR segment, sharp QRS, ST segment, T wave */
const n1 = x => +x.toFixed(1);
const beat = a => { const p = (...v) => v.map(x => n1(x * a)).join(' '); return `h${n1(.3 * a)}c${p(.08, 0, .1, -.16, .2, -.16)}s${p(.12, .16, .2, .16)}h${n1(.14 * a)}l${p(.05, .13)}l${p(.11, -1.63)}l${p(.12, 1.86)}l${p(.08, -.36)}h${n1(.2 * a)}c${p(.14, 0, .18, -.34, .36, -.34)}s${p(.2, .34, .34, .34)}h${n1(.25 * a)}`; };
exports.beat = beat;
/* the whole life of the line: healthy beats, then a flutter that weakens and slows, then flat. Peaks are noted so each beep lands on one */
const life = (x0, n, a, gap, flat) => {
  let d = 'M' + n1(x0) + ' 520', x = x0; const r = [], f = [], wob = [.8, .55, 1.1, .9, .5, .74, 1.15, .42, .95, .66, .36, 1, .7], wid = [1, 1.5, .8, 1.25, .9, 1.7, 1.05, .75, 1.4, 1, 1.6];
  for (let i = 0; i < n; i++) { r.push(n1(x + a)); d += beat(a) + 'h' + gap; x += 2.35 * a + gap; }
  const x1 = x, span = flat - x1; let up = -1, i = 0;
  while (flat - x > 9) { const p = (x - x1) / span, w = Math.min(flat - x, (6.5 + 13 * p * p) * wid[i % 11]), h = a * (up < 0 ? 1.2 : .78) * Math.pow(1 - p, 1.1) * wob[i % 13] + 1; d += 'q' + n1(w / 2) + ' ' + n1(up * 2 * h) + ' ' + n1(w) + ' 0'; if (up < 0) f.push([n1(x + w / 2), n1(1 - p)]); x += w; up = -up; i++; }
  return { d: d + 'H1120', x: [n1(x0), n1(x1), n1(flat), 1120], r, f };
};
const LIFE = { big: life(-6, 5, 36, 40, 876), small: life(-110, 5, 56, 36, 965) };
const eight = () => `<defs><pattern id="st-mm" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0v10" fill="none" stroke="#E58A90" stroke-width=".7"/></pattern><pattern id="st-cm" width="50" height="50" patternUnits="userSpaceOnUse"><rect width="50" height="50" fill="url(#st-mm)"/><path d="M50 0H0v50" fill="none" stroke="#D9646C" stroke-width="1.5"/></pattern><linearGradient id="st-fade"><stop offset="0" stop-color="#000"/><stop offset=".45" stop-color="#fff"/></linearGradient><mask id="st-side"><rect x="560" width="1080" height="620" fill="url(#st-fade)"/></mask><linearGradient id="st-ecg" gradientUnits="userSpaceOnUse" x1="0" x2="1600" y1="0" y2="0"><stop class="live" offset=".597"/><stop class="gone" offset=".602"/></linearGradient></defs><rect class="s-paper" x="560" width="1080" height="620" fill="url(#st-cm)" mask="url(#st-side)"/>` +
  Array.from({ length: 8 }, (_, i) => {
    const y = 66 + i * 68, d = `M1120 520C1190 520 1170 ${y} 1236 ${y}h${2 + (i * 29) % 46}` + beat(33).repeat(5) + 'H1720';
    return `<path class="s-eight" pathLength="1" style="--k:${i}" d="${d}"/><path class="s-live" pathLength="1" style="--k:${i}" d="${d}"/>`;
  }).join('') + '<defs><radialGradient id="st-glow"><stop offset="0" stop-color="#FFF6DC"/><stop offset=".28" stop-color="#F9CF6B" stop-opacity=".85"/><stop offset="1" stop-color="#F6B02C" stop-opacity="0"/></radialGradient></defs><circle class="s-node" cx="1120" cy="520" r="11"/><g class="s-soul" display="none"></g>';

const homes = () => {
  const names = ['Heart', 'Left lung', 'Right lung', 'Liver', 'Left kidney', 'Right kidney', 'Pancreas', 'Intestine'];
  const w = [...base['eight-windows'](none).matchAll(/<svg viewBox="0 0 100 100"[^>]*>([\s\S]*?)<\/svg>/g)].map(m => m[1]);
  if (w.length !== 8) throw new Error('art: windows');
  let stars = '', seed = 11; const r = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 40; i++) stars += `<circle cx="${(r() * 1600).toFixed(0)}" cy="${(r() * 330).toFixed(0)}" r="${(.8 + r() * 1.5).toFixed(1)}"/>`;
  return `<g fill="#fff" opacity=".5">${stars}</g><path d="M830 575V90h70V50h70v40h560v485z" fill="#1A4470"/>` + w.map((g, i) => {
    const x = 872 + (i % 4) * 162, y = 128 + (i > 3 ? 212 : 0);
    return `<g class="s-win" style="--k:${i}"><svg x="${x}" y="${y}" width="130" height="138" viewBox="0 0 100 100" preserveAspectRatio="none">${g}</svg><path d="M${x - 5} ${y + 138}h140v8H${x - 5}z" fill="#EAF1F8"/><text x="${x + 65}" y="${y + 174}">${names[i]}</text></g>`;
  }).join('');
};

const donors = [[6, 'Mrs. Krishna', 'Chakraborti', 'radCD16A'], [10, 'Mr. Ravindra', 'Kumar Mehrotra', 'radD49BE'], [2, 'Mrs. Jacinta', 'Joseph Dabre', 'rad53675'], [7, 'Mr. Ratan', 'Acharjee', 'rad19A64'], [12, 'Shri Sardar', 'Joginder Singh', 'rad098F9']];
const wall = () => donors.map(([i, a, b, f], k) => {
  const top = k < 3, cx = top ? 905 + k * 250 : 1030 + (k - 3) * 250, y = top ? 100 : 350, w = top ? 172 : 148, h = top ? 194 : 166, x = cx - w / 2, e = '#6B4E2E';
  return `<g class="s-frame" style="--k:${k};transform-origin:${cx}px 24px" role="button" tabindex="0" data-lx-donor="${i}" aria-label="Read about ${a} ${b}"><rect x="${x + 5}" y="${y + 8}" width="${w}" height="${h}" rx="3" fill="#7A5316" opacity=".22"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${e}"/><rect x="${x + 9}" y="${y + 9}" width="${w - 18}" height="${h - 18}" fill="#FFFDF7"/><rect x="${x + 18}" y="${y + 18}" width="${w - 36}" height="${h - 36}" fill="#EAF1F8"/><image href="${PH}${f}.jpg" x="${x + 18}" y="${y + 18}" width="${w - 36}" height="${h - 36}" preserveAspectRatio="xMidYMin slice"/><text x="${cx}" y="${y + h + 24}">${a}<tspan x="${cx}" dy="22">${b}</tspan></text></g>`;
}).join('');

const tree = () => {
  let t = take(base['living-tree'](none), 'swing below">', '</svg>');
  const lamps = [];
  t = t.replace(/<path d="M-2600[^>]*\/>/g, '')
    .replace(/<g class="lx-lamp"[\s\S]*?<\/g>/g, m => { lamps.push(m.replace(/d="M(\d+) (\d+)v(\d+)"/, (_, x, y, v) => `d="M${x} ${y - 170}v${+v + 170}"`)); return ''; })
    .replace('M560 330L548 612M610 330L598 612', 'M561 296L548 612M611 296L598 612');
  if (lamps.length !== 8) throw new Error('art: lamps');
  /* a pair is two lives, so each one says which side it is */
  [[1, 'Left', 'lung'], [2, 'Right', 'lung'], [4, 'Left', 'kidney'], [5, 'Right', 'kidney']].forEach(([i, a, b]) => { const was = lamps[i]; lamps[i] = was.replace(/<text x="(\d+)" y="(\d+)">[^<]*<\/text>/, (_, x, y) => `<text x="${x}" y="${y}">${a}<tspan x="${x}" dy="23">${b}</tspan></text>`); if (lamps[i] === was) throw new Error('art: lamp label'); });
  lamps[3] = `<g transform="translate(24)">${lamps[3]}</g>`; lamps[7] = `<g transform="translate(0 20)">${lamps[7]}</g>`; lamps[5] = `<g transform="translate(6 -26)">${lamps[5]}</g>`;
  /* the lamps hang behind the leaves, so every string comes out of the tree */
  const at = t.lastIndexOf('<', t.indexOf('#17633F'));
  t = (t.slice(0, at) + lamps.join('') + t.slice(at)).replace(/class="lx-/g, 'class="s-');
  return `<path d="M-1200 575H-20C300 575 620 560 860 540s500-20 780 10h500v100H-1200z" fill="#1E7B4F"/><g class="s-grow"><g transform="translate(770 58) scale(.7)">${t}</g></g>`;
};

const table = id => {
  let t = take(base['dinner-table'](none), 'under a warm lamp">', '</svg>');
  t = t.replace(/<g transform="translate\((?:176 -20|-116 -18)\)">[\s\S]*?<\/g>/g, '').replace(/<g fill="#F2C14E" opacity="\.9">[\s\S]*?<\/g>/, '').replace(/lxg/g, id)
    .replace(/<path d="M-600 374h2100[^>]*\/>/, `<path d="M-20 374h1500v24H-20z" fill="#FBF2F2"/><path d="M-20 398h1500v260H-20z" fill="#8A5A2E"/><path d="M-20 398h1500v12H-20z" fill="#6B4320"/><g fill="#F2C14E">${Array.from({ length: 21 }, (_, i) => `<path d="M${10 + i * 70} 470l12-14 12 14-12 14z"/>`).join('')}</g>`)
    .replace(/<path d="M-600[^>]*\/>/g, '');
  const say = (k, x, y, w, lines, tip) => { const c = k === 2 ? '#EAF1F8' : k === 3 ? '#F2C14E' : '#fff'; return `<g class="s-say s-say${k}"><path d="M${tip} ${y + 84}l14 30 16-30z" fill="${c}"/><rect x="${x}" y="${y}" width="${w}" height="86" rx="18" fill="${c}"/><text x="${x + 20}" y="${y + 36}">${lines.map((l, i) => `<tspan x="${x + 20}" dy="${i ? 31 : 0}">${l}</tspan>`).join('')}</text></g>`; };
  /* all three lines stay on screen, one under the other, so nobody misses the first one */
  return `<g transform="translate(742 108) scale(.9)">${t}</g><path d="M1145 0h4v110h-4z" fill="#0B2139"/>` +
    say(1, 772, 14, 280, ['Appa, I want to be', 'an organ donor.'], 850) + say(3, 772, 116, 280, ['So that you know', 'my answer.'], 890) + say(2, 1206, 66, 304, ['Why are you talking', 'about this at dinner?'], 1376);
};

/* ---------- the one line, as it is drawn in each theme ---------- */
const lines = [
  LIFE.big.d,
  'M-20 575H830V90H900V50H970V90H1530V575H1640',
  'M-20 24H905L825 102H985L905 24H1030V352V24H1155L1075 102H1235L1155 24H1280V352V24H1405L1325 102H1485L1405 24H1640',
  'M-20 594C300 594 620 580 860 560C1040 548 1340 542 1640 572',
  'M-20 575H724V445H1640'
];
const A = [eight, homes, wall, tree, () => table('sg0')];
const TELL = 'https://wa.me/?text=' + encodeURIComponent('I have decided to be an organ donor. If that day ever comes, please say yes for me.\n\nYou can read about it and pledge too, at MOHAN Foundation: https://www.mohanfoundation.org/');
const cta = l => `<p class="st-cta">${l.map(([h, t, c]) => `<a class="st-go${c ? ' ' + c : ''}" href="${h}"${/^http/.test(h) ? ' target="_blank" rel="noopener"' : ''}>${t}</a>`).join('')}</p>`;
const T = [
  ['line', 'A goodbye', 'A goodbye can be someone’s beginning.', 'One donor can save up to eight lives. A father back at work, a child back at school.', [['donorcard.html', 'Pledge your organs', ''], [TELL, 'Tell my family', 'o']]],
  ['homes', 'Eight homes', 'One yes, and eight homes stay lit.', 'A heart, two lungs, a liver, two kidneys, a pancreas and an intestine. One family’s decision can reach eight others.', [['#figures', 'See who is waiting', ''], ['donorcard.html', 'Pledge organs', 'g']]],
  ['wall', 'Remembered', 'Someone’s mother. Always someone’s family.', 'In their hardest hour, these families said yes. Tap a frame to read their story.', [['#memorial', 'Meet the donors', ''], ['donorcard.html', 'Pledge organs', 'g']]],
  ['tree', 'Still growing', 'What you leave behind can keep growing.', 'Each lamp is a life one donor can save. The people below may never know who planted it.', [['help.html', 'Donate funds', ''], ['donorcard.html', 'Pledge organs', 'g']]],
  ['table', 'Tonight', 'The kindest conversation you can have.', 'Tell your family tonight. One day, they will be asked.', [['#lx-talk', 'Start the talk', ''], ['donorcard.html', 'Pledge organs', 'g']]]
];

exports.hero = H => `<!-- Hero: our story. The line changes shape, the theme arrives around it. -->
<section class="hx-intro lx-hero" aria-label="Our story in five pictures">
<div class="st-stage" data-s="0">
  <svg class="st-art" viewBox="0 0 1600 620" preserveAspectRatio="xMaxYMax slice">
    ${A.map((f, i) => `<g class="st-pic p-${T[i][0]}${i ? '' : ' on'}"${i === 2 ? '' : ' aria-hidden="true"'}>${f()}</g>`).join('\n    ')}
    <path class="st-line" d="${lines[0]}" data-shapes="${lines.join('|')}" data-small="${LIFE.small.d}" data-still="${life(748, 1, 50, 6, 1010).d}" data-ecg='${JSON.stringify({ big: { x: LIFE.big.x, r: LIFE.big.r, f: LIFE.big.f }, small: { x: LIFE.small.x, r: LIFE.small.r, f: LIFE.small.f } })}' pathLength="1" aria-hidden="true"/>
  </svg>
  <div class="wrap st-copy">${T.map((t, i) => `
    <div class="st-say${i ? '' : ' on'}"><p class="kicker">Multi Organ Hope and Advocacy Network · since 1997</p><${i ? 'h2' : 'h1'} class="st-h">${t[2]}</${i ? 'h2' : 'h1'}><p class="lx-lede">${t[3]}</p>${cta(t[4])}</div>`).join('')}
  </div>
</div>
<button type="button" class="st-hear" aria-pressed="false" aria-label="Turn on the heartbeat sound" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9.500h4L12 5v14l-5-4.500H3z" fill="currentColor"/><path class="w" d="M15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path class="q" d="M16 9.500l5 5M21 9.500l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span>Sound</span></button>
<div class="wrap st-steps"><button type="button" class="st-pause" aria-pressed="false" aria-label="Pause the story"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="a" d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/><path class="b" d="M8 5l11 7-11 7z" fill="currentColor"/></svg></button>
  <ol>${T.map((t, i) => `<li><button type="button" data-st="${i}"${i ? '' : ' aria-current="true"'}><i></i><span>${t[1]}</span></button></li>`).join('')}</ol></div>
<div class="wrap lx-under"><div class="lx-findbox">${H.find}</div>${H.actions}</div>
</section>`;

/* ---------- small things on the page that open a game ---------- */
const TOY = {
  road: ['Green corridor', 'Lead the ambulance through', '<path d="M2 66h116" stroke="#8FA3B8" stroke-width="3" stroke-dasharray="10 8"/><g transform="translate(-2 24) scale(.62)"><path d="M8 24a6 6 0 0 1 6-6h56v36H8z" fill="#fff" stroke="#0E2A47" stroke-width="4"/><path d="M70 28h18l18 14v12H70z" fill="#EAF1F8" stroke="#0E2A47" stroke-width="4" stroke-linejoin="round"/><path d="M8 40h62v6H8z" fill="#C1272D"/><path d="M38 38s-9-6-9-11a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 5-9 11-9 11z" fill="#C1272D"/><path class="t-siren" d="M56 9h12v9H56z" fill="#C1272D"/><circle cx="28" cy="55" r="10" fill="#0E2A47"/><circle cx="28" cy="55" r="3" fill="#fff"/><circle cx="88" cy="55" r="10" fill="#0E2A47"/><circle cx="88" cy="55" r="3" fill="#fff"/></g><path d="M73 45h7l6-10h17l7 10h6v12H73z" fill="#fff" stroke="#0E2A47" stroke-width="2.500" stroke-linejoin="round"/><path d="M74 48h41v5H74z" fill="#1F5C99"/><path d="M83 45l4-7h6v7zM96 45v-7h5l5 7z" fill="#1F5C99"/><path class="t-siren" d="M90 30h9v5h-9z" fill="#C1272D"/><circle cx="83" cy="58" r="6" fill="#0E2A47"/><circle cx="106" cy="58" r="6" fill="#0E2A47"/><circle cx="83" cy="58" r="2" fill="#fff"/><circle cx="106" cy="58" r="2" fill="#fff"/>'],
  talk: ['The dinner talk', 'Can you win them over?', '<path d="M22 26h58v22a18 18 0 0 1-18 18H40a18 18 0 0 1-18-18z" fill="#F2C14E"/><path d="M80 32h8a9 9 0 0 1 0 18h-9" fill="none" stroke="#F2C14E" stroke-width="6"/><path d="M12 68h80" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M22 26h58v8H22z" fill="#9A5B1F"/><g class="t-steam" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M40 20c-5-6 5-8 0-15M58 20c-5-6 5-8 0-15"/></g>'],
  kite: ['Cut the myths', 'Let only the true kites fly', '<g class="t-kite"><path d="M60 4l28 26-28 34-28-34z" fill="#C1272D"/><path d="M60 4l28 26H32z" fill="#F2C14E"/><path d="M60 4v60M32 30h56" stroke="#fff" stroke-width="2"/><path d="M60 64c-14 6 8 8-4 14" fill="none" stroke="#1F5C99" stroke-width="3" stroke-linecap="round"/></g>'],
  line: ['One line, eight homes', 'Join them without lifting', '<path d="M8 66c18 6 30-4 40-8" fill="none" stroke="#C1272D" stroke-width="4" stroke-linecap="round"/><g class="t-ball"><circle cx="72" cy="42" r="28" fill="#C1272D"/><g fill="none" stroke="#fff" stroke-width="2.4" opacity=".75"><path d="M48 30c18-8 36-4 50 12M45 42c20-8 36 0 46 18M58 18c18 2 34 14 40 30M52 58c12-10 26-10 34 2"/></g></g>']
};
TOY.eyes = ['Cloudy eyes', 'See this page as they do', '<path d="M8 40C30 8 90 8 112 40 90 72 30 72 8 40z" fill="#fff" stroke="#0E2A47" stroke-width="3" stroke-linejoin="round"/><circle cx="60" cy="40" r="21" fill="#9A5B1F"/><circle cx="60" cy="40" r="10" fill="#0E2A47"/><circle class="t-cloud" cx="60" cy="40" r="22" fill="#EAF1F8" opacity=".85"/>'];
const toy = k => `<button type="button" class="st-toy t-${k}" data-game="${k}"><svg viewBox="0 0 120 80" aria-hidden="true">${TOY[k][2]}</svg><span><b>${TOY[k][0]}</b><small>${TOY[k][1]}</small><em>Play, 1 minute</em></span></button>`;

/* ---------- the themes come back as you scroll ---------- */
const moment = (id, cls, art, h, p, l, extra) => `<section class="st-moment p-${cls}"${id ? ` id="${id}"` : ''}><div class="wrap"><div><h2>${h}</h2><p>${p}</p>${cta(l)}${extra || ''}</div></div><svg class="st-art" viewBox="760 0 800 620" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><g class="st-pic p-${cls}">${art}</g></svg></section>`;
exports.before = {
  memorial: () => moment('', 'homes', homes(), 'Then one family says yes.', 'Somewhere across the city, the lights come back on, one home at a time.', [['#memorial', 'Meet the families who said yes', ''], ['donorcard.html', 'Pledge organs', 'g']]),
  card: () => moment('lx-talk', 'table', table('sg1'), 'It can start at your table.', 'Say it once, in your own words. Your family will remember it when it matters.', [['faqs.html', 'Answers to their questions', ''], ['donorcard.html', 'Pledge organs', 'g']], toy('talk')),
  involve: () => moment('lx-grow', 'tree', tree(), 'Every hand helps it grow.', 'Pledge, give, volunteer, or simply tell one more person.', [['donorcard.html', 'Pledge organs', 'g'], ['help.html', 'Donate funds', ''], ['volunteer.html', 'Volunteer', 'b']])
};

/* the same face twice: once through a cloudy cornea, once clear. A clear spot wanders over it, or follows the visitor. */
const face = `<g id="st-face"><path d="M0 0h800v620H0z" fill="#BFE0F2"/><circle cx="655" cy="120" r="54" fill="#F2C14E"/><path d="M0 430c150-70 290-60 420-20s260 30 380-20v230H0z" fill="#3F9A6B"/><path d="M0 500c180-50 360-40 800 10v110H0z" fill="#1E7B4F"/><path d="M52 300h170v180H52z" fill="#F6E3BC"/><path d="M34 304l103-82 103 82z" fill="#C1272D"/><path d="M116 390h44v90h-44z" fill="#0E2A47"/><path d="M168 336h34v34h-34zM72 336h34v34H72z" fill="#1F5C99"/><path d="M640 246l46 44-46 58-46-58z" fill="#C1272D"/><path d="M640 246l46 44h-92z" fill="#F2C14E"/><path d="M640 348c-24 40 20 60-30 130" fill="none" stroke="#0E2A47" stroke-width="3"/><path d="M278 300c0-124 56-178 128-178s130 54 130 178c0 78 18 142 34 192H246c18-52 32-114 32-192z" fill="#14233A"/><path d="M362 390h90v110h-90z" fill="#9C5E3B"/><path d="M202 620c4-104 74-142 160-150 14 32 76 32 90 0 88 8 154 46 160 150z" fill="#C1272D"/><path d="M452 470c-50 60-140 100-212 150h132c50-40 110-80 136-136z" fill="#F2C14E"/><path d="M314 292c0-86 38-124 93-124s93 38 93 124c0 78-42 134-93 134s-93-56-93-134z" fill="#B97850"/><path d="M308 290c4-92 44-136 99-136s96 44 100 136c-24-46-60-78-100-104-40 26-76 58-99 104z" fill="#14233A"/><circle cx="407" cy="240" r="8" fill="#C1272D"/><path d="M344 270c10-9 28-9 38 0M432 270c10-9 28-9 38 0" fill="none" stroke="#14233A" stroke-width="6" stroke-linecap="round"/><path d="M346 296c9-11 27-11 36 0-9 9-27 9-36 0zM432 296c9-11 27-11 36 0-9 9-27 9-36 0z" fill="#fff"/><circle cx="364" cy="295" r="8" fill="#14233A"/><circle cx="450" cy="295" r="8" fill="#14233A"/><path d="M408 300c-3 18-12 28-2 32h10" fill="none" stroke="#8A4F30" stroke-width="4" stroke-linecap="round"/><path d="M366 360c22 26 60 26 82 0-22 6-60 6-82 0z" fill="#fff" stroke="#8E1C22" stroke-width="5" stroke-linejoin="round"/><circle cx="312" cy="330" r="9" fill="#F2C14E"/><circle cx="502" cy="330" r="9" fill="#F2C14E"/></g>`;
exports.before.centres = () => `<section class="st-moment p-eyes" id="lx-eyes"><div class="wrap"><div><h2>Could you find her face?</h2><p>The cornea is the clear front of the eye. When it clouds over, even a face you love can become only a shape. Move over the picture to clear it.</p><p class="st-cta"><button type="button" class="st-go b" data-game="eyes">Make this whole page cloudy</button><a class="st-go g" href="donorcard.html">Pledge eyes and organs</a></p></div></div><div class="st-eye" aria-hidden="true"><div class="st-pic p-eyes"><svg class="cloudy" viewBox="0 0 800 620" preserveAspectRatio="xMidYMid slice">${face}</svg><svg class="clear" viewBox="0 0 800 620" preserveAspectRatio="xMidYMid slice"><use href="#st-face"/></svg></div></div></section>`;

/* ---------- small changes inside the standard sections ---------- */
const inWrap = (h, x) => { const i = h.lastIndexOf('</div></section>'); if (i < 0) throw new Error('art: wrap'); return h.slice(0, i) + x + h.slice(i); };
const after = (h, x) => { const i = h.lastIndexOf('</section>'); return h.slice(0, i) + x + h.slice(i); };
const ask = (t, l) => `<div class="st-ask"><p>${t}</p>${cta(l)}</div>`;
const must = (h, a, b) => { if (!h.includes(a)) throw new Error('art: ' + a); return h.replace(a, () => b); };
exports.tune = {
  figures: h => after(inWrap(h.replace(/<div class="hx-stc"><b data-count="(\d+)">/g, (m, n) => m.replace('"><b', `" style="--v:${(n / Math.max(...[...h.matchAll(/hx-stc"><b data-count="(\d+)"/g)].map(x => +x[1])) * 100).toFixed(1)}%"><b`)), '<div class="st-mf"><h3>Myth or fact?</h3><p>Quick questions, honest answers. <a href="faqs.html">Read the facts</a></p></div>'), toy('road')),
  card: h => after(h, toy('eyes')),
  ambassadors: h => after(must(must(h, '<p>Train online', '<p class="st-one">You can become one among us.</p><p>Train online'), '>Become one</a>', '>Become an ambassador</a>'), toy('kite')),
  happening: h => inWrap(h, '<div class="st-org"><p><b>Want to organise an activity?</b> Tell us the place, and we will help you plan it.</p><button type="button" class="st-go g" data-organise><svg aria-hidden="true"><use href="#i-wa"/></svg>Plan it on WhatsApp</button></div>' + ask('<b>Every face in these photos started with one conversation.</b> You can become one among us.', [['organ-donation-ambassador.html', 'Become an ambassador', ''], ['donorcard.html', 'Pledge organs', 'g'], ['volunteer.html', 'Volunteer', 'b']])),
  courses: h => after(inWrap(h.replace(/(<a href="https:\/\/el\.[^>]*>)([\s\S]*?)<\/a>/g, '$1<span class="nb">$2</span></a>'), ask('<b>You do not need a course to save a life.</b> You need two minutes and one honest talk.', [['donorcard.html', 'Pledge organs', 'g']])), toy('line')),
  centres: h => inWrap(must(h, 'Search a state or organ, or tap the map. See where transplants happen, which body coordinates them, and our team nearby.', 'Pick a state to see what is done there and who to call.'), ask('<b>Every one of these centres is waiting for someone to say yes.</b>', [['donorcard.html', 'Pledge my organs', 'g'], [TELL, 'Tell my family', 'o']])),
  news: h => inWrap(h, ask('<b>The next good story could begin with you.</b>', [['donorcard.html', 'Pledge my organs', 'g']]))
};
