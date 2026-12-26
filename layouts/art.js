/* Hero markup and drawings for each layout. Used by build.js only; browsers never load this file. */
const PH = 'https://www.mohanfoundation.org/donor-memorial/images/';

/* The hero keeps the same search box, popular links and action buttons in every layout. */
const hero = (id, inner) => `<!-- Hero: ${id} -->\n<section class="hx-intro lx-hero">${inner}</section>`;

/* ---------- 1. Family wall: real donors, as published on the MOHAN Foundation donor memorial ---------- */
exports['family-wall'] = H => {
  // [index in the donor list in js/home-new.js, name, photo]
  const p = [
    [6, 'Mrs. Krishna Chakraborti', 'radCD16A'], [10, 'Mr. Ravindra Kumar Mehrotra', 'radD49BE'], [2, 'Mrs. Jacinta Joseph Dabre', 'rad53675'],
    [7, 'Mr. Ratan Acharjee', 'rad19A64'], [4, 'Shri Dahyabhai Patel', 'rad70430'], [12, 'Shri Sardar Joginder Singh', 'rad098F9'], [9, 'Shri Jaikrishin Motwani', 'rad6CA43']
  ];
  return hero('family wall', `
<div class="wrap">
  <div class="hx-intro-copy">
    ${H.kicker}
    <h1><span>Someone’s mother.</span> <span>Someone’s teacher.</span> <span>Always someone’s family.</span></h1>
    <p class="lx-lede">Each of them is remembered on our donor memorial. In their hardest hour, their families said yes, so that a stranger’s family would not have to say goodbye.</p>
    ${H.find}
  </div>
  <div class="lx-wall" role="group" aria-label="Donors remembered by their families">
    ${p.map(([i, n, f], k) => `<button type="button" class="lx-frame f${k + 1}" data-lx-donor="${i}" aria-label="Read about ${n}"><span><img src="${PH}${f}.jpg" alt="" data-soft></span><small>${n}</small></button>`).join('\n    ')}
  </div>
  ${H.actions}
</div>`);
};

/* ---------- 2. Eight windows ---------- */
exports['eight-windows'] = H => {
  const fig = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c || '#0E2A47'}"><circle cx="0" cy="-46" r="11"/><path d="M-19 2c0-26 7-34 19-34s19 8 19 34z"/></g>`;
  const scene = [
    fig(34, 100, 1.15) + fig(70, 100, .72),
    fig(50, 100, 1.05) + '<path d="M66 78h22v3H66zM72 66h10v12H72z" fill="#0E2A47"/>',
    fig(32, 100, 1) + fig(68, 100, 1.05),
    '<path d="M10 82h80v5H10z" fill="#0E2A47"/>' + fig(28, 84, .8) + fig(52, 84, .62) + fig(75, 84, .85),
    fig(38, 100, 1.1) + '<circle cx="54" cy="66" r="7" fill="#0E2A47"/><path d="M46 74h17v14H46z" fill="#0E2A47"/>',
    fig(62, 100, 1.12) + '<path d="M18 100V80h16v20zM26 80c-12-6-12-18-4-22 2 6 4 8 4 14 0-10 4-16 12-16 2 10-2 20-12 24z" fill="#0E2A47"/>',
    fig(30, 100, .7) + fig(52, 100, .82) + fig(76, 100, .66),
    fig(40, 100, 1.1) + '<path d="M58 84c10-2 14-10 15-20h6c0 16-6 26-20 30zM69 52h14v14H69z" fill="#0E2A47"/>'
  ];
  const organ = ['Heart', 'Lung', 'Lung', 'Liver', 'Kidney', 'Kidney', 'Pancreas', 'Intestine'];
  const win = scene.map((s, i) => `<li class="lx-win" style="--k:${i}"><svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" class="gl"/><g class="in"><path d="M0 0h100v100H0z" fill="#F2C14E"/><path d="M50 0l34 100H16z" fill="#FFE9AE" opacity=".6"/><path d="M48.5 0h3v100h-3z" fill="#D9822B"/>${s}<path d="M0 0h16c2 34-2 70-8 100H0zM100 0H84c-2 34 2 70 8 100h8z" fill="#D9822B" opacity=".55"/></g></svg><span>${organ[i]}</span></li>`).join('');
  let sky = '', seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 46; i++) sky += `<circle cx="${(840 + rnd() * 760).toFixed(0)}" cy="${(rnd() * 420).toFixed(0)}" r="${(0.7 + rnd() * 1.3).toFixed(1)}"/>`;
  return hero('eight windows', `
<svg class="lx-sky" viewBox="0 0 1600 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <g fill="#fff" opacity=".6">${sky}</g>
  <path d="M0 800V560h90v-60h110v90h70V470h120v110h60V520h100v70h90V450h50v-30h40v30h60v130h110V500h90v90h70V440h130v140h60V510h110v70h70V460h90v110h80V800z" fill="#17487A" opacity=".45"/>
  <path d="M0 800V650h130v-70h90v80h120V600h140v70h110V610h80v80h180V620h110v60h120V590h150v90h110V630h130v50h120V800z" fill="#0B2139"/>
  <g fill="#F2C14E" opacity=".55"><path d="M150 620h12v14h-12zM380 640h12v14h-12zM408 640h12v14h-12zM640 650h12v14h-12zM30 690h12v14H30zM1240 640h12v14h-12zM1450 670h12v14h-12z"/></g>
</svg>
<div class="wrap">
  <div class="hx-intro-copy">
    ${H.kicker}
    <h1>When a family says yes, up to eight people get to live.</h1>
    <p class="lx-lede">One decision, made at home. Eight homes where the light stays on.</p>
    <button type="button" class="lx-yes" data-lx-yes aria-pressed="true">Say yes again and watch</button>
    ${H.find}
  </div>
  <div class="lx-block"><div class="lx-roof" aria-hidden="true"></div><ul class="lx-wins" aria-label="One donor can give a heart, two lungs, a liver, two kidneys, a pancreas and an intestine">${win}</ul><div class="lx-door" aria-hidden="true"><i></i><i></i><i></i></div></div>
</div>
<div class="wrap lx-acts">${H.actions}</div>`);
};
exports.roofs = () => `<svg class="lx-roofs" viewBox="0 0 1600 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 90V50h120V20h110v40h90V30h150v30h120V10h60v30h130v20h110V25h140v35h100V35h130V15h90v40h110V30h120v60z"/></svg>\n`;

