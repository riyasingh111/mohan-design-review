/* Ambassador Knowledge Hub: teaser for the public, the full bag for ambassadors */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var root = document.documentElement, body = document.body, AUTH = window.MF_AMB;
  var isPhone = function () { return window.matchMedia('(max-width: 899.98px)').matches; };
  var isStill = function () { return window.matchMedia('(prefers-reduced-motion: reduce)').matches || root.getAttribute('data-motion') === 'reduce'; };
  var ic = function (p, fill) { return '<svg viewBox="0 0 24 24" aria-hidden="true" ' + (fill ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"') + '>' + p + '</svg>'; };
  var I = {
    play: ic('<path d="M8 5.2v13.6c0 .8.9 1.3 1.6.8l10-6.8a1 1 0 0 0 0-1.6l-10-6.8c-.7-.5-1.6 0-1.6.8z"/>', 1),
    share: ic('<circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.3 10.7l7.4-4.2M8.3 13.3l7.4 4.2"/>'),
    out: ic('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'),
    down: ic('<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>'),
    plus: ic('<path d="M12 5v14M5 12h14"/>'), tick: ic('<path d="M5 12.5l4.5 4.5L19 7.5"/>'), x: ic('<path d="M6 6l12 12M18 6L6 18"/>'),
    wa: ic('<path d="M3.5 20.5l1.4-4.2A8.6 8.6 0 1 1 8 19.3l-4.5 1.2z"/>'),
    fb: ic('<path d="M14 8h3V4h-3c-2.8 0-4 1.7-4 4v2H7v4h3v8h4v-8h3l1-4h-4V8.5c0-.3.2-.5.5-.5z"/>', 1),
    tw: ic('<path d="M17.5 3h3.1l-6.8 7.8 8 10.2h-6.3l-4.9-6.4L5 21H1.9l7.3-8.3L1.5 3h6.4l4.5 5.9L17.5 3zm-1.1 16.2h1.7L6.9 4.7H5.1l11.3 14.5z"/>', 1),
    li: ic('<path d="M4 9h4v12H4zM6 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM10 9h3.8v1.7h.1c.5-1 1.8-2 3.7-2 4 0 4.4 2.6 4.4 6V21h-4v-5.5c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9V21h-4z"/>', 1),
    mail: ic('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6l8.5 7 8.5-7"/>'),
    link: ic('<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>'),
    rib: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1.5c-2.4 0-4.3 1.9-4.3 4.3 0 1.7.7 3.4 1.8 5L3.6 20.3l2.9 2.2 5.5-7.6 5.5 7.6 2.9-2.2-5.9-9.5c1.1-1.6 1.8-3.3 1.8-5 0-2.4-1.9-4.3-4.3-4.3zm0 2.6c1 0 1.7.8 1.7 1.7 0 1-.5 2.2-1.7 3.9-1.2-1.7-1.7-2.9-1.7-3.9 0-.9.7-1.7 1.7-1.7z"/></svg>'
  };

  /* ---------- Notices: the same ribbon notice as the home and ambassador pages ---------- */
  var toast = document.createElement('div'); toast.className = 'amb-toast'; toast.setAttribute('role', 'status'); toast.hidden = true; body.appendChild(toast);
  var tT;
  var topLayer = function (el) { if (!el.showPopover) return; if (!el.hasAttribute('popover')) el.setAttribute('popover', 'manual'); try { el.hidePopover(); } catch (e) {} try { el.showPopover(); } catch (e) {} };
  function hideToast() { clearTimeout(tT); toast.classList.remove('on'); setTimeout(function () { if (toast.classList.contains('on')) return; toast.hidden = true; if (toast.hidePopover) try { toast.hidePopover(); } catch (e) {} }, 400); }
  function say(html, ms) {
    toast.innerHTML = '<span class="amb-toast-rib">' + I.rib + '</span><div>' + html + '</div><button type="button" aria-label="Dismiss">' + I.x + '</button>';
    toast.hidden = false; topLayer(toast); toast.classList.remove('on'); void toast.offsetWidth; toast.classList.add('on');
    $('button', toast).onclick = hideToast; clearTimeout(tT); tT = setTimeout(hideToast, ms || 4000);
  }
  var FACTS = [
    '<b>One donor can save up to eight lives</b> and improve many more through tissue donation. <a href="donorcard.html">Pledge</a>',
    '<b>Brain death is death.</b> It is not a coma, and it is certified by a panel of doctors. <a href="brain-death.html">Learn more</a>',
    '<b>All major religions support organ donation</b> as an act of giving. <a href="faqs.html">Read more</a>'
  ], fi = 0;
  var factT = setInterval(function () {
    if (document.hidden || $('dialog[open]') || toast.classList.contains('on') || body.classList.contains('touring') || body.classList.contains('ask-open') || body.classList.contains('menu-open')) return;
    var n = 0; try { n = +(sessionStorage.getItem('mf-hub-facts') || 0); sessionStorage.setItem('mf-hub-facts', n + 1); } catch (e) {}
    if (n >= FACTS.length) { clearInterval(factT); return; }
    say(FACTS[fi++ % FACTS.length], 9000);
  }, 40000);

  /* ---------- Share: same list as the home page; phones use their own share sheet ---------- */
  var sheet = document.createElement('div'); sheet.className = 'mft-sheet'; var sheetY = 0; sheet.hidden = true; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-label', 'Share'); body.appendChild(sheet);
  function copy(text, msg) {
    var ok = function () { say(msg); };
    var old = function () { var t = document.createElement('textarea'); t.value = text; ($('dialog[open]') || body).appendChild(t); t.select(); var done = false; try { done = document.execCommand('copy'); } catch (e) {} t.remove(); if (done) ok(); else say('<b>Could not copy.</b> Please copy the link from your browser instead.'); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(ok, old); else old();
  }
  function share(title, url, from) {
    if (navigator.share && isPhone()) { navigator.share({ title: title, text: title, url: url }).catch(function () {}); return; }
    var t = encodeURIComponent(title), u = encodeURIComponent(url), a = function (h, k, n) { return '<a target="_blank" rel="noopener" href="' + h + '">' + I[k] + n + '</a>'; };
    sheet.innerHTML = '<b>' + esc(title) + '</b>' + a('https://wa.me/?text=' + t + '%20' + u, 'wa', 'WhatsApp') + a('https://www.facebook.com/sharer/sharer.php?u=' + u, 'fb', 'Facebook') +
      a('https://twitter.com/intent/tweet?url=' + u + '&amp;text=' + t, 'tw', 'X') + a('https://www.linkedin.com/sharing/share-offsite/?url=' + u, 'li', 'LinkedIn') +
      '<a href="mailto:?subject=' + t + '&amp;body=' + u + '">' + I.mail + 'Email</a><button type="button">' + I.link + 'Copy link</button>';
    (from.closest('dialog') || body).appendChild(sheet); sheet.hidden = false; sheetY = window.scrollY;
    $('button', sheet).onclick = function () { sheet.hidden = true; copy(url, '<b>Link copied.</b> Paste it anywhere to share.'); };
    var r = from.getBoundingClientRect(), w = sheet.offsetWidth, h = sheet.offsetHeight, top = r.bottom + 8 + h > innerHeight - 8 ? r.top - h - 8 : r.bottom + 8;
    sheet.style.top = Math.max(8, top) + 'px'; sheet.style.left = Math.min(innerWidth - w - 8, Math.max(8, r.right - w)) + 'px';
    $('a', sheet).focus({ preventScroll: true });
  }
  document.addEventListener('click', function (e) { if (!sheet.hidden && !sheet.contains(e.target) && !e.target.closest('[data-share]')) sheet.hidden = true; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') sheet.hidden = true; });
  window.addEventListener('scroll', function () { if (!sheet.hidden && Math.abs(window.scrollY - sheetY) > 60) sheet.hidden = true; }, { passive: true });

  /* ---------- Film window ---------- */
  var film = $('#hub-film'), stage = $('.hf-stage', film), filmTitle = $('#hf-title'), lastFocus = null;
  var ytUrl = function (id) { return 'https://www.youtube.com/watch?v=' + id; };
  function playFilm(id, title, from) {
    /* YouTube refuses to play inside a page opened straight from a folder, so open its own page there */
    if (location.protocol === 'file:' || !film.showModal) { window.open(ytUrl(id), '_blank', 'noopener'); return; }
    lastFocus = from; filmTitle.textContent = title;
    stage.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&playsinline=1" title="' + esc(title) + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';
    $('.hf-yt', film).href = ytUrl(id); hideToast(); film.showModal();
  }
  film.addEventListener('close', function () { stage.innerHTML = ''; if (lastFocus) lastFocus.focus({ preventScroll: true }); });
  $$('dialog.hub-dlg').forEach(function (d) { d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-close]')) d.close(); }); });
  $$('[data-film]').forEach(function (b) { b.addEventListener('click', function () { playFilm(b.getAttribute('data-film'), b.getAttribute('data-title'), b); }); });

  /* ---------- Practice round: someone says something, what would you say? ---------- */
  var ASK = [
    ['Doctors won’t try to save me if I’m a pledged donor.', 'The treating team’s only job is to save your life. Donation is considered only after brain death is certified by a separate panel.', 'A colleague at lunch'],
    ['My religion does not allow organ donation.', 'All major religions in India support organ donation as an act of giving.', 'An uncle at a wedding'],
    ['The body is disfigured after donation.', 'Organs are retrieved with surgical care. The body is returned to the family with dignity for the last rites.', 'A neighbour'],
    ['Brain death is just a coma. People wake up.', 'Brain death is death. It is not a coma, and it is certified by a panel of doctors.', 'A classmate'],
    ['What difference can one person make?', 'One donor can save up to eight lives, and improve many more through tissue donation.', 'A friend on WhatsApp']
  ];
  $$('[data-practice]').forEach(function (box) {
    var set = ASK.slice(0, +box.getAttribute('data-practice') || ASK.length), i = 0, open = false;
    var draw = function () {
      var q = set[i];
      box.innerHTML = '<div class="pr-card' + (open ? ' open' : '') + '"><p class="pr-who">' + esc(q[2]) + ' says</p><p class="pr-q">' + esc(q[0]) + '</p>' +
        '<div class="pr-a" aria-live="polite">' + (open ? '<p class="pr-you">You could say</p><p>' + esc(q[1]) + '</p>' : '') + '</div></div>' +
        '<div class="pr-row"><button type="button" class="btn ' + (open ? 'btn-line' : 'btn-primary') + '" data-pr="flip">' + (open ? 'Hide the answer' : 'Show an answer') + '</button>' +
        (set.length > 1 ? '<button type="button" class="btn ' + (open ? 'btn-primary' : 'btn-line') + '" data-pr="next">' + (i === set.length - 1 ? 'Start again' : 'Next person') + '</button><span class="pr-n">' + (i + 1) + ' of ' + set.length + '</span>' : '') + '</div>';
    };
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-pr]'); if (!b) return; var k = b.getAttribute('data-pr');
      if (k === 'flip') open = !open; else { i = (i + 1) % set.length; open = false; }
      draw(); $('[data-pr="' + (k === 'next' ? 'flip' : k) + '"]', box).focus({ preventScroll: true });
    });
    draw();
  });

  /* ---------- The ambassador side ---------- */
  var TYPES = { film: 'Film', site: 'Website', poster: 'Poster', slides: 'Slides', game: 'Game' };
  var PLANS = [['all', 'Everything'], ['facts', 'Explain the facts'], ['story', 'Tell a true story'], ['screen', 'Fill a screen'], ['intro', 'Introduce MOHAN'], ['evening', 'Host a film evening']];
  var list = $('#hub-list'), plansEl = $('#hub-plans'), langEl = $('#hub-lang'), countEl = $('#hub-count');
  var R = [], plan = 'all', lang = '', packed = [];
  try { packed = JSON.parse(localStorage.getItem('mf-hub-bag')) || []; } catch (e) {}
  var byId = function (id) { return R.filter(function (r) { return r.id === id; })[0]; };
  var urlOf = function (r) { return r.yt ? ytUrl(r.yt) : new URL(r.link || r.file, location.href).href; };
  var isPacked = function (id) { return packed.indexOf(id) > -1; };

  function packBtn(r) { var on = isPacked(r.id); return '<button type="button" class="hr-pack" data-pack="' + r.id + '" aria-pressed="' + on + '">' + (on ? I.tick + '<span>In my bag</span>' : I.plus + '<span>Pack it</span>') + '</button>'; }
  function cardHtml(r) {
    var img = r.img || (r.yt ? 'https://i.ytimg.com/vi/' + r.yt + '/hqdefault.jpg' : ''), verb = r.yt ? (r.away ? 'Watch on YouTube' : 'Play') : r.file ? 'Download' : 'Open the website';
    var inner = (img ? '<img src="' + esc(img) + '" alt="" loading="lazy">' : '<b class="hr-word">' + esc(r.type === 'site' ? 'www' : TYPES[r.type]) + '</b>') + '<span class="hr-go">' + (r.yt && !r.away ? I.play : r.file ? I.down : I.out) + '</span>' + (r.time ? '<span class="hr-time">' + r.time + '</span>' : '');
    var label = ' aria-label="' + esc(verb + ': ' + r.title) + '"';
    var pic = r.yt && !r.away ? '<button type="button" class="hr-pic" data-open="' + r.id + '"' + label + '>' + inner + '</button>'
      : '<a class="hr-pic" href="' + esc(urlOf(r)) + '"' + (r.file ? ' download' : ' target="_blank" rel="noopener"') + label + '>' + inner + '</a>';
    return '<li class="hr t-' + r.type + '">' + pic + '<div class="hr-txt"><p class="hr-meta"><span>' + TYPES[r.type] + '</span>' + (r.lang ? '<span>' + esc(r.lang) + '</span>' : '') + (r.away ? '<span>Opens YouTube</span>' : '') + '</p><h3>' + esc(r.title) + '</h3><p class="hr-for">' + esc(r.text) + '</p>' +
      '<div class="hr-act">' + packBtn(r) + '<button type="button" class="hr-share" data-share="' + r.id + '" aria-label="Share: ' + esc(r.title) + '">' + I.share + '<span>Share</span></button></div></div></li>';
  }
  function draw() {
    var hits = R.filter(function (r) { return (plan === 'all' || r.when.indexOf(plan) > -1) && (!lang || r.lang === lang); });
    $$('button', plansEl).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-plan') === plan)); });
    list.innerHTML = hits.map(cardHtml).join('');
    list.classList.toggle('few', hits.length < 3);
    countEl.innerHTML = hits.length ? hits.length + (hits.length === 1 ? ' thing' : ' things') + (plan === 'all' ? ' in the bag' : ' for this') : 'Nothing here in ' + esc(lang) + ' yet. <button type="button" class="textlink" data-any>Show every language</button>';
  }
  function build() {
    R = window.MF_HUB || [];
    packed = packed.filter(byId);
    plansEl.innerHTML = PLANS.filter(function (p) { return p[0] === 'all' || R.some(function (r) { return r.when.indexOf(p[0]) > -1; }); }).map(function (p) { return '<button type="button" data-plan="' + p[0] + '">' + p[1] + '</button>'; }).join('');
    var L = []; R.forEach(function (r) { if (r.lang && L.indexOf(r.lang) < 0) L.push(r.lang); });
    langEl.innerHTML = '<option value="">Any language</option>' + L.map(function (l) { return '<option>' + esc(l) + '</option>'; }).join('');
    $$('[data-soon]').forEach(function (s) { s.hidden = R.some(function (r) { return r.type === s.getAttribute('data-soon'); }); });
    $('#hub-soon').hidden = !$$('[data-soon]').some(function (s) { return !s.hidden; });
    draw(); drawBag();
  }
  plansEl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-plan]'); if (!b) return; plan = b.getAttribute('data-plan'); draw();
    if (plansEl.scrollWidth > plansEl.clientWidth) plansEl.scrollTo({ left: b.offsetLeft - 20, behavior: isStill() ? 'auto' : 'smooth' });
  });
  langEl.addEventListener('change', function () { lang = langEl.value; draw(); });
  countEl.addEventListener('click', function (e) { if (e.target.closest('[data-any]')) { lang = langEl.value = ''; draw(); langEl.focus(); } });
  list.addEventListener('click', function (e) {
    var o = e.target.closest('[data-open]'), p = e.target.closest('[data-pack]'), s = e.target.closest('[data-share]'), r;
    if (o) { r = byId(o.getAttribute('data-open')); playFilm(r.yt, r.title, o); }
    else if (p) togglePack(p.getAttribute('data-pack'), p);
    else if (s) { r = byId(s.getAttribute('data-share')); share(r.title, urlOf(r), s); }
  });

  /* ---------- My bag: collect a few things, send them in one message ---------- */
  var pill = $('#bag-pill'), bagDlg = $('#hub-bag'), bagList = $('#bag-list');
  function saveBag() { try { localStorage.setItem('mf-hub-bag', JSON.stringify(packed)); } catch (e) {} }
  function togglePack(id, btn) {
    var on = !isPacked(id);
    if (on) packed.push(id); else packed = packed.filter(function (x) { return x !== id; });
    saveBag(); drawBag();
    var wrap = document.createElement('div'); wrap.innerHTML = packBtn(byId(id));
    btn.setAttribute('aria-pressed', String(on)); btn.innerHTML = wrap.firstChild.innerHTML;
    if (on && packed.length === 1) say('<b>Packed.</b> Add a few more, then open your bag to send them all in one message.', 5000);
    if (on && !isStill()) {
      var pic = $('.hr-pic', btn.closest('.hr')), a = pic.getBoundingClientRect(), z = pill.getBoundingClientRect(), g = pic.cloneNode(true);
      g.className = 'hr-pic hr-fly ' + btn.closest('.hr').className.match(/t-\w+/)[0]; g.setAttribute('aria-hidden', 'true'); g.style.cssText = 'left:' + a.left + 'px;top:' + a.top + 'px;width:' + a.width + 'px;height:' + a.height + 'px'; body.appendChild(g);
      g.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(' + (z.left + z.width / 2 - a.left - a.width / 2) + 'px,' + (z.top + z.height / 2 - a.top - a.height / 2) + 'px) scale(.08) rotate(14deg)', opacity: .7 }], { duration: 560, easing: 'cubic-bezier(.5,-.2,.7,1)' }).onfinish = function () { g.remove(); pill.classList.remove('gulp'); void pill.offsetWidth; pill.classList.add('gulp'); };
    }
  }
  function drawBag() {
    var n = packed.length; pill.hidden = !n; body.classList.toggle('bag-on', !!n);
    $('span', pill).textContent = 'My bag: ' + n;
    bagList.innerHTML = packed.map(function (id) { var r = byId(id); return '<li><div><b>' + esc(r.title) + '</b><small>' + [TYPES[r.type], r.lang, r.time].filter(Boolean).map(esc).join(' · ') + '</small></div><button type="button" data-drop="' + id + '" aria-label="Take out: ' + esc(r.title) + '">' + I.x + '</button></li>'; }).join('');
    $('#bag-wa').href = 'https://wa.me/?text=' + encodeURIComponent(bagText());
  }
  function bagText() {
    return 'Organ donation, from MOHAN Foundation\n\n' + packed.map(function (id, i) { var r = byId(id); return (i + 1) + '. ' + r.title + (r.lang ? ' (' + r.lang + ')' : '') + '\n' + urlOf(r); }).join('\n\n') + '\n\nQuestions? Free 24-hour helpline: 1800 103 7100';
  }
  pill.addEventListener('click', function () { hideToast(); if (bagDlg.showModal) bagDlg.showModal(); });
  bagList.addEventListener('click', function (e) {
    var b = e.target.closest('[data-drop]'); if (!b) return;
    packed = packed.filter(function (x) { return x !== b.getAttribute('data-drop'); }); saveBag(); drawBag(); draw();
    if (!packed.length) bagDlg.close(); else $('button', bagList).focus();
  });
  $('#bag-copy').addEventListener('click', function () { copy(bagText(), '<b>Copied.</b> Paste it into any chat or email.'); });
  $('#bag-empty').addEventListener('click', function () { packed = []; saveBag(); drawBag(); draw(); bagDlg.close(); });

  /* ---------- Who is here? ---------- */
  function openHub(u, fresh) {
    $$('[data-name]').forEach(function (n) { n.textContent = u.name; });
    root.classList.add('amb-in');
    if (window.MF_HUB) build();
    else {
      var s = document.createElement('script'); s.src = 'js/hub-resources.js?v=1'; s.onload = build;
      s.onerror = function () { countEl.textContent = 'The resources did not load. Check your connection and refresh the page.'; };
      body.appendChild(s);
    }
    if (fresh) { window.scrollTo(0, 0); $('.jh-hero h1 .mem').focus({ preventScroll: true }); }
  }
  var me = AUTH.user();
  if (me) openHub(me); else root.classList.remove('amb-in');
  AUTH.bindForm($('#hub-login'), function (u) { openHub(u, true); });
  $('#hub-out').addEventListener('click', function () { AUTH.signOut(); location.reload(); });
})();
