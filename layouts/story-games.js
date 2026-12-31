/* Our story: four small games. Each one says one true thing about organ donation, and none plays the same way twice. */
(function () {
  'use strict';
  var root = document.documentElement, TELL = 'https://wa.me/?text=' + encodeURIComponent('I have decided to be an organ donor. If that day ever comes, please say yes for me.\n\nYou can read about it and pledge too, at MOHAN Foundation: https://www.mohanfoundation.org/');
  var NAMES = { road: 'Green corridor', talk: 'The dinner talk', kite: 'Cut the myths', line: 'One line, eight homes', eyes: 'Cloudy eyes' };
  var HOW = {
    road: 'You are the police officer. The ambulance follows you. Drive up behind vehicles and they move aside. Steer around road works.',
    talk: 'Your family has questions. Pick the answer that is true and kind.',
    kite: 'Some kites carry a myth. Read them, and tap those to cut the string. Let the true ones fly.',
    eyes: 'For a minute, you saw this page through a cloudy cornea.',
    line: 'Start at the heart. Draw one line through every empty square, without crossing yourself.'
  };
  var store = function (k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem('mf-sg-' + k) || '[]'); localStorage.setItem('mf-sg-' + k, JSON.stringify(v)); } catch (e) { return []; } };
  var rnd = function (n) { return Math.floor(Math.random() * n); };
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  /* take n that this visitor has not seen yet; start again only when all have been used */
  function fresh(key, n, count) { var seen = store(key), left = []; for (var i = 0; i < count; i++) if (seen.indexOf(i) < 0) left.push(i); if (left.length < n) { seen = []; left = []; for (i = 0; i < count; i++) left.push(i); } var got = shuffle(left).slice(0, n); store(key, seen.concat(got)); return got; }

  var box = document.createElement('dialog'); box.className = 'sg'; box.setAttribute('aria-labelledby', 'sg-h'); document.body.appendChild(box);
  var stop = null, opener = null;
  function shell(id) {
    if (stop) { stop(); stop = null; }
    box.className = 'sg sg-' + id;
    box.innerHTML = '<header><div><h2 id="sg-h">' + NAMES[id] + '</h2><p>' + HOW[id] + '</p></div><button type="button" class="sg-close" aria-label="Close the game"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button></header><div class="sg-body"></div>';
    return box.querySelector('.sg-body');
  }
  function open(id) { if (id === 'eyes') { if (box.open) box.close(); haze(); return; } var b = shell(id); if (!box.open) box.showModal(); box.scrollTop = 0; stop = GAMES[id](b) || null; }
  /* every game ends with its own score card: a picture that can be shared, a message in its own words, and real MOHAN links */
  var SITE = 'https://www.mohanfoundation.org/', PLEDGE = SITE + 'donorcard.asp', EYE = SITE + 'eye-donation/why-should-we-donate-eyes.asp';
  var LOOK = { road: ['#0E2A47', '#fff', '#F6B02C', 'Hear the siren? Move aside.'], talk: ['#17487A', '#fff', '#F6B02C', 'Have the real talk tonight.'], kite: ['#17633F', '#fff', '#F6B02C', 'Pass on one true thing today.'], line: ['#F6B02C', '#0E2A47', '#0E2A47', 'One donor. Up to eight lives.'], eyes: ['#DCE9F4', '#0E2A47', '#17487A', 'Two corneas. Sight for two.'] };
  var use = function (n) { return '<svg aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };
  function paint(id, s, done) {
    var c = document.createElement('canvas'), g = c.getContext('2d'), k = LOOK[id]; c.width = c.height = 1080;
    var F = function (w, z, h) { g.font = w + ' ' + z + 'px ' + (h ? 'Eczar, Georgia, serif' : '"Alegreya Sans", Arial, sans-serif'); };
    var fitTo = function (txt, z, w, h) { do { F(h ? 600 : 700, z, h); z -= 4; } while (g.measureText(txt).width > w && z > 30); };
    function words(txt, x, y, w, lh) { var row = ''; txt.split(' ').forEach(function (p) { if (row && g.measureText(row + ' ' + p).width > w) { g.fillText(row, x, y); y += lh; row = p; } else row = row ? row + ' ' + p : p; }); g.fillText(row, x, y); }
    function draw(pic) {
      g.fillStyle = k[0]; g.fillRect(0, 0, 1080, 1080); g.fillStyle = k[1]; F(600, 54, 1); g.fillText('MOHAN Foundation', 72, 122); if (pic) g.drawImage(pic, 408, 120, 612, 408);
      F(700, 56); g.fillText(NAMES[id], 72, 560); g.fillStyle = k[2]; fitTo(s.big, 200, 936, 1); g.fillText(s.big, 68, 740); g.fillStyle = k[1]; F(700, 60); g.fillText(s.unit, 72, 820); F(500, 48); words(s.line, 72, 890, 936, 56);
      g.fillStyle = k[2]; g.fillRect(0, 976, 1080, 104); g.fillStyle = id === 'line' || id === 'eyes' ? '#fff' : '#0E2A47'; F(700, 42); g.fillText(k[3], 72, 1042); var u = 'mohanfoundation.org', uw = g.measureText(u).width; if (uw + g.measureText(k[3]).width < 900) g.fillText(u, 1008 - uw, 1042);
      c.toBlob(function (b) { done(b, c); }, 'image/png');
    }
    var fonts = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('600 54px Eczar'), document.fonts.load('700 56px "Alegreya Sans"'), document.fonts.load('500 48px "Alegreya Sans"')]).catch(function () {}) : Promise.resolve();
    fonts.then(function () {
      var toy = document.querySelector('.st-toy.t-' + id + ' svg'); if (!toy) return draw(null); var n = toy.cloneNode(true); n.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); n.setAttribute('width', '864'); n.setAttribute('height', '576');
      var im = new Image(); im.onload = function () { draw(im); }; im.onerror = function () { draw(null); }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(n));
    });
  }
  function end(id, title, text, bad, s) {
    if (stop) { stop(); stop = null; }
    var done = store('done'); if (!bad && done.indexOf(id) < 0) { done.push(id); store('done', done); }
    var next = Object.keys(NAMES).filter(function (k) { return k !== id && done.indexOf(k) < 0; })[0] || shuffle(Object.keys(NAMES).filter(function (k) { return k !== id; }))[0];
    var home = id === 'eyes' ? EYE : SITE, file = null, url = '', E = encodeURIComponent;
    var full = function () { return s.msg() + '\n\n' + (id === 'eyes' ? 'About eye donation: ' + EYE + '\n' : '') + 'Pledge your organs: ' + PLEDGE + '\nMOHAN Foundation: ' + SITE; };
    box.querySelector('.sg-body').innerHTML = '<div class="sg-end"><div class="sg-top"><img class="sg-card" width="300" height="300" alt=""><div><h3 tabindex="-1">' + title + '</h3><p>' + text + '</p></div></div>' + (id === 'eyes' ? '<div class="sg-eye"><h4>About cornea donation</h4><dl><div><dt>What it is</dt><dd>The cornea is the clear front of the eye. When it turns cloudy, a donated one can bring sight back.</dd></div><div><dt>Who can give</dt><dd>People of any age, even with glasses or after cataract surgery.</dd></div><div><dt>When</dt><dd>After any death, at home or in hospital, within six to eight hours.</dd></div><div><dt>How</dt><dd>The family calls the nearest eye bank. It takes about twenty minutes and does not disfigure the face.</dd></div></dl><a href="eye-donation.html">Read more about eye donation</a></div>' : '') +
      '<p class="sg-go"><a class="st-go g" href="donorcard.html">' + (id === 'eyes' ? 'Pledge my eyes and organs' : 'Pledge my organs') + '</a><a class="st-go b" target="_blank" rel="noopener" href="' + TELL + '">Tell my family</a></p>' +
      '<section class="sg-share" aria-labelledby="sg-sh"><h4 id="sg-sh">Share your score card</h4><button type="button" class="pic" data-s="pic">' + use('share') + '<span></span></button><div><a data-s="wa" target="_blank" rel="noopener">' + use('wa') + 'WhatsApp</a><a data-s="fb" target="_blank" rel="noopener">' + use('fb') + 'Facebook</a><button type="button" data-s="ig">' + use('ig') + 'Instagram</button><a data-s="x" target="_blank" rel="noopener">' + use('x') + 'X</a><a data-s="li" target="_blank" rel="noopener">' + use('li') + 'LinkedIn</a><a data-s="mail">' + use('mail') + 'Email</a><button type="button" data-s="copy">' + use('link') + 'Copy</button><button type="button" data-s="fav">' + use('bookmark') + 'Bookmark</button></div><p class="note" role="status"></p></section>' +
      '<p class="sg-more"><button type="button" data-game="' + id + '">Play again</button><button type="button" data-game="' + next + '">Next: ' + NAMES[next] + '</button></p></div>';
    var root2 = box.querySelector('.sg-end'), img = root2.querySelector('.sg-card'), note = root2.querySelector('.note'), pic = root2.querySelector('.pic'), can = false;
    var at = function (n) { return root2.querySelector('[data-s="' + n + '"]'); }, tell = function (h) { note.innerHTML = h; };
    function links() {
      at('wa').href = 'https://wa.me/?text=' + E(full()); at('fb').href = 'https://www.facebook.com/sharer/sharer.php?u=' + E(home); at('x').href = 'https://twitter.com/intent/tweet?text=' + E(s.short()) + '&url=' + E(home); at('li').href = 'https://www.linkedin.com/sharing/share-offsite/?url=' + E(home); at('mail').href = 'mailto:?subject=' + E('My score in ' + NAMES[id] + ', by MOHAN Foundation') + '&body=' + E(full());
      paint(id, s, function (b, c) { if (!root2.isConnected || !b) return; if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(b); img.src = url; img.alt = 'Score card. ' + NAMES[id] + ': ' + s.big + ' ' + s.unit + '. ' + s.line; try { file = new File([b], 'mohan-' + id + '-score.png', { type: 'image/png' }); can = !!(navigator.canShare && navigator.canShare({ files: [file] }) && matchMedia('(hover: none)').matches); } catch (x) { can = false; } pic.querySelector('span').textContent = can ? 'Share the picture' : 'Save the picture'; });
    }
    var copy = function (ok) { var no = function () { tell('Copying is blocked in this browser. Use WhatsApp or Email instead.'); }; if (navigator.clipboard) navigator.clipboard.writeText(full()).then(function () { tell(ok); }, no); else no(); };
    var savePic = function (ok) { if (!url) return; if (can) { navigator.share({ files: [file], text: full() }).catch(function () {}); return; } var a = document.createElement('a'); a.href = url; a.download = 'mohan-' + id + '-score.png'; document.body.appendChild(a); a.click(); a.remove(); tell(ok); };
    root2.querySelector('.sg-share').addEventListener('click', function (e) {
      var b = e.target.closest('[data-s]'); if (!b) return; var k = b.getAttribute('data-s');
      if (k === 'pic') savePic('<b>Picture saved.</b> You will find it in your downloads.');
      else if (k === 'ig') savePic('<b>Picture saved.</b> Add it to your Instagram post or story.');
      else if (k === 'fb' || k === 'li') copy('<b>Message copied.</b> Paste it into your post.');
      else if (k === 'copy') copy('<b>Copied.</b> Your score, the message and the links are ready to paste.');
      else if (k === 'fav') { var m = document.querySelector('[data-mft="fav"]'); if (m && m.getAttribute('aria-pressed') !== 'true') m.click(); b.classList.add('on'); tell('<b>Page saved to favourites.</b> ' + (matchMedia('(hover: none)').matches ? 'To keep it on your phone, open the browser menu and choose Add to Home screen.' : 'Press ' + (/Mac/.test(navigator.platform) ? 'Cmd' : 'Ctrl') + ' + D to add it to your browser too.')); }
    });
    links(); s.again = links; box.scrollTop = 0; root2.querySelector('h3').focus({ preventScroll: true });
  }
  document.addEventListener('click', function (e) { var t = e.target.closest('[data-game]'); if (!t) return; if (!box.contains(t)) opener = t; open(t.getAttribute('data-game')); });
  box.addEventListener('click', function (e) { if (e.target.closest('.sg-close')) box.close(); });
  box.addEventListener('close', function () { if (box.open) return; if (stop) { stop(); stop = null; } box.innerHTML = ''; if (opener) opener.focus({ preventScroll: true }); });

  var GAMES = {}; /* the fifth, Cloudy eyes, happens on the page itself: see haze() */

  /* ---------- 1. Green corridor ---------- */
  GAMES.road = function (b) {
    b.innerHTML = '<div class="sg-bars"><label>Time left<b class="tl">4h 00m</b><i><u class="t"></u></i></label><label>To the hospital<b class="dl">0%</b><i><u class="d"></u></i></label></div><canvas width="720" height="860" aria-label="A road with three lanes. Your police car leads an ambulance. Use the left and right arrow keys."></canvas><div class="sg-keys"><button type="button" data-m="-1" aria-label="Move left">\u2190</button><button type="button" data-m="1" aria-label="Move right">\u2192</button></div>';
    var cv = b.querySelector('canvas'), g = cv.getContext('2d'), W = 360, H = 430; g.scale(2, 2);
    var X = [100, 180, 260], PY = 262, AY = 372, lane = 1, x = X[1], ax = X[1], trail = [], time = 1, dist = 0, slow = 0, fast = 0, moved = 0, rows = 0, cars = [], gap = 60, y0 = 0, last = 0, raf, over = false, msg = 'Lead the way', msgT = 1.8, COL = ['#1F5C99', '#F2C14E', '#8E3B46', '#8FA3B8', '#D9822B'];
    var move = function (d) { lane = Math.max(0, Math.min(2, lane + d)); };
    function rr(x, y, w, h, r, c) { g.fillStyle = c; g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); g.fill(); }
    /* one thing at a time, with a long clear stretch before the next. Every third row has road works, which cannot move. */
    function spawn() {
      rows++; var ls = shuffle([0, 1, 2]), veh = function (l, y) { cars.push({ l: l, x: X[l], y: y, c: COL[rnd(COL.length)], k: Math.random() < .3 ? 'auto' : Math.random() < .2 ? 'bus' : 'car', go: 0 }); };
      if (rows % 3 === 0) { cars.push({ l: ls[0], x: X[ls[0]], y: -60, k: 'work', go: 0 }); if (dist > .45) veh(ls[1], -60); }
      else veh(rows === 1 ? 1 : ls[0], -60);
    }
    function car(c) {
      var cx = c.x;
      if (c.k === 'work') { rr(cx - 32, c.y - 20, 64, 40, 4, '#5B4A3A'); rr(cx - 32, c.y + 12, 64, 14, 2, '#fff'); g.fillStyle = '#C1272D'; for (var i = 0; i < 4; i++) g.fillRect(cx - 28 + i * 16, c.y + 12, 8, 14); g.fillStyle = '#D9822B'; [-24, 0, 24].forEach(function (d) { g.beginPath(); g.moveTo(cx + d - 7, c.y + 2); g.lineTo(cx + d, c.y - 16); g.lineTo(cx + d + 7, c.y + 2); g.fill(); }); return; }
      if (c.k === 'auto') { rr(cx - 16, c.y - 23, 32, 46, 9, '#1E7B4F'); rr(cx - 16, c.y - 9, 32, 25, 4, '#F2C14E'); rr(cx - 11, c.y - 19, 22, 8, 3, '#0E2A47'); }
      else { var h = c.k === 'bus' ? 74 : 50; rr(cx - 18, c.y - h / 2, 36, h, 7, c.c); rr(cx - 14, c.y - h / 2 + 8, 28, 9, 3, '#0E2A47'); rr(cx - 14, c.y + h / 2 - 13, 28, 6, 3, '#0E2A47'); }
      if (c.go && y0 % 30 < 16) { var s = c.go * 17; rr(cx + s - 3, c.y - 22, 6, 8, 2, '#FFB020'); rr(cx + s - 3, c.y + 14, 6, 8, 2, '#FFB020'); }
    }
    function lights(y) { var a = y0 % 40 < 20; rr(-13, y, 12, 7, 2, a ? '#E0353B' : '#3E8EE0'); rr(1, y, 12, 7, 2, a ? '#3E8EE0' : '#E0353B'); }
    function draw() {
      g.fillStyle = '#BFE0CC'; g.fillRect(0, 0, W, H); g.fillStyle = '#A9B7C4'; g.fillRect(4, 0, 352, H); g.fillStyle = '#3A4B5E'; g.fillRect(60, 0, 240, H); g.fillStyle = '#EAF1F8'; g.fillRect(60, 0, 3, H); g.fillRect(297, 0, 3, H);
      for (var y = (y0 % 60) - 60; y < H; y += 60) { g.fillRect(138, y, 4, 28); g.fillRect(218, y, 4, 28); }
      cars.forEach(car);
      if (dist > .93) { var hy = (dist - .93) / .07 * 90 - 90; rr(60, hy, 240, 84, 0, '#fff'); g.fillStyle = '#C1272D'; g.fillRect(60, hy + 76, 240, 8); g.fillStyle = '#0E2A47'; g.font = '700 22px sans-serif'; g.textAlign = 'center'; g.fillText('HOSPITAL', 180, hy + 50); }
      var sh = slow > .4 ? Math.sin(slow * 60) * 2 : 0;
      g.save(); g.translate(ax + sh, AY); rr(-20, -35, 40, 72, 7, '#fff'); rr(-15, -28, 30, 11, 3, '#0E2A47'); g.fillStyle = '#C1272D'; g.fillRect(-20, 18, 40, 7); lights(-41); g.fillStyle = '#C1272D'; g.beginPath(); g.moveTo(0, 13); g.bezierCurveTo(-18, 0, -9, -12, 0, -4); g.bezierCurveTo(9, -12, 18, 0, 0, 13); g.fill(); g.restore();
      g.save(); g.translate(x + sh, PY); g.fillStyle = y0 % 40 < 20 ? 'rgba(224,53,59,.2)' : 'rgba(62,142,224,.24)'; g.beginPath(); g.moveTo(-14, -30); g.lineTo(-34, -118); g.lineTo(34, -118); g.lineTo(14, -30); g.fill();
      rr(-19, -30, 38, 60, 8, '#fff'); rr(-14, -20, 28, 10, 3, '#0E2A47'); rr(-19, 4, 38, 13, 0, '#1F5C99'); g.fillStyle = '#fff'; g.font = '700 9px sans-serif'; g.textAlign = 'center'; g.fillText('POLICE', 0, 14); rr(-14, 21, 28, 5, 2, '#0E2A47'); lights(-7); g.restore();
      if (msgT > 0) { g.font = '700 17px sans-serif'; g.textAlign = 'center'; var w = g.measureText(msg).width + 26; rr(180 - w / 2, 14, w, 32, 5, '#0E2A47'); g.fillStyle = '#fff'; g.fillText(msg, 180, 36); }
    }
    function tick(n) {
      if (over) return; var dt = Math.min(.05, (n - (last || n)) / 1000); last = n;
      slow = Math.max(0, slow - dt); fast = Math.max(0, fast - dt); msgT -= dt;
      var v = slow > 0 ? .4 : fast > 0 ? 1.18 : 1, px = 150 * v * (1 + dist * .15) * dt; y0 += px; dist += v * dt / 42; time -= dt / 72; gap -= px;
      if (gap <= 0 && dist < .88) { spawn(); gap = 270 - dist * 30; }
      x += (X[lane] - x) * Math.min(1, dt * 9);
      /* the ambulance drives exactly where the police car drove, a moment later */
      trail.push([y0, x]); while (trail.length > 1 && trail[1][0] <= y0 - (AY - PY)) trail.shift(); if (trail[0][0] <= y0 - (AY - PY)) ax = trail[0][1];
      cars = cars.filter(function (c) {
        c.y += px * (c.k === 'work' ? 1 : c.go ? .9 : .8); var ahead = PY - c.y, near = Math.abs(c.x - x);
        if (c.k !== 'work' && !c.go && near < 30 && ahead > 0 && ahead < 200) { c.go = c.l === 0 ? -1 : c.l === 2 ? 1 : cars.some(function (o) { return o !== c && o.l === 2 && Math.abs(o.y - c.y) < 90; }) ? -1 : 1; moved++; fast = 1.4; msg = moved % 3 === 1 ? 'Thank you, moving aside' : 'The road is opening'; msgT = 1; }
        if (c.go) c.x += c.go * dt * (c.k === 'bus' ? 150 : 210); c.x = Math.max(32, Math.min(328, c.x));
        if (!c.hit && near < 32 && Math.abs(ahead) < (c.k === 'work' ? 44 : c.k === 'bus' ? 64 : 52)) { c.hit = 1; slow = .9; fast = 0; msg = c.k === 'work' ? 'Road works. Go around' : 'Slow down, give them room'; msgT = 1.2; if (c.k === 'work') return false; if (!c.go) c.go = c.l === 0 ? -1 : 1; }
        return c.y < H + 60;
      });
      var m = Math.max(0, Math.round(time * 240)); b.querySelector('.tl').textContent = Math.floor(m / 60) + 'h ' + ('0' + m % 60).slice(-2) + 'm'; b.querySelector('.dl').textContent = Math.min(100, Math.round(dist * 100)) + '%'; b.querySelector('.t').style.width = Math.max(0, time * 100) + '%'; b.querySelector('.d').style.width = Math.min(100, dist * 100) + '%';
      draw();
      var left = Math.floor(m / 60) + 'h ' + ('0' + m % 60).slice(-2) + 'm', many = moved + (moved === 1 ? ' vehicle' : ' vehicles');
      if (dist >= 1) return end('road', 'You cleared the way. The heart is here.', (moved ? moved + (moved === 1 ? ' vehicle' : ' vehicles') + ' moved aside for you, with ' : 'It arrived with ') + Math.floor(m / 60) + 'h ' + ('0' + m % 60).slice(-2) + 'm to spare. ' + shuffle(['When traffic police clear a road like this for an organ, it is called a green corridor. Real ones have crossed whole cities.', 'Police, drivers, pilots, nurses: many hands carry one gift. It begins with one family saying yes.', 'If you ever hear that siren behind you, move aside. A heart may be on its way.'])[0], false, { big: left, unit: 'to spare', line: many + ' moved aside for the heart.', msg: function () { return 'I was the police officer in a green corridor. ' + many + ' moved aside, and the heart reached the hospital with ' + left + ' to spare.\n\nA donated heart has only about four to six hours. When you hear that siren behind you, please move aside.'; }, short: function () { return 'I led an ambulance through a green corridor, and the heart arrived with ' + left + ' to spare. When you hear that siren, please move aside.'; } });
      if (time <= 0) return end('road', 'The heart ran out of time.', 'A heart must reach its new home within about four to six hours. That is why police clear the road. Would you like another try?', true, { big: Math.round(dist * 100) + '%', unit: 'of the way there', line: 'The heart ran out of time. Every minute counts.', msg: function () { return 'I tried to lead a heart through city traffic, and time ran out ' + Math.round(dist * 100) + '% of the way.\n\nA donated heart has only about four to six hours. That is why police make a green corridor. When you hear that siren, please move aside.'; }, short: function () { return 'I tried to lead a donated heart through traffic, and time ran out. When you hear that siren, please move aside.'; } });
      raf = requestAnimationFrame(tick);
    }
    var key = function (e) { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); move(e.key === 'ArrowLeft' ? -1 : 1); } };
    document.addEventListener('keydown', key); b.querySelector('.sg-keys').addEventListener('click', function (e) { var k = e.target.closest('[data-m]'); if (k) move(+k.getAttribute('data-m')); });
    /* a swipe changes lane while the finger is still moving; a long swipe crosses two lanes; a plain tap goes towards the finger */
    var from = null, swiped = false, wide = function () { return cv.getBoundingClientRect().width * .15; };
    cv.addEventListener('pointerdown', function (e) { from = e.clientX; swiped = false; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    cv.addEventListener('pointermove', function (e) { if (from === null) return; var d = e.clientX - from, s = swiped ? wide() * 1.6 : wide(); if (Math.abs(d) >= s) { move(d < 0 ? -1 : 1); from = e.clientX; swiped = true; } });
    cv.addEventListener('pointerup', function (e) { if (from !== null && !swiped) { var r = cv.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * W; if (Math.abs(px - X[lane]) > 24) move(px < X[lane] ? -1 : 1); } from = null; });
    cv.addEventListener('pointercancel', function () { from = null; });
    draw(); raf = requestAnimationFrame(tick);
    return function () { over = true; cancelAnimationFrame(raf); document.removeEventListener('keydown', key); };
  };

  /* ---------- 2. The dinner talk ---------- */
  var WORRY = [
    ['Amma', 'What if the doctors stop trying to save you because you are a donor?', 'They only try to save me. Donation comes up after a separate panel certifies brain death.', ['They might try a little less, but the organs would reach people who really need them.', 'That could happen, so please never tell the hospital that I have pledged my organs.']],
    ['Appa', 'Will our faith allow this?', 'All major religions support it as an act of giving. We can ask our own priest together.', ['Most religions are against it, but this is my own choice and nobody needs to know it.', 'Only a few faiths allow it, so we should keep it quiet from the rest of the family.']],
    ['Amma', 'How will we do the last rites?', 'The body is returned to you with care, and the last rites can happen as usual.', ['The hospital keeps the body, so you would hold the last rites without me there.', 'The last rites would have to wait for some weeks, until the hospital has finished.']],
    ['Paati', 'You are so young. Why talk about this at all?', 'Today is an ordinary, happy day. I want you to know my answer, so you never guess it.', ['Because only young people can donate, so I have to decide on it before I turn forty.', 'Because the hospital asks every patient, and I would have to answer them on my own.']],
    ['Appa', 'Will the hospital send us the bill?', 'No. The family of a donor does not pay for the donation. That cost is not yours.', ['Only for the operation, and the insurance company usually returns it after a while.', 'Yes, but the family that receives the organ pays it back to you some months later.']],
    ['Anna', 'Won\u2019t the organs just go to somebody rich?', 'Buying or selling organs is a crime in India. They go through an official waiting list.', ['Sometimes, but the hospital shares the money with the family of the donor afterwards.', 'Rich patients do go first, but after them the organs reach everyone else on the list.']],
    ['Paati', 'I am old. Who would want anything of mine?', 'There is no fixed upper age, Paati. Doctors decide then, and old eyes can give sight.', ['After sixty only the heart can be given, Paati, and only if you were never unwell.', 'You would need a fitness certificate every year, Paati, and then they may accept you.']],
    ['Amma', 'You already have a card. Why do you need us?', 'Because they will ask you, not my card. In India the family gives the consent.', ['I need two family signatures on the card, or the hospital will not accept it later.', 'I do not need you. The card is a legal order, and every hospital has to follow it.']],
    ['Anna', 'People wake up from comas. What if you do too?', 'A coma is not brain death. Brain death is permanent, and doctors test for it twice.', ['Some people do wake up from brain death, but the chance is so small that I accept it.', 'They wait for a full year to be certain, and only then do they ask you about organs.']]
  ];
  GAMES.talk = function (b) {
    var set = fresh('talk', 4, WORRY.length), at = 0, warm = 0;
    b.innerHTML = '<div class="sg-lamp" aria-hidden="true"><i></i></div><div class="sg-chat" aria-live="polite"></div><div class="sg-opts"></div>';
    var chat = b.querySelector('.sg-chat'), opts = b.querySelector('.sg-opts'), lamp = b.querySelector('.sg-lamp');
    var say = function (who, t, c) { chat.insertAdjacentHTML('beforeend', '<p class="' + c + '">' + (who ? '<b>' + who + '</b>' : '') + t + '</p>'); chat.scrollTop = chat.scrollHeight; };
    function next() {
      if (at >= set.length) { end('talk', warm === 4 ? 'The whole table is with you.' : 'They heard you. That is what counts.', 'You gave ' + warm + ' of 4 answers that were both true and kind. Now have the real talk: it takes less time than this game did.', false, { big: warm + ' of 4', unit: 'true and kind answers', line: warm === 4 ? 'The whole table said yes.' : 'The family heard me out.', msg: function () { return 'I told a family at dinner that I want to be an organ donor, and gave ' + warm + ' of 4 true answers to their questions.\n\nIn India the family is asked for consent. So a card is not enough: tell yours tonight.'; }, short: function () { return 'I answered a family\u2019s questions about organ donation at dinner: ' + warm + ' of 4 right. In India the family gives consent, so tell yours tonight.'; } }); return; }
      var w = WORRY[set[at]]; say(w[0], w[1], 'them'); opts.innerHTML = '';
      shuffle([[w[2], 1], [w[3][0], 0], [w[3][1], 0]]).forEach(function (o) { var k = document.createElement('button'); k.type = 'button'; k.textContent = o[0]; k.addEventListener('click', function () { pick(w, o); }); opts.appendChild(k); });
    }
    function pick(w, o) {
      say('', o[0], 'me'); opts.innerHTML = '';
      if (o[1]) { warm++; lamp.style.setProperty('--w', warm / 4); say(w[0], ['I did not know that.', 'Hmm. That makes sense.', 'Alright. I am listening.', 'You have really thought about this.'][at], 'them'); }
      else say('A better answer', w[2], 'tip');
      at++; opts.innerHTML = '<button type="button" class="on">' + (at < set.length ? 'Go on' : 'Finish dinner') + '</button>'; opts.firstChild.addEventListener('click', next); opts.firstChild.focus({ preventScroll: true });
    }
    next();
  };

  /* ---------- 3. Cut the myths ---------- */
  var SAY = [
    ['Donation disfigures the body', 0, 'It is done with care, like any operation. The body is returned for the last rites.'], ['Rich people get organs first', 0, 'Organs are given through an official waiting list, not by wealth.'], ['Brain death is a deep coma', 0, 'Brain death is death. It is not a coma, and nobody recovers from it.'], ['My religion does not allow it', 0, 'All major religions support donation as an act of giving.'],
    ['The donor’s family has to pay', 0, 'The family does not pay for the donation.'], ['Doctors won’t save a donor', 0, 'Doctors work only to save you. A separate panel certifies brain death.'], ['Only young people can donate', 0, 'There is no fixed upper age. Doctors decide at the time.'], ['A donor card alone is enough', 0, 'Your family gives the consent, so they must know your wish.'],
    ['One donor: up to eight lives', 1], ['Eyes can be donated at home', 1], ['Selling an organ is a crime', 1], ['The family gives the consent', 1], ['People with glasses can donate', 1], ['A panel certifies brain death', 1], ['A kidney can be given in life', 1], ['Pledging takes two minutes', 1]
  ];
  GAMES.kite = function (b) {
    var myths = fresh('myth', 5, 8), facts = fresh('fact', 4, 8).map(function (i) { return i + 8; }), all = shuffle(myths.concat(facts)), wave = 0, cut = 0, wrong = 0, COL = [['#C1272D', '#F2C14E'], ['#1F5C99', '#EAF1F8'], ['#1E7B4F', '#F2C14E'], ['#D9822B', '#fff']];
    b.innerHTML = '<div class="sg-sky"></div><p class="sg-note" aria-live="polite">Read each kite first. There is no hurry.</p><div class="sg-row"><span class="sg-score">0 myths cut</span><button type="button" class="on">These are all true</button></div>';
    var sky = b.querySelector('.sg-sky'), note = b.querySelector('.sg-note'), go = b.querySelector('.sg-row button'), score = b.querySelector('.sg-score');
    function show() {
      if (wave >= 3) { end('kite', cut === 5 && !wrong ? 'A clear sky. You caught every myth.' : 'You cut ' + cut + ' of 5 myths.', 'Myths spread faster than facts, and they cost lives. Pass one true thing on today.', false, { big: cut + ' of 5', unit: 'myths cut', line: wrong ? wrong + (wrong === 1 ? ' true kite was' : ' true kites were') + ' hit by mistake.' : 'Every true kite kept flying.', msg: function () { return 'I cut ' + cut + ' of 5 organ donation myths out of the sky.\n\nHere is one true thing to pass on: donation does not disfigure the body, and the donor\u2019s family does not pay for it.'; }, short: function () { return 'I cut ' + cut + ' of 5 organ donation myths out of the sky. One true thing to pass on: the donor\u2019s family does not pay for the donation.'; } }); return; }
      sky.innerHTML = all.slice(wave * 3, wave * 3 + 3).map(function (i, k) { var c = COL[wave % 4]; return '<button type="button" data-i="' + i + '" style="--d:' + k + '"><svg viewBox="0 0 100 150" aria-hidden="true"><path class="str" d="M50 88c-10 20 12 34 0 62" fill="none" stroke="#5A6B7C" stroke-width="1.6"/><path d="M50 2l44 44-44 44L6 46z" fill="' + c[0] + '"/><path d="M50 2l44 44H6z" fill="' + c[1] + '"/><path d="M50 2v88" stroke="#0E2A47" stroke-width="1.500"/><path d="M40 90h20l-10-10z" fill="' + c[1] + '"/></svg><span>' + SAY[i][0] + '</span></button>'; }).join('');
      go.textContent = 'The rest are true';
    }
    sky.addEventListener('click', function (e) {
      var k = e.target.closest('button'); if (!k || k.disabled) return; var s = SAY[+k.getAttribute('data-i')];
      if (s[1]) { wrong++; k.classList.remove('no'); void k.offsetWidth; k.classList.add('no'); note.innerHTML = '<b>That one is true.</b> Let it fly.'; return; }
      cut++; k.disabled = true; k.classList.add('cut'); score.textContent = cut + (cut === 1 ? ' myth cut' : ' myths cut'); note.innerHTML = '<b>Cut!</b> ' + s[2];
    });
    go.addEventListener('click', function () {
      var left = [].filter.call(sky.querySelectorAll('button:not(:disabled)'), function (k) { return !SAY[+k.getAttribute('data-i')][1]; });
      if (left.length && !go.warned) { go.warned = 1; note.innerHTML = '<b>Look again.</b> There is still a myth up there.'; go.textContent = 'Show me'; return; }
      note.innerHTML = left.length ? '<b>This was a myth:</b> ' + left.map(function (k) { return '“' + SAY[+k.getAttribute('data-i')][0] + '.” ' + SAY[+k.getAttribute('data-i')][2]; }).join(' ') : '<b>Right.</b> New kites are coming up.'; go.warned = 0; wave++; show();
    });
    show();
  };

  /* ---------- 5. Cloudy eyes: the whole page, seen through a clouded cornea ---------- */
  var LEVEL = [['Slightly smoky', 2, .1], ['Cloudy', 4, .2], ['Very cloudy', 7, .32], ['Shapes only', 11, .44], ['Only light and colour', 17, .56]];
  var FIND = [
    ['a button that says Pledge', 'a[href="donorcard.html"]', 'It is a short word on a coloured button. There are many on this page.'],
    ['the helpline number', 'a[href^="tel:"]', 'It starts with 1800. Look for a phone, near the top.'],
    ['an ambulance', '.t-road', 'It is white, with a red stripe and one heart.'],
    ['a kite', '.t-kite', 'Red and yellow, close to the ambassadors.'],
    ['a ball of red wool', '.t-line', 'It sits beside the course books.'],
    ['a child on a swing', '.st-moment.p-tree .st-art', 'Look under a very big green tree.'],
    ['a family at dinner', '.st-moment.p-table .st-art', 'Look for one red lamp in a blue room.'],
    ['a building at night', '.st-moment.p-homes .st-art', 'Look for small yellow windows on dark blue.'],
    ['the donor portraits', '#memorial .hx-donor-rail', 'Look for framed faces in a row, on a quiet pale wall.'],
    ['her face', '.st-eye', 'She is smiling, in a red sari, under a yellow sun.']
  ];
  var fog = null;
  function haze() {
    if (fog) return;
    var body = document.body, seen = function (s) { return [].filter.call(document.querySelectorAll(s), function (e) { var r = e.getBoundingClientRect(); return r.width > 20 && r.height > 10 && getComputedStyle(e).visibility !== 'hidden' && !e.closest('dialog, .st-stage, [inert]'); }); };
    var can = FIND.filter(function (f) { return seen(f[1]).length; }), list = [can[rnd(2)]].concat(shuffle(can.slice(2)).slice(0, 2)), at = 0, hint = 0, found = false, level = 2, start = Date.now(), over = false;
    fog = document.createElement('div'); fog.className = 'sg-fog'; fog.setAttribute('aria-hidden', 'true');
    var p = document.createElement('section'); p.className = 'sg-find'; p.setAttribute('aria-label', 'Cloudy eyes');
    p.innerHTML = '<ol aria-hidden="true"><li></li><li></li><li></li></ol><p class="do" aria-live="polite" tabindex="-1"></p><p class="hi" aria-live="polite"></p><label><span>How cloudy: <b></b></span><input type="range" min="0" max="4" step="1" value="2"></label><div><button type="button" class="h">Give me a hint</button><button type="button" class="c">Clear my sight</button><button type="button" class="nx">Next</button></div>';
    body.appendChild(fog); body.appendChild(p); body.classList.add('touring', 'st-hazy');
    var say = p.querySelector('.do'), tip = p.querySelector('.hi'), range = p.querySelector('input');
    function set() { var l = LEVEL[level]; p.querySelector('label b').textContent = l[0]; range.setAttribute('aria-valuetext', l[0]); fog.style.setProperty('--b', l[1] + 'px'); fog.style.setProperty('--m', l[2]); }
    function dots() { [].forEach.call(p.querySelectorAll('li'), function (l, i) { l.className = i < at ? 'got' : i === at ? 'now' : ''; l.textContent = i < at ? '✓' : i + 1; }); }
    function ask() { hint = 0; found = false; p.classList.remove('yes'); fog.classList.remove('rest'); unmark(); dots(); p.classList.remove('new'); void p.offsetWidth; p.classList.add('new'); say.innerHTML = '<small>' + (at + 1) + ' of ' + list.length + '</small> Find and tap <b>' + list[at][0] + '</b>'; tip.textContent = at ? 'This is a new one. Scroll, and tap it when you see it.' : 'Scroll the page. Tap what you think it is.'; }
    function got(e) {
      found = true; unmark(); e.classList.add('sg-yes'); at++; dots(); p.classList.remove('new'); p.classList.add('yes'); fog.classList.add('rest'); if (navigator.vibrate) try { navigator.vibrate(60); } catch (x) {}
      say.innerHTML = '<b>You found it!</b> ' + list[at - 1][0].charAt(0).toUpperCase() + list[at - 1][0].slice(1) + '.'; var left = list.length - at; tip.textContent = left ? (left === 1 ? 'One more thing to find.' : left + ' more things to find.') : 'That was the last one.';
      var n = p.querySelector('.nx'); n.textContent = left ? 'Find the next one' : 'See clearly again'; n.focus({ preventScroll: true });
    }
    function near() { return seen(list[at][1]).sort(function (a, b) { var d = function (e) { var r = e.getBoundingClientRect(); return Math.abs(r.top + r.height / 2 - innerHeight / 2); }; return d(a) - d(b); })[0]; }
    function unmark() { [].forEach.call(document.querySelectorAll('.sg-glow, .sg-yes'), function (e) { e.classList.remove('sg-glow', 'sg-yes'); }); }
    function help() {
      hint++; var e = near(); if (!e) return; var r = e.getBoundingClientRect(), off = r.top + r.height / 2 - innerHeight / 2, n = Math.round(Math.abs(off) / innerHeight);
      if (hint === 1) tip.textContent = list[at][2];
      else if (hint === 2) tip.textContent = n < 1 ? 'It is on your screen now.' : 'Scroll ' + (off > 0 ? 'down' : 'up') + ' about ' + n + (n === 1 ? ' screen.' : ' screens.');
      else { unmark(); e.classList.add('sg-glow'); e.scrollIntoView({ block: 'center', behavior: root.getAttribute('data-motion') === 'reduce' || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); tip.textContent = 'Someone took your hand. It is the one with the yellow edge.'; }
    }
    function clear(won) {
      if (over) return; over = true; unmark(); removeEventListener('click', tap, true); removeEventListener('keydown', esc, true); p.remove(); fog.classList.add('go');
      var s = Math.max(1, Math.round((Date.now() - start) / 1000));
      setTimeout(function () {
        fog.remove(); fog = null; body.classList.remove('touring', 'st-hazy'); shell('eyes'); box.showModal();
        var how = '', spent = s < 90 ? s + (s === 1 ? ' second' : ' seconds') : Math.round(s / 60) + ' minutes', card = { big: at + ' of ' + list.length, unit: 'things found', line: 'Through a cloudy cornea, in ' + spent + '.', msg: function () { return 'I saw a page through a cloudy cornea and found ' + at + ' of ' + list.length + ' things.' + how + ' For me it lasted ' + spent + '. For someone with corneal blindness it lasts until a cornea is given.\n\nAbout cornea donation\nThe cornea is the clear front of the eye. Eyes can be donated after any death, at home or in hospital, within six to eight hours. It takes about twenty minutes and does not disfigure the face. One pair of corneas can give sight to two people.'; }, short: function () { return 'I saw a page through a cloudy cornea for ' + spent + '. For someone with corneal blindness it lasts until a cornea is given. One pair can give sight to two people.'; } };
        end('eyes', won ? 'You found all three. Look how clear it is now.' : 'Your sight is back.', 'It lasted ' + spent + ' for you. For someone with corneal blindness it lasts until a cornea is given. One person\u2019s eyes can give sight to two people. <small>This is an impression, not an eye test. If your own sight turns cloudy, see an eye doctor.</small>', false, card);
        stars(function (n, word) { how = ' It was ' + word.toLowerCase() + '.'; card.line = word + ' to see. It lasted ' + spent + '.'; card.again(); });
      }, won ? 2600 : 1300);
    }
    function tap(e) {
      if (p.contains(e.target)) return; e.preventDefault(); e.stopImmediatePropagation(); if (!e.target.closest) return;
      if (found) return; var hitEl = e.target.closest(list[at][1]); if (hitEl) { got(hitEl); return; } p.classList.remove('no'); void p.offsetWidth; p.classList.add('no');
      tip.textContent = ['Not that one. Try again.', 'No, something else. Take your time.', 'Close your eyes for a second, then look again.', 'Not quite. A hint might help.'][rnd(4)];
    }
    function esc(e) { if (e.key === 'Escape') { e.preventDefault(); clear(false); } }
    range.addEventListener('input', function () { level = +range.value; set(); }); p.querySelector('.h').addEventListener('click', help); p.querySelector('.c').addEventListener('click', function () { clear(false); }); p.querySelector('.nx').addEventListener('click', function () { if (at === list.length) clear(true); else { ask(); say.focus({ preventScroll: true }); } });
    setTimeout(function () { addEventListener('click', tap, true); }, 50); addEventListener('keydown', esc, true);
    ask(); void fog.offsetWidth; set(); say.focus({ preventScroll: true });
  }

  /* after Cloudy eyes: how hard was it? One tap on five stars, kept on this device only */
  var HARD = ['Very easy', 'A little hard', 'Hard', 'Very hard', 'Almost impossible'], BACK = ['Good. Not everyone waiting for a cornea can say that.', 'And this was only a minute of it.', 'Now think of crossing a road like that.', 'For someone waiting for a cornea, it is this hard every day.', 'For someone waiting for a cornea, this does not end with a tap.'];
  function stars(tell) {
    var g = box.querySelector('.sg-end .sg-eye'); if (!g) return; var d = document.createElement('div'); d.className = 'sg-stars'; d.setAttribute('role', 'group'); d.setAttribute('aria-labelledby', 'sg-sq');
    d.innerHTML = '<b id="sg-sq">How hard was it to see and play?</b><div>' + HARD.map(function (h, i) { return '<button type="button" aria-pressed="false" aria-label="' + (i + 1) + (i ? ' stars, ' : ' star, ') + h + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.900 6.100 6.600.900-4.800 4.600 1.200 6.600L12 17.600l-5.900 3.200 1.200-6.600L2.500 9.600l6.600-.900z"/></svg></button>'; }).join('') + '</div><p class="sc" aria-hidden="true"><span>Easy</span><span>Very hard</span></p><p class="sa" aria-live="polite"></p>';
    g.parentNode.insertBefore(d, g); var bs = [].slice.call(d.querySelectorAll('button'));
    bs.forEach(function (b, i) { b.addEventListener('click', function () { bs.forEach(function (o, k) { o.classList.toggle('on', k <= i); o.setAttribute('aria-pressed', String(k === i)); }); d.querySelector('.sa').innerHTML = '<b>' + HARD[i] + '.</b> ' + BACK[i]; store('hard', [i + 1]); tell(i + 1, HARD[i]); }); });
  }

  /* the picture beside it: the clear spot follows a finger or a mouse */
  var eye = document.querySelector('.st-eye');
  if (eye) { eye.addEventListener('pointermove', function (e) { var r = eye.getBoundingClientRect(); eye.classList.add('hand'); eye.style.setProperty('--x', (e.clientX - r.left).toFixed() + 'px'); eye.style.setProperty('--y', (e.clientY - r.top).toFixed() + 'px'); }); eye.addEventListener('pointerleave', function () { eye.classList.remove('hand'); }); }

  /* ---------- Myth or fact, one at a time, on the page itself ---------- */
  var MF = [
    ['People who wear glasses cannot donate their eyes.', 0, 'They can. Glasses, and even cataract surgery, do not stop eye donation.'],
    ['One person’s eyes can give sight to two people.', 1, 'Each cornea can go to a different person.'],
    ['A person with diabetes can never be a donor.', 0, 'Many can. Doctors check each donor and decide at the time.'],
    ['Skin and heart valves can be donated too.', 1, 'So can bone. These gifts are called tissue donation.'],
    ['A donated heart stays usable for a few days.', 0, 'It has only about four to six hours to reach its new home.'],
    ['You can change your mind after pledging.', 1, 'A pledge is a promise you make freely. Tell your family if it changes.'],
    ['Eye donation takes a whole day.', 0, 'It usually takes about 15 to 20 minutes, and there are no visible gaps.'],
    ['A living person can give part of their liver.', 1, 'The liver can grow back, in the donor and in the person who receives it.'],
    ['If you never pledged, your family cannot say yes.', 0, 'They can. That is why telling them your wish matters so much.'],
    ['A person on a ventilator can be brain dead.', 1, 'The machine moves the air. It cannot bring the brain back.']
  ];
  var mf = document.querySelector('.st-mf');
  if (mf) (function next(moved) {
    var q = MF[fresh('mf', 1, MF.length)[0]];
    mf.innerHTML = '<h3>Myth or fact?</h3><p class="q" tabindex="-1">' + q[0] + '</p><div><button type="button" data-v="0">Myth</button><button type="button" data-v="1">Fact</button></div><p class="a" aria-live="polite"></p>';
    if (moved) mf.querySelector('.q').focus({ preventScroll: true });
    mf.querySelector('div').addEventListener('click', function (e) {
      var b = e.target.closest('[data-v]'); if (!b) return; var ok = +b.getAttribute('data-v') === q[1];
      mf.querySelector('.a').innerHTML = '<b class="' + (ok ? 'ok' : 'no') + '">' + (ok ? 'Right.' : 'Not quite.') + ' It is a ' + (q[1] ? 'fact' : 'myth') + '.</b> ' + q[2];
      this.innerHTML = '<button type="button" class="n">Next one</button><a class="st-go g" href="donorcard.html">Pledge organs</a>'; this.firstChild.addEventListener('click', function (x) { x.stopPropagation(); next(true); }); this.firstChild.focus({ preventScroll: true });
    });
  })(false);

  /* ---------- 4. One line, eight homes ---------- */
  GAMES.line = function (b) {
    var LV = [[4, 4, 2], [5, 5, 3], [5, 6, 3]], lv = 0, lit = 0, hints = 0, began = Date.now(), C, R, path, open, homes, way, down = false;
    b.innerHTML = '<div class="sg-grid" tabindex="0" role="application" aria-label="Puzzle. Use the arrow keys to draw the line."></div><p class="sg-note" aria-live="polite"></p><div class="sg-row"><button type="button" data-a="undo">Undo</button><button type="button" data-a="reset">Start again</button><button type="button" data-a="hint">Hint</button></div>';
    var grid = b.querySelector('.sg-grid'), note = b.querySelector('.sg-note');
    var near = function (i) { var r = [], x = i % C; if (x) r.push(i - 1); if (x < C - 1) r.push(i + 1); if (i >= C) r.push(i - C); if (i < C * (R - 1)) r.push(i + C); return r; };
    function make() {
      C = LV[lv][0]; R = LV[lv][1]; var goal = Math.round(C * R * .8), best = [];
      for (var t = 0; t < 500 && best.length < goal; t++) { var p = [rnd(C * R)], used = {}; used[p[0]] = 1; for (;;) { var o = near(p[p.length - 1]).filter(function (n) { return !used[n]; }); if (!o.length || p.length >= goal) break; o = shuffle(o).sort(function (m, n) { var f = function (q) { return near(q).filter(function (z) { return !used[z]; }).length; }; return Math.random() < .75 ? f(m) - f(n) : 0; }); used[o[0]] = 1; p.push(o[0]); } if (p.length > best.length) best = p; }
      path = best; open = {}; path.forEach(function (i) { open[i] = 1; }); way = [path[0]]; homes = {}; homes[path[path.length - 1]] = 1; shuffle(path.slice(2, -2)).slice(0, LV[lv][2] - 1).forEach(function (i) { homes[i] = 1; });
      grid.style.setProperty('--c', C); grid.innerHTML = Array.from({ length: C * R }, function (_, i) { return '<i data-c="' + i + '" class="' + (!open[i] ? 'tree' : i === path[0] ? 'from' : homes[i] ? 'home' : '') + '"></i>'; }).join('') + '<svg viewBox="0 0 ' + C * 100 + ' ' + R * 100 + '" aria-hidden="true"><polyline fill="none" stroke="#C1272D" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      note.textContent = 'Street ' + (lv + 1) + ' of 3. ' + lit + ' of 8 homes lit.'; paint();
    }
    function paint() {
      grid.querySelector('polyline').setAttribute('points', way.map(function (i) { return (i % C * 100 + 50) + ',' + (Math.floor(i / C) * 100 + 50); }).join(' '));
      [].forEach.call(grid.querySelectorAll('i'), function (e, i) { e.classList.toggle('in', way.indexOf(i) >= 0); e.classList.remove('hint'); });
      if (way.length === path.length) { lit += LV[lv][2]; lv++; down = false; note.innerHTML = '<b>All lit!</b> ' + lit + ' of 8 homes.'; var me = grid; setTimeout(function () { if (!me.isConnected) return; var sec = Math.round((Date.now() - began) / 1000); if (lv < 3) make(); else end('line', 'One line. Eight homes lit.', 'You never lifted your finger. One donor can do the same for up to eight people, with one yes.', false, { big: '8 of 8', unit: 'homes lit', line: 'In ' + (sec < 60 ? sec + ' seconds' : Math.floor(sec / 60) + ' min ' + sec % 60 + ' s') + (hints ? ', with ' + hints + (hints === 1 ? ' hint.' : ' hints.') : ', without a hint.'), msg: function () { return 'I joined eight homes with one line' + (hints ? '.' : ', without a single hint.') + '\n\nOne donor can do the same. A heart, a lung, a liver, a kidney, a pancreas, an intestine, a cornea and skin can each go to a different person.'; }, short: function () { return 'I lit eight homes with one line. One organ donor can save up to eight lives.'; } }); }, 1100); }
    }
    function step(i) { if (way.length === path.length) return; var l = way[way.length - 1]; if (i === l) return; if (i === way[way.length - 2]) way.pop(); else if (open[i] && way.indexOf(i) < 0 && near(l).indexOf(i) >= 0) way.push(i); else return; paint(); }
    var cell = function (e) { var t = document.elementFromPoint(e.clientX, e.clientY); return t && t.hasAttribute && t.hasAttribute('data-c') && grid.contains(t) ? +t.getAttribute('data-c') : -1; };
    grid.addEventListener('pointerdown', function (e) { var i = cell(e); if (i < 0 || way.length === path.length) return; down = true; var k = way.indexOf(i); if (k >= 0) { way = way.slice(0, k + 1); paint(); } else step(i); e.preventDefault(); });
    var mv = function (e) { if (down) { var i = cell(e); if (i >= 0) step(i); } }, up = function () { down = false; };
    grid.addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    grid.addEventListener('keydown', function (e) { var l = way[way.length - 1], d = { ArrowLeft: l % C ? l - 1 : -1, ArrowRight: l % C < C - 1 ? l + 1 : -1, ArrowUp: l - C, ArrowDown: l + C }[e.key]; if (d === undefined) return; e.preventDefault(); if (d >= 0 && d < C * R) step(d); });
    b.querySelector('.sg-row').addEventListener('click', function (e) {
      var a = e.target.getAttribute('data-a'); if (!a || way.length === path.length) return;
      if (a === 'undo' && way.length > 1) { way.pop(); paint(); } if (a === 'reset') { way = [path[0]]; paint(); }
      if (a === 'hint') { hints++; var k = 0; while (k < way.length && way[k] === path[k]) k++; way = way.slice(0, k); paint(); grid.querySelector('[data-c="' + path[k] + '"]').classList.add('hint'); }
    });
    make(); grid.focus({ preventScroll: true });
    return function () { removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
  };
})();