/* ---------- 3. Dinner table ---------- */
exports['dinner-table'] = H => {
  const face = (x, y, sk) => `<g transform="translate(${x} ${y})"><path d="M-13 20h26v34h-26z" fill="${sk}"/><path d="M-13 30c8 8 18 8 26 0v8c-8 8-18 8-26 0z" fill="#000" opacity=".14"/><ellipse rx="29" ry="34" fill="${sk}"/><circle cx="-10" cy="-1" r="2.8" fill="#14233A"/><circle cx="11" cy="-1" r="2.8" fill="#14233A"/><path d="M-9 14c5 6 14 6 19 0" stroke="#14233A" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>`;
  const plate = (x, c) => `<g transform="translate(${x} 372)"><ellipse rx="54" ry="13" cy="5" fill="#0E2A47" opacity=".18"/><ellipse rx="52" ry="13" fill="#D6E0EA"/><ellipse rx="43" ry="9.5" fill="#F5F8FC"/><ellipse rx="17" ry="8" cx="-13" cy="-4" fill="#fff"/><ellipse rx="11" ry="5" cx="18" cy="-2" fill="${c}"/></g>`;
  const cup = x => `<path d="M${x} 340h26l-3 34h-20z" fill="#C9D5E2"/><path d="M${x + 15} 340h11l-3 34h-8z" fill="#8FA6BD"/><ellipse cx="${x + 13}" cy="340" rx="13" ry="4" fill="#F5F8FC"/>`;
  return hero('dinner table', `
<div class="lx-table">
  <svg viewBox="0 0 900 470" preserveAspectRatio="xMidYMax meet" role="img" aria-label="A family of four talking at dinner under a warm lamp">
    <defs><linearGradient id="lxg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2C14E" stop-opacity=".55"/><stop offset="1" stop-color="#F2C14E" stop-opacity="0"/></linearGradient></defs>
    <path d="M-600 0h2100v520H-600z" fill="#17487A"/><path d="M-600 330h2100v190H-600z" fill="#0E2A47"/>
    <g transform="translate(176 -20)"><path d="M60 60h140v150H60z" fill="#0E2A47"/><path d="M68 68h58v134H68zM134 68h58v134h-58z" fill="#1F5C99"/><circle cx="166" cy="98" r="14" fill="#FFF3CF"/><path d="M50 208h160v10H50z" fill="#C9D5E2"/></g>
    <g transform="translate(-116 -18)"><path d="M716 74h96v76h-96z" fill="#F2C14E"/><path d="M724 82h80v60h-80z" fill="#F5F8FC"/><circle cx="750" cy="110" r="10" fill="#C1272D"/><circle cx="776" cy="112" r="10" fill="#1E7B4F"/><path d="M736 142c0-14 6-20 14-20s14 6 14 20zM763 142c0-14 6-19 13-19s14 5 14 19z" fill="#33475C"/></g>
    <path d="M448 0h4v70h-4z" fill="#0B2139"/><path d="M450 104L120 420h660z" fill="url(#lxg)"/><path d="M388 112c0-36 28-52 62-52s62 16 62 52z" fill="#C1272D"/><path d="M450 60c34 0 62 16 62 52h-34c0-30-10-46-28-52z" fill="#9C1D22"/><ellipse cx="450" cy="112" rx="62" ry="8" fill="#FFE9AE"/>
    <!-- grandmother -->
    <g transform="translate(176 0)"><path d="M112 400c-4-90 22-134 74-134s80 44 76 134z" fill="#1E7B4F"/><path d="M150 276c28 30 74 60 108 74l4 50h-40c-40-30-76-70-90-104z" fill="#17633F"/><path d="M151 274l108 74" stroke="#F2C14E" stroke-width="5" fill="none"/><circle cx="222" cy="188" r="18" fill="#DCE3EA"/><path d="M152 222c-6-50 16-68 38-68s40 20 34 66c-6-28-18-42-36-44-16 4-30 18-36 46z" fill="#DCE3EA"/>${face(188, 212, '#A9704A')}<circle cx="189" cy="196" r="3.4" fill="#C1272D"/><g fill="none" stroke="#14233A" stroke-width="2"><circle cx="178" cy="212" r="8.5"/><circle cx="199" cy="212" r="8.5"/><path d="M186.500 212h4"/></g></g>
    <!-- daughter, speaking -->
    <g transform="translate(-176 0)"><path d="M300 400c-4-78 18-118 62-118s68 40 64 118z" fill="#F2C14E"/><path d="M362 282c44 0 68 40 64 118h-30c4-60-8-100-34-118z" fill="#D9A93A"/><path d="M326 246c-12-62 6-90 38-90s48 28 38 92c8 26 6 54-2 68l-14-6c6-30 4-70-8-94-16 0-30-6-36-14-2 30-6 70-4 106l-14 4c-6-20-6-44 2-66z" fill="#14233A"/>${face(364, 226, '#B57B52')}<path d="M334 214c6-26 22-34 32-34 12 0 26 10 28 34-14-4-26-10-34-20-6 10-16 16-26 20z" fill="#14233A"/><path d="M398 350c20-10 34-30 40-48l12 6c-4 26-18 48-40 62z" fill="#B57B52"/></g>
    <!-- father -->
    <g transform="translate(172 0)"><path d="M470 400c-4-96 24-136 78-136s82 40 78 136z" fill="#1F5C99"/><path d="M548 264c54 0 82 40 78 136h-34c4-74-10-118-44-136z" fill="#17487A"/><path d="M532 262l16 26 16-26z" fill="#EAF1F8"/>${face(548, 206, '#8F5B3A')}<path d="M517 200c-6-40 12-54 32-54s38 14 31 54c-4-14-10-22-14-26-14 4-30 4-38 0-4 6-8 14-11 26z" fill="#14233A"/><path d="M533 214c8-7 24-7 32 0-8 5-24 5-32 0z" fill="#14233A"/></g>
    <!-- boy -->
    <g transform="translate(-172 0)"><path d="M668 400c-4-66 14-96 52-96s56 30 52 96z" fill="#C1272D"/><path d="M720 304c38 0 56 30 52 96h-26c4-50-6-82-26-96z" fill="#9C1D22"/>${face(720, 258, '#B57B52')}<path d="M690 250c-6-36 10-46 30-46s38 12 32 46c-6-10-10-16-14-20-14 6-34 4-40 2-4 6-6 10-8 18z" fill="#14233A"/></g>
    <path d="M-600 374h2100v24H-600z" fill="#FBF2F2"/><path d="M-600 398h2100v122H-600z" fill="#C1272D"/><path d="M-600 398h2100v14H-600z" fill="#9C1D22"/>
    <g fill="#F2C14E" opacity=".9">${Array.from({ length: 30 }, (_, i) => `<path d="M${-590 + i * 70} 446l12-14 12 14-12 14z"/>`).join('')}</g>
    ${plate(196, '#D9822B')}${plate(364, '#1E7B4F')}${plate(548, '#D9822B')}${plate(720, '#1E7B4F')}${cup(262)}${cup(436)}${cup(622)}
  </svg>
  <ol class="lx-talk" aria-label="How the conversation might start">
    <li class="b1">Appa, I want to be an organ donor.</li>
    <li class="b2">Why are you talking about such things at dinner?</li>
    <li class="b3">Because one day someone will ask you. I want you to know my answer.</li>
  </ol>
</div>
<div class="wrap">
  <div class="hx-intro-copy">
    ${H.kicker}
    <h1>The kindest thing you can say at dinner tonight.</h1>
    <p class="lx-lede">When the time comes, your family is asked. Tell them now, so they never have to guess.</p>
    ${H.find}
  </div>
  ${H.actions}
</div>`);
};

