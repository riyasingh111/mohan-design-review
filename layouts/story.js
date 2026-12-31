/* Our story: the line bends from one theme into the next, and the themes return as you scroll */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); }, $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var root = document.documentElement, hero = $('.lx-hero'), stage = $('.st-stage'); if (!stage) return;
  var still = function () { return root.getAttribute('data-motion') === 'reduce' || matchMedia('(prefers-reduced-motion: reduce)').matches; };
  var TIME = [22500, 8000, 9000, 18000, 11000];                      /* how long each theme stays, in milliseconds */

  /* a phone shows the picture side of the canvas */
  var art = $('.st-art', stage), narrow = matchMedia('(max-width: 899.98px)');
  var fit = function () { art.setAttribute('viewBox', narrow.matches ? '760 4 800 575' : '0 0 1600 620'); }; fit(); narrow.addEventListener('change', fit);

  /* the line: every shape is measured at the same number of points, so one can bend into another */
  var line = $('.st-line'), shapes = line.getAttribute('data-shapes').split('|'), N = 420, small = line.getAttribute('data-small'); var phone = narrow.matches; if (phone) shapes[0] = still() ? line.getAttribute('data-still') : small;
  var E = JSON.parse(line.getAttribute('data-ecg'))[phone ? 'small' : 'big']; (function () { var o = phone && still() ? 1010 : E.x[2]; $('#st-ecg .live').setAttribute('offset', (o - 26) / 1600); $('#st-ecg .gone').setAttribute('offset', (o + 14) / 1600); })();
  var pts = shapes.map(function (d) {
    var p = document.createElementNS('http://www.w3.org/2000/svg', 'path'), a = [], i, q, L; p.setAttribute('d', d); L = p.getTotalLength();
    for (i = 0; i <= N; i++) { q = p.getPointAtLength(L * i / N); a.push(q.x, q.y); } return a;
  }), cur = pts[0].slice(), raf = 0; line.setAttribute('d', shapes[0]);
  function bend(to) {
    cancelAnimationFrame(raf);
    if (still()) { cur = pts[to].slice(); line.setAttribute('d', shapes[to]); return; }
    var from = cur.slice(), t0 = 0;
    (function step(now) {
      if (!t0) t0 = now || performance.now(); var k = Math.min(1, ((now || t0) - t0) / 1150), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, d = 'M', i;
      for (i = 0; i < from.length; i += 2) { cur[i] = from[i] + (pts[to][i] - from[i]) * e; cur[i + 1] = from[i + 1] + (pts[to][i + 1] - from[i + 1]) * e; d += (i ? 'L' : '') + cur[i].toFixed(1) + ' ' + cur[i + 1].toFixed(1); }
      if (k < 1) { line.setAttribute('d', d); raf = requestAnimationFrame(step); } else line.setAttribute('d', shapes[to]);
    })();
  }

  /* one clock runs the opening, so the drawing and the sound can never drift apart (seconds)
     0 healthy, T1 it flutters and slows, T2 flat, T3 the light leaves the red heartbeat and runs along the flat line, T4 it reaches eight people, T5 eight hearts beat together */
  var T1 = 4.2, T2 = 7.8, T3 = 11.2, T4 = 14, T5 = 18.2, GAP = .3, GROW = 1.9, BEAT = .8, STEP = 2.35 * 33;
  var eight = $$('.s-eight', stage), lives = $$('.s-live', stage), node = $('.s-node', stage), soul = $('.s-soul', stage), NS = 'http://www.w3.org/2000/svg', tabs = [], lineTab = null, s0 = 0, frame = 0, snd = null, bits = [], heads = [], veil = [], glow, way, trail, from = Math.max(E.x[1] - 40, phone ? 800 : 0);
  var first = function (i) { return 1236 + 2 + (i * 29) % 46 + 33; };                       /* where the first peak of each new heart stands */
  var when = function (x) { var X = E.x, T = [0, T1, T2, T3], k = x < X[1] ? 0 : x < X[2] ? 1 : 2; return T[k] + (x - X[k]) / (X[k + 1] - X[k]) * (T[k + 1] - T[k]); };
  var where = function (t) { var X = E.x, T = [0, T1, T2, T3], k = t < T1 ? 0 : t < T2 ? 1 : 2; return X[k] + Math.min(1, (t - T[k]) / (T[k + 1] - T[k])) * (X[k + 1] - X[k]); };
  function table(p, n) { var L = p.getTotalLength(), xs = [], i; for (i = 0; i <= n; i++) xs.push(p.getPointAtLength(L * i / n).x); return function (x) { var a = 0, b = n, m; if (x <= xs[0]) return 0; if (x >= xs[n]) return 1; while (b - a > 1) { m = (a + b) >> 1; if (xs[m] < x) a = m; else b = m; } return (a + (x - xs[a]) / (xs[b] - xs[a] || 1)) / n; }; }
  function make(tag, cls) { var e = document.createElementNS(NS, tag); if (cls) e.setAttribute('class', cls); soul.appendChild(e); return e; }
  function light() {
    if (glow) return; way = document.createElementNS(NS, 'path'); way.setAttribute('d', 'M' + from + ' 520H1120'); way.len = way.getTotalLength();
    var i, c; trail = make('path', 't'); trail.setAttribute('d', shapes[0]); trail.setAttribute('pathLength', 1); for (i = 0; i < 5; i++) veil.push(make('path', 'v'));
    for (i = 0; i < 34; i++) { c = make('circle', 'b'); c.setAttribute('r', (1.6 + (i * 7 % 10) * .34).toFixed(1)); bits.push(c); }
    glow = make('circle', 'g'); glow.setAttribute('r', 74); for (i = 0; i < 8; i++) { c = make('circle', 'g'); c.setAttribute('r', 30); heads.push(c); }
  }
  function on(p, off) { p = Math.max(0, Math.min(1, p)); var a = way.getPointAtLength(way.len * p), b = way.getPointAtLength(Math.min(way.len, way.len * p + 2)), dx = b.x - a.x, dy = b.y - a.y, m = Math.sqrt(dx * dx + dy * dy) || 1, w = off * Math.sin(Math.PI * p); return [a.x - dy / m * w, a.y + dx / m * w]; }
  function shine(c, x, y, o) { c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', y.toFixed(1)); c.setAttribute('opacity', o.toFixed(2)); }
  function draw(t) {
    var i, k, x, f, u, q, d;
    if (t < T3) { if (!lineTab) lineTab = table(line, 900); x = where(t); f = lineTab(x); line.style.strokeDasharray = '1 1'; line.style.strokeDashoffset = 1 - f; } else line.style.strokeDasharray = 'none';
    if (phone) { x = where(Math.min(t, T3)); k = Math.min(1480, 760 + x - E.x[0]); if (t > T2) k += (1120 - k) * Math.min(1, (t - T2) / (T3 - T2)); line.setAttribute('transform', 'translate(' + Math.max(0, k - x).toFixed(1) + ' 0)'); }
    stage.classList.toggle('dim', t > T2 + .5 && t < T4 - .15);
    u = (t - (T4 - .35)) / 1.1; node.setAttribute('transform', 'translate(1120 520) scale(' + (u <= 0 ? 0 : u < .4 ? 2.4 * u / .4 : u < 1 ? 2.4 - 1.4 * (u - .4) / .6 : 1).toFixed(2) + ') translate(-1120 -520)');
    var lit = t > T3 - .1 && t < T5; soul.setAttribute('display', lit ? 'inline' : 'none'); if (t > T2 && t < T3) { light(); i = tabs.length; if (i < 8) tabs.push(table(eight[i], 160)); }
    if (lit) {
      light(); u = Math.max(0, (t - T3) / (T4 - T3)); u = (u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2); if (t > T4) u = 1 + (t - T4) * .7; var a0 = lineTab(from + (1120 - from) * Math.max(0, Math.min(1, u - .5))), a1 = lineTab(from + (1120 - from) * Math.min(1, u)); var fade = Math.min(1, (t - T3 + .1) / .6);
      q = on(u, 0); glow.setAttribute('r', (t > T4 ? 74 - 44 * Math.min(1, (t - T4) / (7 * GAP)) : 34 + 40 * fade).toFixed(1)); shine(glow, q[0], q[1], t > T4 ? Math.max(0, Math.min(1, (T4 + 7 * GAP + .4 - t) / .8)) : fade); trail.style.strokeDasharray = Math.max(.0001, a1 - a0).toFixed(4) + ' 2'; trail.style.strokeDashoffset = (-a0).toFixed(4); trail.setAttribute('opacity', (fade * (t > T4 ? Math.max(0, 1 - (t - T4) / 1.2) : 1)).toFixed(2));
      veil.forEach(function (v, n) { d = ''; for (k = 0; k <= 22; k++) { var p = u - .42 * k / 22; if (p < 0) break; if (p > 1) continue; q = on(p, Math.sin(p * 11 + n * 1.6 + t * 1.7) * (5 + n * 4)); d += (d ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); } v.setAttribute('d', d || 'M0 0'); v.setAttribute('opacity', (fade * (.95 - n * .13)).toFixed(2)); });
      bits.forEach(function (c, n) { var p = u - (n * 13 % 34) / 34 * .5; if (p <= 0 || p >= 1) { c.setAttribute('opacity', 0); return; } q = on(p, Math.sin(n * 2.4 + t * (1 + n % 3 * .4)) * (6 + n % 5 * 6)); shine(c, q[0], q[1], .45 + .5 * Math.sin(t * 5 + n) * Math.sin(t * 5 + n)); });
    }
    for (i = 0; i < 8; i++) {
      u = (t - T4 - i * GAP) / GROW; if (u >= 0 && !tabs[i]) while (tabs.length <= i) tabs.push(table(eight[tabs.length], 160));
      f = u <= 0 ? 0 : u >= 1 ? 1 : tabs[i](1120 + 600 * u); eight[i].style.opacity = u <= 0 ? 0 : 1; eight[i].style.strokeDasharray = f < 1 ? '1 1' : 'none'; eight[i].style.strokeDashoffset = f < 1 ? 1 - f : 0;
      if (lit) { if (u > 0 && u < 1) { q = eight[i].getPointAtLength(eight[i].getTotalLength() * f); shine(heads[i], q.x, q.y, 1); } else heads[i].setAttribute('opacity', 0); }
      if (t > T5 - 1.9 && u >= 1) { k = (t - T5 + 1.9) % 6.4 - 1.9; x = first(i) + k / BEAT * STEP; f = tabs[i](x); lives[i].style.strokeDashoffset = .0175 - f; lives[i].style.opacity = x > 1122 && x < 1640 ? 1 : 0; } else lives[i].style.opacity = 0;
    }
  }
  function settle() { cancelAnimationFrame(frame); frame = 0; line.style.strokeDasharray = line.style.strokeDashoffset = ''; line.removeAttribute('transform'); node.removeAttribute('transform'); soul.setAttribute('display', 'none'); stage.classList.remove('dim'); eight.forEach(function (e) { e.style.cssText = e.style.cssText.replace(/(opacity|stroke-dash[a-z]+):[^;]+;?/g, ''); }); lives.forEach(function (e) { e.style.opacity = 0; }); }
  function now() { return snd ? Math.max(0, snd.ac.currentTime - snd.t0) : (performance.now() - s0) / 1000; }
  function tick() { if (still()) { settle(); return; } if (root.getAttribute('data-splash') === 'on') s0 = performance.now(); if (!hold.away || snd) draw(now()); frame = requestAnimationFrame(tick); }
  function play() { settle(); s0 = performance.now(); if (still()) return; draw(0); frame = requestAnimationFrame(tick); }

  var pics = $$('.st-pic', stage), says = $$('.st-say', stage), steps = $$('[data-st]'), bar = $('.st-steps'), pause = $('.st-pause'), at = 0, timer = 0, left = 0, since = 0;
  var hold = { off: still(), hover: false, focus: false, away: false, typing: false, splash: root.getAttribute('data-splash') === 'on' }, want = false;
  function free() { for (var k in hold) if (hold[k]) return false; return !document.hidden && !$('dialog[open]') && !document.body.classList.contains('touring'); }
  function run() { clearTimeout(timer); if (since) { left -= Date.now() - since; since = 0; } var go = free(); bar.style.setProperty('--run', go ? 'running' : 'paused'); if (go) { since = Date.now(); timer = setTimeout(function () { since = 0; if (free()) show((at + 1) % pics.length); else { left = 600; run(); } }, Math.max(300, left)); } }
  function show(i, byHand) {
    if (i !== 0) { settle(); hush(); } if (i !== at) { at = i; stage.setAttribute('data-s', i); if (i || still()) bend(i); else { cancelAnimationFrame(raf); cur = pts[0].slice(); line.setAttribute('d', shapes[0]); } } if (i === 0) { hush(); play(); if (want) sound(); }
    [pics, says].forEach(function (g) { g.forEach(function (x, k) { x.classList.toggle('on', k === i); if (k === i) x.removeAttribute('inert'); else x.setAttribute('inert', ''); }); });
    $$('.s-frame', stage).forEach(function (f) { f.setAttribute('tabindex', i === 2 ? '0' : '-1'); });
    steps.forEach(function (b, k) { b.classList.toggle('past', k < i); if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    left = TIME[i]; since = 0; bar.style.setProperty('--t', TIME[i] + 'ms'); bar.classList.remove('go'); void bar.offsetWidth; if (!still()) bar.classList.add('go'); run();
  }
  var set = function (k, v) { if (hold[k] === v) return; hold[k] = v; run(); };
  steps.forEach(function (b, i) { b.addEventListener('click', function () { show(i, true); }); });
  var label = function () { pause.setAttribute('aria-pressed', String(hold.off)); pause.setAttribute('aria-label', hold.off ? 'Play the story' : 'Pause the story'); };
  pause.addEventListener('click', function () { set('off', !hold.off); label(); if (hold.off) quiet(); });
  if (matchMedia('(hover: hover)').matches) { stage.addEventListener('mouseenter', function () { set('hover', true); }); stage.addEventListener('mouseleave', function () { set('hover', false); }); }
  hero.addEventListener('focusin', function (e) { set('focus', e.target.matches(':focus-visible') && !e.target.closest('.st-steps')); }); hero.addEventListener('focusout', function () { set('focus', false); });
  document.addEventListener('visibilitychange', run);
  var x0 = null, y0 = 0; stage.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  stage.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 50 && Math.abs(dx) > 1.6 * Math.abs(dy)) show((at + (dx < 0 ? 1 : pics.length - 1)) % pics.length, true); }, { passive: true });
  stage.addEventListener('keydown', function (e) { var f = e.target.closest('.s-frame'); if (f && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); f.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
  label(); show(0);
  if (hold.splash) new MutationObserver(function (m, o) { if (root.getAttribute('data-splash') !== 'on') { o.disconnect(); s0 = performance.now(); set('splash', false); } }).observe(root, { attributes: true, attributeFilter: ['data-splash'] });

  /* the sound is made here, not downloaded, so every beep sits exactly on its peak. It plays only when someone asks */
  var hear;
  function face() { if (!hear) return; hear.setAttribute('aria-pressed', String(want)); hear.setAttribute('aria-label', want ? 'Turn off the heartbeat sound' : 'Turn on the heartbeat sound'); }
  function hush() { if (!snd) return; var a = snd.ac, t = now(); snd = null; s0 = performance.now() - t * 1000; try { a.close(); } catch (e) {} }
  function quiet() { want = false; hush(); face(); }
  function sound() {
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    var ac = new AC(), t0 = ac.currentTime + .12, out = ac.createGain(), lim = ac.createDynamicsCompressor(), i; out.gain.value = .6; out.connect(lim); lim.connect(ac.destination); if (ac.resume) ac.resume();
    var tone = function (at, len, hz, vol, inn, off, side) { var o = ac.createOscillator(), g = ac.createGain(), a = t0 + at; o.frequency.value = hz; g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(vol, a + inn); g.gain.setValueAtTime(vol, Math.max(a + inn, a + len - off)); g.gain.linearRampToValueAtTime(0, a + len); o.connect(g); if (side && ac.createStereoPanner) { var p = ac.createStereoPanner(); p.pan.value = side; g.connect(p); p.connect(out); } else g.connect(out); o.start(a); o.stop(a + len + .02); return o; };
    var beep = function (at, hz, vol, len, side) { tone(at, len || .11, hz, vol, .006, .03, side); tone(at, len || .11, hz * 2, vol * .12, .006, .03, side); };   /* a bedside monitor */
    var thump = function (at, vol) { [[0, 1], [.27, .65]].forEach(function (b) { tone(at + b[0], .16, 95, vol * b[1], .012, .13).frequency.exponentialRampToValueAtTime(48, t0 + at + b[0] + .14); }); };                 /* lub, dub */
    E.r.forEach(function (x) { beep(when(x), 960, .3); thump(when(x), .4); });                                          /* healthy: one clear beep on every tall peak */
    E.f.forEach(function (c) { beep(when(c[0]), 560 + 400 * c[1], .05 + .19 * c[1], .06); });                            /* flutter: quick and uneven, then weaker, lower and slower */
    tone(T2, T3 - T2 + 1.1, 480, .2, .03, 1.2); tone(T2, T3 - T2 + 1.1, 960, .035, .03, 1.2);                            /* flat: one long, unbroken tone */
    [220, 277.2, 329.6, 440, 554.4].forEach(function (hz, n) { tone(T3 + n * .3, 8.6 - n * .3, hz, .05, 1.8, 4, (n - 2) * .3); tone(T3 + n * .3, 8.6 - n * .3, hz * 1.003, .035, 1.8, 4, (2 - n) * .3); });  /* the light: a soft chord that opens */
    [880, 1108.7, 1318.5, 1760, 1318.5, 1760, 2217.5].forEach(function (hz, n) { tone(T3 + .5 + n * .33, 1.3, hz, .028, .02, 1.25, n % 2 ? .4 : -.4); });
    for (i = 0; i < 8; i++) beep(T4 + i * GAP + (first(i) - 1120) / 600 * GROW, 960, .24, .11, (i - 3.5) * .16);          /* eight hearts begin, one after another */
    for (i = 0; i < 5; i++) { beep(T5 + i * BEAT, 960, .3); thump(T5 + i * BEAT, .45); }                                  /* and then beat together */
    snd = { ac: ac, t0: t0 };
  }
  (function seat(n) { var side = $('#mft'); hear = $('.st-hear'); if (!hear) return; if (!side) { if (n < 60) setTimeout(function () { seat(n + 1); }, 120); return; } var spot = function () { if (narrow.matches) stage.appendChild(hear); else side.insertBefore(hear, $('#mft-list', side)); }; spot(); narrow.addEventListener('change', spot); hear.hidden = !!hold.away; face();
    hear.addEventListener('click', function () { if (want) { quiet(); return; } want = true; face(); if (hold.off && !still()) { set('off', false); label(); } if (still()) { bend(0); show(0); } else show(0); }); })(0);
  document.addEventListener('visibilitychange', function () { if (document.hidden) quiet(); });

  /* the giver: she swings from one waiting person to the next. Each receives a different gift, and lights up */
  $$('.st-pic.p-tree').forEach(function (pic) {
    var her = $('.g-her', pic), halo = $('.g-halo', pic), bag = $('.g-bag', pic), cane = $('.g-cane', pic), ropes = $$('.g-ropes path', pic), all = $$('.g-one', pic), gifts = $$('.g-gift', pic); if (!her || all.length !== 8) return;
    var X = all.map(function (g) { return +g.getAttribute('data-x'); }), lit = all.map(function (g) { return $('.g-lit', g); }), names = all.map(function (g) { return $$('.g-name', g); }), S = 1.6, D = 1.4, TOP = 222, LEN = 192, raf2 = 0, t1 = 0;
    var small2 = all.map(function (g) { return +g.getAttribute('data-z') < .9; }), c01 = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, ease = function (v) { v = c01(v); return v * v * (3 - 2 * v); };
    function pose(t) {
      var k = Math.floor((t - S) / D), u = (t - S) / D - k, from, to, px, sx, dx, y, T8 = S + 7 * D + 1, bye = ease((t - T8 - 1.9) / 2);
      if (k < 0) { from = X[0] - 80; to = X[0]; u = t / S; } else if (k > 6) { from = X[7]; to = t > T8 ? 1160 : X[7]; u = t > T8 ? (t - T8) / 2.2 : 1; } else { from = X[k]; to = X[k + 1]; }
      px = from + (to - from) * ease((u - .12) / .62); sx = from + (to - from) * ease((u - .3) / .66); if (t > T8) { px = from + (to - from) * ease(u); sx = from + (to - from) * ease(u - .09); }
      var since = k < 0 ? 0 : k > 6 ? (t > T8 ? 9 : t - S - 7 * D) : u * D; sx += (k < 0 ? 0 : 11) * Math.sin(since * 6.2) * Math.exp(-since * 2.1);
      dx = sx - px; y = TOP + Math.sqrt(LEN * LEN - dx * dx) - 70 * bye;
      her.setAttribute('transform', 'translate(' + sx.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + (-Math.atan(dx / LEN) * 57.3).toFixed(1) + ')');
      var o = c01(t / .7) * (1 - bye); her.setAttribute('opacity', o.toFixed(2)); halo.setAttribute('opacity', (.55 + .45 * Math.min(1, bye * 2)).toFixed(2));
      ropes.forEach(function (p, n) { var w = n ? 17 : -17; p.setAttribute('d', 'M' + (px + w * .8).toFixed(1) + ' ' + TOP + 'L' + (sx + w).toFixed(1) + ' ' + y.toFixed(1)); p.setAttribute('opacity', o.toFixed(2)); });
      var gone = 0;
      all.forEach(function (g, i) {
        var a = t - S - i * D - .08, v = c01(a / .6), e = ease(v), got = ease((a - .5) / .45); if (a > 0) gone++;
        gifts[i].setAttribute('opacity', a <= 0 ? 0 : 1); gifts[i].setAttribute('transform', 'translate(' + (X[i] + 16 * (1 - e)).toFixed(1) + ' ' + (392 + ((small2[i] ? 524 : 513) - 392) * e * e).toFixed(1) + ') scale(' + (.6 + (small2[i] ? .32 : .5) * e).toFixed(2) + ')');
        lit[i].setAttribute('opacity', got.toFixed(2)); if (i === 6) cane.setAttribute('opacity', (1 - got).toFixed(2)); names[i].forEach(function (n) { n.setAttribute('opacity', got.toFixed(2)); });
        g.setAttribute('transform', 'translate(' + X[i] + ' ' + (548 - 7 * Math.sin(Math.PI * c01((a - .5) / .5))).toFixed(1) + ')');
      });
      bag.setAttribute('transform', 'translate(546 606) scale(' + (1 - .075 * gone).toFixed(3) + ') translate(-546 -606)');
    }
    function end2() { pose(S + 6.5 * D); gifts.concat(lit).forEach(function (g) { g.setAttribute('opacity', 1); }); pose(S + 7 * D + 3.4); bag.setAttribute('opacity', 1); }
    function move() { if (still()) { end2(); return; } var t = (performance.now() - t1) / 1000; pose(t); if (t < S + 7 * D + 5.2) raf2 = requestAnimationFrame(move); }
    function go() { cancelAnimationFrame(raf2); if (!pic.classList.contains('on')) return; if (still()) { end2(); return; } t1 = performance.now(); pose(0); raf2 = requestAnimationFrame(move); }
    var was2 = pic.classList.contains('on'); new MutationObserver(function () { var is = pic.classList.contains('on'); if (is !== was2) { was2 = is; go(); } }).observe(pic, { attributes: true, attributeFilter: ['class'] });
    if (still()) end2(); else pose(0); if (was2) go();
  });

  /* scenes further down arrive when you reach them and leave when you pass */
  var seen = 'IntersectionObserver' in window, scenes = $$('.st-moment .st-pic');
  if (!seen) scenes.forEach(function (s) { s.classList.add('on'); });
  else {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting || !narrow.matches) $('.st-pic', e.target).classList.toggle('on', e.isIntersecting); }); }, { rootMargin: narrow.matches ? '0px 0px -12% 0px' : '-22% 0px -22% 0px' });
    $$('.st-moment').forEach(function (m) { io.observe(m); });
    new IntersectionObserver(function (es) { var gone = !es[es.length - 1].isIntersecting; set('away', gone); if (hear) hear.hidden = gone; if (gone) quiet(); }, { threshold: .15 }).observe(stage);
  }

  /* the thread draws itself down the page */
  var parts = $$('.st-moment, :is(.hx-sec, .hx-memorial):has(> .lx-chap)'), busy = false;
  function thread() { busy = false; var h = innerHeight * .72; parts.forEach(function (s) { var r = s.getBoundingClientRect(); s.style.setProperty('--p', Math.max(0, Math.min(1, (h - r.top) / r.height)).toFixed(3)); }); }
  addEventListener('scroll', function () { if (!busy) { busy = true; requestAnimationFrame(thread); } }, { passive: true }); addEventListener('resize', thread); thread();

  /* numbers count again every time you come back to them, from above or below */
  var fmt = function (n) { return Math.round(n).toLocaleString('en-IN'); };
  if (seen && !still()) $$('.hx-stats, .hx-fig-nat, #state-rail').forEach(function (g) {
    var state = 'first';
    var play = function () { $$('[data-count]', g).forEach(function (b) { var to = +b.getAttribute('data-count'), t0 = 0; (function step(n) { if (state !== 'on') return; if (!t0) t0 = n || performance.now(); var q = Math.min(1, ((n || t0) - t0) / 1600); b.textContent = fmt(to * (1 - Math.pow(1 - q, 3))); if (q < 1) requestAnimationFrame(step); })(); }); };
    new IntersectionObserver(function (es) {
      var e = es[es.length - 1];
      if (e.intersectionRatio >= .3) { if (state === 'off') { state = 'on'; play(); } else if (state === 'first') state = 'seen'; }
      else if (!e.isIntersecting && state !== 'first') { state = 'off'; $$('[data-count]', g).forEach(function (b) { b.textContent = '0'; }); }
    }, { threshold: [0, .3] }).observe(g);
  });

  /* top and bottom of the page, inside the share panel */
  (function add(tries) {
    var ul = $('#mft-list'); if (!ul) { if (tries < 40) setTimeout(function () { add(tries + 1); }, 150); return; }
    var li = document.createElement('li'); li.className = 'st-top';
    li.innerHTML = '<button type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V5M5.5 11.5L12 5l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg><span></span></button>';
    ul.insertBefore(li, ul.firstChild);
    var b = $('button', li), say = $('span', li), low = null;
    var mark = function () { var d = scrollY > innerHeight * .8; if (d === low) return; low = d; document.body.classList.toggle('st-low', d); say.textContent = d ? 'Back to top' : 'Go to the end'; b.setAttribute('aria-label', say.textContent); };
    b.addEventListener('click', function () { scrollTo({ top: low ? 0 : document.documentElement.scrollHeight, behavior: still() ? 'auto' : 'smooth' }); });
    addEventListener('scroll', mark, { passive: true }); mark();
  })(0);

  /* the menu can sit on top or down the side: the visitor chooses, and we remember */
  var mb = $('.megabar'), list = mb && $('.wrap > ul', mb);
  if (list) {
    var KEY = 'mf-st-menu', tog = document.createElement('li'); tog.className = 'st-mtog';
    tog.innerHTML = '<button type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="ln" d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path class="cr" d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg><span></span></button>';
    list.insertBefore(tog, list.firstChild);
    var sideMenu = function (on) { document.body.classList.toggle('st-side', on); $('span', tog).textContent = on ? 'Close side menu' : 'Side menu'; $('button', tog).setAttribute('aria-expanded', String(on)); $('button', tog).setAttribute('aria-label', $('span', tog).textContent); $('button', tog).title = on ? '' : 'Menu'; $$('li.open', mb).forEach(function (o) { o.classList.remove('open'); var t = $('.top', o); if (t) t.setAttribute('aria-expanded', 'false'); }); dispatchEvent(new Event('resize')); };
    var kept = false; try { kept = localStorage.getItem(KEY) === 'side'; } catch (e) {}
    var big = matchMedia('(min-width: 1180px)'); sideMenu(kept && big.matches);
    $('button', tog).addEventListener('click', function () { var on = !document.body.classList.contains('st-side'); sideMenu(on);
      /* the menu slides in under the mouse: do not let that open a panel by itself */
      mb.classList.add('st-quiet'); setTimeout(function () { $$('li.open', mb).forEach(function (o) { o.classList.remove('open'); }); mb.classList.remove('st-quiet'); }, 450); mb.scrollTop = 0;
      if (big.matches) try { localStorage.setItem(KEY, on ? 'side' : 'top'); } catch (e) {} });
    document.addEventListener('click', function (e) { if (!big.matches && document.body.classList.contains('st-side') && !mb.contains(e.target)) sideMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !big.matches && document.body.classList.contains('st-side')) { sideMenu(false); $('button', tog).focus(); } });
  }

  var ss = $('.megabar .hx-rail-search span'); if (ss) ss.textContent = 'Search';
  var pm = $('.hx-mbar-menu'); if (pm) pm.insertAdjacentHTML('beforeend', '<span>Menu</span>');

  /* Activities in the bottom row and Events in the four tiles each open their own half of the section */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('.d-act, .hx-quick .q-cal'); if (!a) return; var b = $(a.matches('.d-act') ? '.hx-hap-seg button:not([data-hap="up"])' : '.hx-hap-seg [data-hap="up"]'); if (b) b.click();
  });

  /* the assistant and the search know the new full name too */
  [window.MF_KB, window.MF_INDEX].forEach(function (l) { (l || []).forEach(function (o) { ['x', 'd'].forEach(function (k) { if (o[k]) o[k] = o[k].replace(/Multi Organ Harvesting Aid Network/g, 'Multi Organ Hope and Advocacy Network'); }); }); });

  /* organise an activity: four short answers become a ready WhatsApp message to the Foundation's WhatsApp number */
  var WA = '919444325157', plan = null, opened = null;
  function day(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function organise(from) {
    opened = from;
    if (!plan) {
      plan = document.createElement('dialog'); plan.className = 'st-pop st-plan'; plan.setAttribute('aria-labelledby', 'st-plan-h'); document.body.appendChild(plan);
      plan.innerHTML = '<button type="button" class="st-x" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button><h2 id="st-plan-h">Plan an activity with us</h2><p>Your answers go into a WhatsApp message. You can read it before you send it.</p><form novalidate>' +
        '<label>What would you like to do?<select name="what" required><option value="">Choose one</option><option>Awareness talk</option><option>Donor card camp</option><option>Walk, run or cycle rally</option><option>Stall at an event</option><option>Street play or performance</option><option>Something else</option></select></label>' +
        '<label>Where?<input name="place" required maxlength="120" autocomplete="off" placeholder="School, office or area, and city"></label>' +
        '<div><label>When?<input name="date" type="date"></label><label>How many people?<select name="size"><option value="">Not sure yet</option><option>Up to 50</option><option>50 to 200</option><option>200 to 500</option><option>More than 500</option></select></label></div>' +
        '<p class="er" role="alert"></p><button type="submit" class="st-go g"><svg aria-hidden="true"><use href="#i-wa"/></svg>Open WhatsApp</button></form>';
      plan.addEventListener('click', function (e) { if (e.target === plan || e.target.closest('.st-x')) plan.close(); });
      plan.addEventListener('close', function () { if (opened && opened.isConnected) opened.focus({ preventScroll: true }); });
      $('form', plan).addEventListener('input', function (e) { if (e.target.getAttribute('aria-invalid') === 'true' && e.target.value.trim()) { e.target.setAttribute('aria-invalid', 'false'); $('.er', plan).textContent = ''; } });
      $('form', plan).addEventListener('submit', function (e) {
        e.preventDefault(); var f = e.target, v = function (n) { return f.elements[n].value.trim(); }, er = $('.er', plan), miss = !v('what') ? 'what' : !v('place') ? 'place' : '';
        ['what', 'place'].forEach(function (n) { f.elements[n].setAttribute('aria-invalid', String(n === miss)); });
        if (miss) { er.textContent = miss === 'what' ? 'Please choose what you would like to do.' : 'Please tell us the place.'; f.elements[miss].focus(); return; } er.textContent = '';
        var d = v('date'), say = ['Hello MOHAN Foundation, I would like to organise an organ donation activity.', '', 'What: ' + v('what'), 'Place: ' + v('place')];
        say.push('Date: ' + (d ? new Date(d + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Not decided yet')); say.push('People: ' + (v('size') || 'Not sure yet')); say.push('', 'Please tell me how we can plan it together.');
        window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(say.join('\n')), '_blank', 'noopener'); plan.close();
      });
    }
    var on = $('#up-strip [data-k][aria-pressed="true"]'), now = new Date(), inp = $('[name="date"]', plan); now.setHours(0, 0, 0, 0); inp.min = day(now);
    if (on && +on.getAttribute('data-k') >= +now) inp.value = day(new Date(+on.getAttribute('data-k')));
    $('.er', plan).textContent = ''; plan.showModal(); $('h2', plan).setAttribute('tabindex', '-1'); $('h2', plan).focus({ preventScroll: true });
  }
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-organise], #up-list a[href^="help-us-conduct"]'); if (!b) return; e.preventDefault(); organise(b); });

  /* plain words, wherever a shared script writes its own */
  function train() { $$('.hx-am-hero em').forEach(function (e) { if (/journey/.test(e.textContent)) e.textContent = 'Join the training'; }); } train(); window.addEventListener('load', train);
  $$('.hx-states-rail b').forEach(function (b) { if (/^[\u2013\u2014]$/.test(b.textContent.trim())) b.textContent = ''; });
  document.addEventListener('click', function () { setTimeout(function () {
    $$('a[href="brain-death.html"]').forEach(function (a) { if (a.textContent === 'Learn more') a.textContent = 'What brain death means'; });
    $$('[data-salute]').forEach(function (b) { if (b.textContent.charAt(0) === '\u2713') b.textContent = 'Saluted'; });
  }, 0); });

  /* a calmer phone: long parts start short, and open with one tap. Nothing is taken away */
  function foldUp(box, items, from, more, less) {
    if (!box || items.length <= from) return; var b = document.createElement('button'); b.type = 'button'; b.className = 'st-fold'; b.setAttribute('aria-expanded', 'false'); b.textContent = more;
    items.slice(from).forEach(function (x) { x.classList.add('st-hid'); }); box.classList.add('st-folds'); box.insertAdjacentElement('afterend', b);
    b.addEventListener('click', function () { var on = box.classList.toggle('st-openup'); b.setAttribute('aria-expanded', String(on)); b.textContent = on ? less : more; if (!on) box.scrollIntoView({ block: 'nearest' }); });
  }
  foldUp($('.hx-states-rail'), $$('.hx-states-rail > *'), 4, 'Show every state', 'Show fewer states');
  var form = $('#dc-form'); if (form) foldUp(form, $$(':scope > *', form).filter(function (x) { return x.tagName !== 'H3'; }), 1, 'Fill in the rest of the card', 'Show less');

  /* phone: the menu sits above everything, the two big buttons come after the search, the helpline is the middle of the bottom bar */
  var drawer = $('#drawer'); if (drawer) document.body.appendChild(drawer);
  var duo = $('.hx-mh-btns'), under = $('.lx-under'); if (duo && under) { under.appendChild(duo); }
  var dock = $('.dock'), call = dock && $('.d-call', dock), ask = dock && $('.d-ask', dock); if (call && ask) { $$('a', dock).forEach(function (a) { if (a !== call) dock.insertBefore(a, ask); }); dock.insertBefore(call, ask); var act = $('.d-act', dock); if (act) dock.insertBefore(act, ask); }
  [['.p-homes', '822 42 716 494'], ['.p-table', '762 0 790 570'], ['.p-tree', '770 44 780 546']].forEach(function (v) { var s = $('.st-moment' + v[0] + ' > .st-art'); if (s) { var was = s.getAttribute('viewBox'), set = function () { s.setAttribute('viewBox', narrow.matches ? v[1] : was); }; set(); narrow.addEventListener('change', set); } });

  /* rows that move: a bar underneath shows there is more, how far along you are, and can be dragged */
  var touch = matchMedia('(hover: none)');
  function barFor(r) {
    var b = document.createElement('div'), t = document.createElement('i'), ctrl = r.matches('.hx-slides') && $('.hx-banner-ctrl'), due = false, held = false; b.className = 'st-bar'; b.setAttribute('aria-hidden', 'true'); b.appendChild(t);
    if (ctrl) ctrl.appendChild(b); else r.parentNode.insertBefore(b, r.nextSibling);
    var loop = function () { var c = $('.clone', r); return c && c.offsetWidth ? c.offsetLeft - r.children[0].offsetLeft : 0; };
    var paint = function () { due = false; var L = loop(), all = L || r.scrollWidth, w = Math.max(.12, Math.min(1, r.clientWidth / all)), p = L ? (r.scrollLeft % L) / L : r.scrollLeft / Math.max(1, all - r.clientWidth); b.hidden = !L && r.scrollWidth <= r.clientWidth + 8; t.style.width = w * 100 + '%'; t.style.left = Math.max(0, Math.min(1, p)) * (1 - w) * 100 + '%'; };
    var soon = function () { if (!due) { due = true; requestAnimationFrame(paint); } };
    r.addEventListener('scroll', soon, { passive: true }); addEventListener('resize', soon); addEventListener('load', soon); soon(); setTimeout(soon, 800);
    var drag = function (e) { var q = b.getBoundingClientRect(), L = loop(), w = t.offsetWidth, k = Math.max(0, Math.min(1, (e.clientX - q.left - w / 2) / Math.max(1, q.width - w))); r.dispatchEvent(new Event('pointerdown')); r.scrollTo({ left: k * (L ? L - 1 : r.scrollWidth - r.clientWidth), behavior: 'instant' }); };
    b.addEventListener('pointerdown', function (e) { held = true; try { b.setPointerCapture(e.pointerId); } catch (x) {} r.classList.add('st-held'); drag(e); }); b.addEventListener('pointermove', function (e) { if (held) drag(e); });
    ['pointerup', 'pointercancel'].forEach(function (n) { b.addEventListener(n, function () { held = false; r.classList.remove('st-held'); }); });
    /* a finger is not a mouse: after a touch the row waits a moment, then moves on, instead of stopping for good */
    if (touch.matches) ['mouseenter', 'focusin'].forEach(function (n) { addEventListener(n, function (e) { if (e.target === r || (n === 'focusin' && r.contains(e.target))) e.stopImmediatePropagation(); }, true); });
  }
  $$('.hx-slides, #amb-rail, #donors, #act-stories, .hx-courses, .hx-involve, .hx-promo-track').forEach(barFor);

  /* transplant centres: one search, one organ list, one row of states with its bar */
  var of = $('#organ-filter'), mm = $('#map-matches'), tools = $('.hx-maptools');
  if (of && tools) {
    var pick = document.createElement('label'); pick.className = 'st-organ'; pick.innerHTML = '<span class="sr-only">Which organ?</span><select>' + $$('button', of).map(function (b) { var o = b.getAttribute('data-organ'); return '<option value="' + o + '">' + (o === 'All' ? 'Any organ' : o) + '</option>'; }).join('') + '</select>';
    var sel = $('select', pick); tools.insertBefore(pick, of); sel.addEventListener('change', function () { var b = $$('button', of).filter(function (x) { return x.getAttribute('data-organ') === sel.value; })[0]; if (b) b.click(); });
    var same = function () { var b = $('[aria-pressed="true"]', of); if (b) sel.value = b.getAttribute('data-organ'); }; new MutationObserver(same).observe(of, { subtree: true, attributes: true, attributeFilter: ['aria-pressed'] });
    var mt = $('.hx-maptoggle'), home = mt && mt.parentNode, spot = mt && mt.nextSibling; if (mt) { var place = function () { if (narrow.matches) tools.appendChild(mt); else home.insertBefore(mt, spot); }; place(); narrow.addEventListener('change', place); }
  }
  if (mm) {
    var keep = 0, dress = function () {
      var row = $(':scope > div:not(.st-bar)', mm); if (!row || row.hasAttribute('data-barred')) return; row.setAttribute('data-barred', '');
      var line = $('p', mm); if (line) line.innerHTML = line.innerHTML.replace('have registered transplant centres. Pick one:', 'with transplant centres').replace(/:\s*$/, '');
      row.scrollLeft = keep; var on = $('[aria-pressed="true"]', row); if (on) { var L = on.offsetLeft - row.offsetLeft; if (L < row.scrollLeft + 10 || L + on.offsetWidth > row.scrollLeft + row.clientWidth - 10) row.scrollLeft = L - 40; } keep = row.scrollLeft;
      row.addEventListener('scroll', function () { keep = row.scrollLeft; }, { passive: true }); barFor(row);
    };
    dress(); new MutationObserver(dress).observe(mm, { childList: true });
  }
  /* banner pictures are fetched early, so a slide never arrives empty */
  var warm = function () { $$('.hx-slides img').forEach(function (i) { i.loading = 'eager'; if (!i.complete) { var p = new Image(); p.src = i.currentSrc || i.src; } }); }; if (document.readyState === 'complete') setTimeout(warm, 300); else addEventListener('load', function () { setTimeout(warm, 300); });
  var sl = $('.hx-slides'), nx = $('[data-hx-next]'), rest = 0, inView = false;
  if (sl && nx && seen) {
    addEventListener('touchstart', function (e) { if (narrow.matches && sl.contains(e.target)) { rest = Date.now() + 5000; e.stopPropagation(); } }, { capture: true, passive: true });
    new IntersectionObserver(function (es) { inView = es[es.length - 1].isIntersecting; }, { threshold: .5 }).observe(sl);
    setInterval(function () { if (narrow.matches && inView && !still() && !document.hidden && Date.now() > rest && !sl.classList.contains('st-held') && !$('dialog[open]')) nx.click(); }, 3600);
  }

  /* the states are a still bar graph now, so the row is no longer something to scroll */
  var sr = $('#state-rail'); if (sr) { sr.removeAttribute('tabindex'); sr.setAttribute('aria-label', 'Deceased organ donors by state, 2025, as a bar graph'); }

  /* two gentle asks to pledge: after meeting the donors, and before leaving. Never both close together. */
  var TELL = 'https://wa.me/?text=' + encodeURIComponent('I have decided to be an organ donor. If that day ever comes, please say yes for me.\n\nYou can read about it and pledge too, at MOHAN Foundation: https://www.mohanfoundation.org/');
  var ASK = [
    ['You just met families who said yes.', 'If someone asked your family tomorrow, would they know your answer?'],
    ['Before you go, leave one thing behind.', 'Two minutes to pledge. Up to eight lives it could reach.']
  ];
  var get = function (n) { try { return sessionStorage.getItem(n); } catch (e) { return null; } }, put = function (n, v) { try { sessionStorage.setItem(n, v); } catch (e) {} };
  var lastBox = 0, pop = document.createElement('dialog'); pop.className = 'st-pop'; pop.setAttribute('aria-labelledby', 'st-pop-h'); document.body.appendChild(pop);
  setInterval(function () { if ($('dialog[open]')) lastBox = Date.now(); }, 1000);
  document.addEventListener('click', function (e) { if (e.target.closest('a[href="donorcard.html"]')) put('mf-st-pledged', '1'); }, true);
  function askNow(i) {
    if (get('mf-st-ask' + i) || get('mf-st-pledged') || $('dialog[open]') || Date.now() - lastBox < 25000 || document.body.classList.contains('touring') || document.body.classList.contains('ask-open')) return;
    put('mf-st-ask' + i, '1');
    pop.innerHTML = '<button type="button" class="st-x" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button><svg viewBox="0 0 320 120" aria-hidden="true"><path class="pl" pathLength="1" d="M0 84h30h13.2c3.5 0 4.4 -7 8.8 -7s5.3 7 8.8 7h6.2l2.2 5.7l4.8 -71.7l5.3 81.8l3.5 -15.8h8.8c6.2 0 7.9 -15 15.8 -15s8.8 15 15 15h11h12c70 0 40-50 76-50" fill="none" stroke="#C1272D" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><path d="M286 50s-22-14-22-28a11 11 0 0 1 22-5 11 11 0 0 1 22 5c0 14-22 28-22 28z" fill="#1E7B4F"/></svg><h2 id="st-pop-h">' + ASK[i][0] + '</h2><p>' + ASK[i][1] + '</p><div><a class="st-go g" href="donorcard.html">Pledge my organs</a><a class="st-go o" target="_blank" rel="noopener" href="' + TELL + '">Tell my family</a></div><button type="button" class="st-later">Not now</button>';
    pop.showModal();
  }
  pop.addEventListener('click', function (e) { if (e.target === pop || e.target.closest('.st-x, .st-later')) pop.close(); });
  if (seen) {
    var mem = $('#memorial'), was = false; if (mem) new IntersectionObserver(function (es) { var e = es[es.length - 1]; if (e.isIntersecting) was = true; else if (was && e.boundingClientRect.bottom < innerHeight * .3) askNow(0); }, { rootMargin: '-30% 0px 0px 0px' }).observe(mem);
    var ft = $('.hx-foot'); if (ft) new IntersectionObserver(function (es) { if (es[es.length - 1].isIntersecting) askNow(1); }, { threshold: .25 }).observe(ft);
  }
  if (matchMedia('(hover: hover)').matches) document.documentElement.addEventListener('mouseleave', function (e) { if (e.clientY <= 0 && performance.now() > 40000) askNow(1); });
})();
