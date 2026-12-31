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

/* eight different gifts, none twice: six organs, and two tissues (cornea and skin) */
const GIFTS = ['Heart', 'Lung', 'Liver', 'Kidney', 'Pancreas', 'Intestine', 'Cornea', 'Skin'];
const homes = () => {
  const names = GIFTS;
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

/* the gifts, drawn small enough to hold (24 x 24) */
const ORGAN = [
  '<path d="M12 21s-8-5-9.600-10C1.200 7.500 3.500 4.500 6.800 4.500c2.300 0 4.200 1.300 5.200 3.200 1-1.900 2.900-3.200 5.200-3.200 3.300 0 5.600 3 4.400 6.500C20 16 12 21 12 21z" fill="#C1272D"/>',
  '<path d="M14 2v8" stroke="#8A4A52" stroke-width="2.600" stroke-linecap="round"/><path d="M14 9c-1-3-4-4-6-1.500C4.500 12 3.500 17 4.500 20.500c.6 1.800 3 1.600 5 .7 2.600-1 5.500-1.200 5.500-4.200V9.500z" fill="#D9777E"/><path d="M13.500 11.500l-4 3.500M13.500 14l-3 3.500" stroke="#8A4A52" stroke-width="1.300" fill="none"/>',
  '<path d="M2.500 9C5 4.500 14 4 21.500 7.500c.5 4-3 5.500-6 6.200-3 .8-4.300 5.600-8.500 5.800C3 19.500 1 13 2.500 9z" fill="#8F3B2E"/><path d="M13.500 6v8" stroke="#D08A72" stroke-width="1.300"/>',
  '<path d="M9 2.500c6-1 10.500 4 10 10-.4 5.500-4.500 9.500-8.500 9-3.200-.5-4-4-1.800-6 1.500-1.400 1.500-3.200 0-4.500C5.500 8.500 5.500 3.200 9 2.500z" fill="#A8433F"/><path d="M9.500 13c-3 .3-4 2.500-4 7" fill="none" stroke="#E0A53A" stroke-width="2" stroke-linecap="round"/>',
  '<path d="M2.500 10.500C3 6.500 7.500 6 10 8.500c3 2.500 6.500-1 11.500.5 1.500 1.500 0 4-3 4.200-3.500.2-5 3.300-9 4.300-4.500 1-7.500-3-7-7z" fill="#E0A53A"/><path d="M6 12c4 1.500 8-1 13-1" fill="none" stroke="#9A5B1F" stroke-width="1.300"/>',
  '<path d="M4 5h13a3 3 0 0 1 0 5.200H7a3 3 0 0 0 0 5.300h10a2.700 2.700 0 0 1 0 5H8" fill="none" stroke="#D9777E" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/>',
  '<path d="M1.500 12C6 5 18 5 22.500 12 18 19 6 19 1.500 12z" fill="#fff" stroke="#0E2A47" stroke-width="1.600"/><circle cx="12" cy="12" r="5" fill="#1F5C99"/><circle cx="12" cy="12" r="2.200" fill="#0E2A47"/><circle cx="14" cy="10" r="1.200" fill="#fff"/>',
  '<path d="M7 21.500c-1.500-3-4-5-4.500-7.500 1.500-1 3 .2 4 1.700V5.500c0-1.800 2.500-1.800 2.600 0V3.600c0-1.800 2.600-1.800 2.600 0v1.300c.1-1.700 2.600-1.700 2.600 0v2.200c.2-1.500 2.500-1.500 2.500.2 0 5 .2 9-2.300 14.200z" fill="#C98A5E" stroke="#8F5B3A" stroke-width="1"/>'
];
/* the people who were waiting: [clothes, second colour, skin, hair colour, hair, size] */
const WAIT = [['#1F5C99', '#EAF1F8', '#8F5B3A', '#14233A', 'short', .8], ['#EAF1F8', '#1F5C99', '#A9704A', '#DCE3EA', 'bun', 1], ['#D9822B', '#F2C14E', '#8F5B3A', '#D9822B', 'turban', 1.02], ['#F6E3BC', '#C98A2B', '#A9704A', '#14233A', 'long', 1], ['#BFE0F2', '#1F5C99', '#8F5B3A', '#14233A', 'plait', .78], ['#17487A', '#F2C14E', '#A9704A', '#14233A', 'short', 1.02], ['#8A4A6B', '#F6E3BC', '#8F5B3A', '#14233A', 'long', 1], ['#EAF1F8', '#D9822B', '#A9704A', '#DCE3EA', 'short', 1]];
const HAIR = { short: '<path d="M-12.500-63c-1-14 6-17 12.500-17s13.500 3 12.500 17c-6-6-18-7-25 0z"/>', bun: '<circle cx="11" cy="-74" r="6"/><path d="M-12.500-62c-1-15 6-18 12.500-18s13.500 3 12.500 18c-6-7-18-8-25 0z"/>', long: '<path d="M-13-62c0-15 6-18 13-18s13 3 13 18v22h-5v-24c-6-4-12-4-16 0v24h-5z"/>', plait: '<path d="M-12.500-62c-1-15 6-18 12.500-18s13.500 3 12.500 18c-6-7-18-8-25 0z"/><path d="M10-66c10 4 8 16 5 28h-4c1-10 2-18-3-24z"/>', turban: '<path d="M-14-64c-3-15 6-20 14-20s17 5 14 20c-8-7-20-7-28 0z"/><path d="M-10.500-58c1 13 20 13 21 0-6 4-15 4-21 0z" fill="#14233A"/>' };
const BODY = 'M-18 0c-2-34 3-50 18-50s20 16 18 50z';
const person = ([a, b, skin, hc, h, z], i) => {
  const x = n1(812 + i * 99.4), w = [GIFTS[i].length * 8.8 + 15, GIFTS[i].length * 13.2 + 20], up = i % 2 ? 30 : 0;
  return `<g class="g-one" data-z="${z}" data-x="${x}" transform="translate(${x} 548)"><g transform="scale(${n1(z * 1.24)})"><g fill="#8FA79B"><path d="${BODY}"/><circle cy="-62" r="12.500"/>${i === 6 ? '<path class="g-cane" d="M-20 0L-28-36" stroke="#8FA79B" stroke-width="3" stroke-linecap="round"/>' : ''}</g><g class="g-lit"><path d="${BODY}" fill="${a}"/><path d="M-13-43c5-6 10-7 15-7 10 14 14 30 14.500 50H8C6-18-2-32-13-43z" fill="${b}" opacity=".85"/><circle cy="-62" r="12.500" fill="${skin}"/><g fill="${hc}">${HAIR[h]}</g><path d="M-15-36c1 9 6 12 12 11M15-36c-1 9-6 12-12 11" fill="none" stroke="${skin}" stroke-width="5.500" stroke-linecap="round"/></g></g>` +
    [0, 1].map(k => { const y = k ? -146 - up : -132, W = w[k]; return `<g class="g-name ${k ? 'ph' : 'lp'}"><rect x="${n1(-W / 2)}" y="${y}" width="${n1(W)}" height="${k ? 34 : 26}" rx="4" fill="#fff"/><text y="${y + (k ? 25 : 19)}">${GIFTS[i]}</text></g>`; }).join('') + '</g>';
};
/* she swings from one to the next and leaves each a different gift. Nobody receives the same one twice */
const giver = () => '<g class="g-ropes" stroke="#8A5A2E" stroke-width="2.600"><path/><path/></g><g class="g-her"><circle class="g-halo" cx="0" cy="-34" r="74" fill="url(#st-glow)" opacity=".55"/><g transform="scale(.7) translate(-574 -614)"><g class="g-bag"><path d="M548 606c-34 6-48-14-40-34 5-13 14-18 24-22l-5-10h22l-4 10c12 8 16 40 3 56z" fill="#F6E3BC"/><path d="M526 549c7 4 14 4 20 0" fill="none" stroke="#9A5B1F" stroke-width="3.500" stroke-linecap="round"/><path d="M518 578c6-6 18-6 26 0" fill="none" stroke="#D9822B" stroke-width="3"/></g><path d="M536 610h76v8h-76z" fill="#8A5A2E"/><circle cx="574" cy="528" r="17" fill="#8F5B3A"/><path d="M556 526c-2-22 12-28 20-28s20 6 17 26c-8-8-20-10-37 2z" fill="#14233A"/><path d="M558 520c-14 4-18 18-14 32 8-6 14-16 18-26z" fill="#14233A"/><path d="M556 612c-2-42 4-64 20-64s22 22 20 64z" fill="#F2C14E"/><path d="M558 604h36l30 18-6 12-34-14-28-2z" fill="#D9A93A"/><path d="M618 624l20 24-10 6-18-22z" fill="#8F5B3A"/><path d="M560 566l-10-18M592 566l24 14" stroke="#8F5B3A" stroke-width="8" stroke-linecap="round"/></g></g>';
const tree = () => {
  let t = take(base['living-tree'](none), 'swing below">', '</svg>');
  t = t.replace(/<path d="M-2600[^>]*\/>/g, '').replace(/<g class="lx-lamp"[\s\S]*?<\/g>/g, '');
  const s = t.indexOf('<g class="lx-swing">'), e = t.indexOf('<path d="M770 700'); if (s < 0 || e < s) throw new Error('art: swing');
  t = t.slice(0, t.lastIndexOf('<g class="lx-swing">')) ;
  /* she hangs behind the front leaves, so the ropes come out of the tree */
  const leaf = '<path transform="translate(290 170) scale(1.7)"', at = t.indexOf(leaf); if (at < 0) throw new Error('art: leaf');
  t = t.slice(0, at) + '<g transform="scale(1.428571) translate(-770 -58)">' + giver() + '</g>' + t.slice(at);
  return `<path d="M-1200 575H-20C300 575 620 560 860 540s500-20 780 10h500v100H-1200z" fill="#1E7B4F"/><g class="s-grow"><g transform="translate(770 58) scale(.7)">${t}</g></g><g class="g-all">${WAIT.map(person).join('')}${ORGAN.map(o => `<g class="g-gift"><circle r="32" fill="url(#st-glow)" opacity=".9"/><circle r="17" fill="#FFFDF7"/><g transform="translate(-12 -12)">${o}</g></g>`).join('')}</g>`;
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
  ['homes', 'Eight homes', 'One yes, and eight homes stay lit.', 'A heart, a lung, a liver, a kidney, a pancreas, an intestine, a cornea and skin. One family’s decision can reach eight others.', [['#figures', 'See who is waiting', ''], ['donorcard.html', 'Pledge organs', 'g']]],
  ['wall', 'Remembered', 'Someone’s mother. Always someone’s family.', 'In their hardest hour, these families said yes. Tap a frame to read their story.', [['#memorial', 'Meet the donors', ''], ['donorcard.html', 'Pledge organs', 'g']]],
  ['tree', 'Still growing', 'What you leave behind can keep growing.', 'One donor, eight different gifts. Each one goes to someone who was waiting, and life goes on.', [['help.html', 'Donate funds', ''], ['donorcard.html', 'Pledge organs', 'g']]],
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