/* ---------- 4. One line: a heartbeat goes still, then becomes eight ---------- */
exports['one-line'] = H => {
  const beat = (x, y, a) => `h${a * .5}l${a * .18} ${-a * .28}l${a * .18} ${a * .28}h${a * .2}l${a * .16} ${a * .3}l${a * .3} ${-a * 1.6}l${a * .32} ${a * 1.75}l${a * .2} ${-a * .45}h${a * .4}`;
  let one = 'M-20 300' + beat(0, 0, 100) + beat(0, 0, 100) + 'H760';
  let eight = '';
  for (let i = 0; i < 8; i++) {
    const y = 62 + i * 68, a = 34;
    eight += `<path pathLength="1" style="--k:${i}" d="M760 300C860 300 850 ${y} 950 ${y}h${20 + (i * 53) % 130}${beat(0, 0, a)}h${60 + (i * 31) % 70}${beat(0, 0, a)}H1700"/>`;
  }
  return hero('one line', `
<div class="wrap">
  <div class="hx-intro-copy">
    ${H.kicker}
    <h1>A goodbye can be someone’s beginning.</h1>
  </div>
  <p class="lx-lede">One donor can save up to eight lives: a father back at work, a child back at school, a grandmother home in time for Diwali.</p>
</div>
<svg class="lx-line" viewBox="0 0 1600 600" preserveAspectRatio="xMidYMid slice" role="img" aria-label="One heartbeat goes still, then becomes eight heartbeats">
  <path class="one" pathLength="1" d="${one}"/><g class="eight">${eight}</g>
</svg>
<div class="wrap lx-under"><div class="lx-findbox">${H.find}</div>${H.actions}</div>`);
};

