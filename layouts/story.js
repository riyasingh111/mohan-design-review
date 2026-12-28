/* Our story: the line bends from one theme into the next, and the themes return as you scroll */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); }, $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var root = document.documentElement, hero = $('.lx-hero'), stage = $('.st-stage'); if (!stage) return;
  var still = function () { return root.getAttribute('data-motion') === 'reduce' || matchMedia('(prefers-reduced-motion: reduce)').matches; };
  var TIME = [11500, 8000, 9000, 8000, 11000];                      /* how long each theme stays, in milliseconds */

  /* a phone shows the picture side of the canvas */
  var art = $('.st-art', stage), narrow = matchMedia('(max-width: 899.98px)');
  var fit = function () { art.setAttribute('viewBox', narrow.matches ? '760 4 800 575' : '0 0 1600 620'); }; fit(); narrow.addEventListener('change', fit);

  /* the line: every shape is measured at the same number of points, so one can bend into another */
  var line = $('.st-line'), shapes = line.getAttribute('data-shapes').split('|'), N = 420, small = line.getAttribute('data-small'); if (narrow.matches) { shapes[0] = small; $('#st-ecg .live').setAttribute('offset', '.61'); $('#st-ecg .gone').setAttribute('offset', '.615'); }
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

  var pics = $$('.st-pic', stage), says = $$('.st-say', stage), steps = $$('[data-st]'), bar = $('.st-steps'), pause = $('.st-pause'), at = 0, timer = 0, left = 0, since = 0;
  var hold = { off: still(), hover: false, focus: false, away: false, typing: false };
  function free() { for (var k in hold) if (hold[k]) return false; return !document.hidden && !$('dialog[open]') && !document.body.classList.contains('touring'); }
  function run() { clearTimeout(timer); if (since) { left -= Date.now() - since; since = 0; } var go = free(); bar.style.setProperty('--run', go ? 'running' : 'paused'); if (go) { since = Date.now(); timer = setTimeout(function () { since = 0; if (free()) show((at + 1) % pics.length); else { left = 600; run(); } }, Math.max(300, left)); } }
  function show(i, byHand) {
    line.classList.toggle('draw', i === 0); if (i !== 0 && typeof hush === 'function') hush(); if (i !== at) { at = i; stage.setAttribute('data-s', i); bend(i); }
    [pics, says].forEach(function (g) { g.forEach(function (x, k) { x.classList.toggle('on', k === i); if (k === i) x.removeAttribute('inert'); else x.setAttribute('inert', ''); }); });
    $$('.s-frame', stage).forEach(function (f) { f.setAttribute('tabindex', i === 2 ? '0' : '-1'); });
    steps.forEach(function (b, k) { b.classList.toggle('past', k < i); if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    left = TIME[i]; since = 0; bar.style.setProperty('--t', TIME[i] + 'ms'); bar.classList.remove('go'); void bar.offsetWidth; if (!still()) bar.classList.add('go'); run();
  }
  var set = function (k, v) { if (hold[k] === v) return; hold[k] = v; run(); };
  steps.forEach(function (b, i) { b.addEventListener('click', function () { show(i, true); }); });
  var label = function () { pause.setAttribute('aria-pressed', String(hold.off)); pause.setAttribute('aria-label', hold.off ? 'Play the story' : 'Pause the story'); };
  pause.addEventListener('click', function () { set('off', !hold.off); label(); });
  if (matchMedia('(hover: hover)').matches) { stage.addEventListener('mouseenter', function () { set('hover', true); }); stage.addEventListener('mouseleave', function () { set('hover', false); }); }
  hero.addEventListener('focusin', function (e) { set('focus', e.target.matches(':focus-visible') && !e.target.closest('.st-steps')); }); hero.addEventListener('focusout', function () { set('focus', false); });
  document.addEventListener('visibilitychange', run);
  var x0 = null, y0 = 0; stage.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  stage.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 50 && Math.abs(dx) > 1.6 * Math.abs(dy)) show((at + (dx < 0 ? 1 : pics.length - 1)) % pics.length, true); }, { passive: true });
  stage.addEventListener('keydown', function (e) { var f = e.target.closest('.s-frame'); if (f && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); f.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
  label(); show(0);

  /* the heartbeat can be heard, but only when someone asks: red beats, two dead beeps, then eight new hearts */
  var hear = $('.st-hear'), snd = null;
  function hush() { if (!hear || !snd) return; clearTimeout(snd.end); try { snd.ac.close(); } catch (e) {} snd = null; hear.setAttribute('aria-pressed', 'false'); $('span', hear).textContent = 'Hear the heartbeat'; }
  function sound() {
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    var ac = new AC(), out = ac.createGain(), L = line.getTotalLength(), n = 700, ys = [], i, t0 = ac.currentTime + .05; out.gain.value = .5; out.connect(ac.destination); if (ac.resume) ac.resume();
    var beep = function (at, len, hz, vol) { var o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = hz; g.gain.setValueAtTime(0, t0 + at); g.gain.linearRampToValueAtTime(vol, t0 + at + .012); g.gain.setValueAtTime(vol, t0 + at + len - .03); g.gain.linearRampToValueAtTime(0, t0 + at + len); o.connect(g); g.connect(out); o.start(t0 + at); o.stop(t0 + at + len + .02); };
    for (i = 0; i <= n; i++) ys.push(line.getPointAtLength(L * i / n).y);
    for (i = 2; i < n - 1; i++) if (ys[i] < 487 && ys[i] < ys[i - 1] && ys[i] <= ys[i + 1]) { beep(i / n * 3.2, .11, 880, .3); i += 6; }
    beep(3.25, .5, 392, .22); beep(3.95, .5, 392, .22);
    for (i = 0; i < 8; i++) beep(4.8 + i * .55, .1, 700 + i * 45, .22);
    snd = { ac: ac, end: setTimeout(hush, 9700) }; hear.setAttribute('aria-pressed', 'true'); $('span', hear).textContent = 'Stop the sound';
  }
  if (hear) { stage.appendChild(hear); hear.addEventListener('click', function () { if (snd) { hush(); return; } var on = $('.st-pic.on', stage); on.classList.remove('on'); line.classList.remove('draw'); void stage.offsetWidth; show(0); sound(); }); document.addEventListener('visibilitychange', function () { if (document.hidden) hush(); }); }

  /* scenes further down arrive when you reach them and leave when you pass */
  var seen = 'IntersectionObserver' in window, scenes = $$('.st-moment .st-pic');
  if (!seen) scenes.forEach(function (s) { s.classList.add('on'); });
  else {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting || !narrow.matches) $('.st-pic', e.target).classList.toggle('on', e.isIntersecting); }); }, { rootMargin: narrow.matches ? '0px 0px -12% 0px' : '-22% 0px -22% 0px' });
    $$('.st-moment').forEach(function (m) { io.observe(m); });
    new IntersectionObserver(function (es) { set('away', !es[es.length - 1].isIntersecting); }, { threshold: .15 }).observe(stage);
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