/* ---------- 5. Living tree ---------- */
exports['living-tree'] = H => {
  const blob = (x, y, r, f) => `<path transform="translate(${x} ${y}) scale(${r / 100})" d="M-96 18C-118-22-84-62-52-58-40-100 22-108 44-72 88-80 122-34 98 2 116 44 70 78 36 62 10 92-44 88-56 58-78 62-96 42-96 18z" fill="${f}"/>`;
  const names = ['Heart', 'Lung', 'Lung', 'Liver', 'Kidney', 'Kidney', 'Pancreas', 'Intestine'];
  const pos = [[250, 372, 92], [338, 408, 70], [430, 392, 104], [648, 398, 88], [742, 410, 64], [826, 384, 100], [912, 352, 74], [170, 330, 80]];
  const lamp = pos.map(([x, y, l], i) => `<g class="lx-lamp" style="--k:${i};transform-origin:${x}px ${y}px"><path d="M${x} ${y}v${l}" stroke="#0E2A47" stroke-width="2"/><circle cx="${x}" cy="${y + l + 16}" r="40" fill="#F2C14E" opacity=".22"/><path d="M${x - 15} ${y + l + 8}h30l-4 24h-22z" fill="#F2C14E"/><path d="M${x + 3} ${y + l + 8}h12l-4 24h-8z" fill="#D9822B" opacity=".55"/><path d="M${x} ${y + l - 6}c8 9 7 17 0 18-7-1-8-9 0-18z" fill="#FFF3CF"/><text x="${x}" y="${y + l + 54}">${names[i]}</text></g>`).join('');
  return hero('living tree', `
<svg class="lx-tree" viewBox="0 0 1100 760" preserveAspectRatio="xMinYMax meet" role="img" aria-label="A great tree with eight lamps hanging from it, one for each life a donor can save, and a child on a swing below">
  <circle cx="860" cy="200" r="150" fill="#F2C14E" opacity=".35"/><circle cx="860" cy="200" r="96" fill="#F2C14E" opacity=".6"/>
  <path d="M-2600 640h1700c300-90 560-60 900-40s700-90 1100-10 700 30 900 0h1500v170H-2600z" fill="#9CCDB1"/>
  ${blob(180, 230, 190, '#17633F')}${blob(900, 240, 180, '#17633F')}${blob(540, 130, 230, '#17633F')}
  <path d="M470 700c34-90 36-170 20-250-26-60-90-84-170-110l8-16c84 16 144 34 186 76 2-60-6-110-34-170l20-6c30 50 46 100 50 160 36-70 60-110 110-160l16 14c-46 60-74 120-84 190 60-50 130-76 226-84l4 18c-100 20-176 60-212 124-16 70 4 150 60 216z" fill="#0E2A47"/>
  <path d="M566 700c-10-90-8-190 18-260 14 80 20 170 86 260z" fill="#17487A" opacity=".7"/>
  ${blob(290, 170, 170, '#1E7B4F')}${blob(790, 160, 180, '#1E7B4F')}${blob(540, 90, 170, '#1E7B4F')}${blob(130, 270, 110, '#1E7B4F')}${blob(980, 270, 110, '#1E7B4F')}
  ${blob(330, 110, 92, '#3C9A6B')}${blob(700, 80, 100, '#3C9A6B')}${blob(910, 170, 80, '#3C9A6B')}${blob(180, 200, 72, '#3C9A6B')}${blob(520, 40, 90, '#3C9A6B')}
  <path d="M-2600 690h1700c320-50 640-40 960-20s760-50 1100-20 600 20 840 10h1500v900H-2600z" fill="#1E7B4F"/>
  ${lamp}
  <g class="lx-swing"><path d="M560 330L548 612M610 330L598 612" stroke="#EAF1F8" stroke-width="3"/><path d="M536 610h76v8h-76z" fill="#C1272D"/><circle cx="574" cy="528" r="17" fill="#8F5B3A"/><path d="M556 526c-2-22 12-28 20-28s20 6 17 26c-8-8-20-10-37 2z" fill="#14233A"/><path d="M590 520c14 4 18 18 14 32-8-6-14-16-18-26z" fill="#14233A"/><path d="M556 612c-2-42 4-64 20-64s22 22 20 64z" fill="#F2C14E"/><path d="M558 604h36l30 18-6 12-34-14-28-2z" fill="#D9A93A"/><path d="M618 624l20 24-10 6-18-22z" fill="#8F5B3A"/><path d="M560 566l-10-18M592 566l10-20" stroke="#8F5B3A" stroke-width="8" stroke-linecap="round"/></g>
  <g><path d="M770 700c-2-50 8-74 30-74s34 24 30 74z" fill="#C1272D"/><circle cx="800" cy="604" r="17" fill="#A9704A"/><path d="M782 602c-2-22 10-28 19-28s20 8 17 28c-8-10-20-14-36 0z" fill="#DCE3EA"/><path d="M836 700c-2-56 8-82 32-82s36 26 32 82z" fill="#EAF1F8"/><circle cx="868" cy="594" r="18" fill="#8F5B3A"/><path d="M849 590c-2-20 10-26 20-26s20 8 17 26c-10-8-24-10-37 0z" fill="#14233A"/></g>
</svg>
<div class="wrap">
  <div class="hx-intro-copy">
    ${H.kicker}
    <h1>What you leave behind can keep growing.</h1>
    <p class="lx-lede">One donor can save up to eight lives. Each lamp on this tree is one of them.</p>
    ${H.find}
  </div>
  ${H.actions}
</div>`);
};
exports.hill = () => `<svg class="lx-hill" viewBox="0 0 1600 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 120V70C260 10 520 0 800 40s560 60 800 0v80z"/></svg>\n`;
