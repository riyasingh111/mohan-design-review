/* Organ Donation Ambassador page */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var D = window.AMB || {}, ICON = window.MF_ICONS || {};
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.getAttribute('data-motion') === 'reduce';

  /* ---------- Live picture tiles: each changes on its own rhythm ---------- */
  $$('[data-tile]').forEach(function (tile, ti) {
    var layers = $$('.t-layer', tile), cap = $('.t-cap', tile), title = $('.t-title', tile), where = $('.t-where', tile), icon = $('.t-icon', tile);
    var C = D.contrib || [], idx = (ti * 2) % C.length, front = 0, token = 0, period = 5200 + ti * 700;
    function show(first) {
      var c = C[idx], my = ++token, im = new Image();
      var apply = function (ok) {
        if (my !== token) return;
        icon.innerHTML = ICON[c.icon] || '';
        layers.forEach(function (l) { l.classList.remove('on'); });
        if (ok) { front = 1 - front; layers[front].style.backgroundImage = 'url("' + c.img + '")'; void layers[front].offsetWidth; layers[front].classList.add('on'); }
        if (!first) cap.classList.add('out');
        setTimeout(function () { title.textContent = c.t; where.textContent = c.w; cap.classList.remove('out'); }, first ? 0 : 350);
      };
      im.onload = function () { apply(true); }; im.onerror = function () { apply(false); }; im.src = c.img;
    }
    setTimeout(function () { show(true); if (!still) setInterval(function () { if (!document.hidden) { idx = (idx + 1) % C.length; show(false); } }, period); }, ti * 450);
  });

  /* ---------- Training modules ---------- */
  var mods = $$('[data-mod]');
  function pickMod(id) {
    mods.forEach(function (m) { var on = m.getAttribute('data-mod') === id; m.setAttribute('aria-selected', String(on)); m.classList.toggle('on', on); });
    $$('[data-mod-pane]').forEach(function (p) { p.hidden = p.getAttribute('data-mod-pane') !== id; });
  }
  mods.forEach(function (m) { m.addEventListener('click', function () { pickMod(m.getAttribute('data-mod')); }); });
  if ('IntersectionObserver' in window && !still) {
    var io = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) { $$('.mod-card', e.target).forEach(function (c, i) { setTimeout(function () { c.classList.add('swung'); }, i * 150); }); io.disconnect(); } }); }, { threshold: .3 });
    var mc = $('.mod-list'); if (mc) io.observe(mc);
    setTimeout(function () { $$('.mod-card').forEach(function (c) { c.classList.add('swung'); }); }, 3000);
  } else { $$('.mod-card').forEach(function (c) { c.classList.add('swung'); }); }

  /* ---------- Community tabs ---------- */
  $$('[data-ctab]').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('[data-ctab]').forEach(function (o) { o.setAttribute('aria-selected', String(o === b)); });
      $$('[data-cpane]').forEach(function (p) { p.hidden = p.getAttribute('data-cpane') !== b.getAttribute('data-ctab'); });
    });
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-load]'); if (!b) return;
    var f = b.nextElementSibling; if (!f || !f.dataset.src) return;
    f.src = f.dataset.src; f.hidden = false; b.remove();
  });

  /* Stories: search, sort, paginate */
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var fmt = function (iso) { var d = new Date(iso + 'T00:00:00'); return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear(); };
  function pager(el, page, pages, cb) {
    if (pages <= 1) { el.innerHTML = ''; return; }
    var arL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>';
    var arR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
    var h = '<button type="button" class="pg-arrow" data-p="' + (page - 1) + '"' + (page === 1 ? ' disabled' : '') + ' aria-label="Previous page">' + arL + '<span>Previous</span></button>';
    for (var i = 1; i <= pages; i++) h += '<button type="button" class="pg-num" data-p="' + i + '"' + (i === page ? ' aria-current="page"' : '') + '>' + i + '</button>';
    h += '<span class="pg-of" aria-live="polite">' + page + ' <i>of</i> ' + pages + '</span>';
    h += '<button type="button" class="pg-arrow" data-p="' + (page + 1) + '"' + (page === pages ? ' disabled' : '') + ' aria-label="Next page"><span>Next</span>' + arR + '</button>';
    el.innerHTML = h;
    el.onclick = function (e) { var b = e.target.closest('button[data-p]'); if (b && !b.disabled) cb(+b.getAttribute('data-p')); };
  }
  /* Find + year helpers, shared by stories and testimonials */
  function fillYears(sel, years) {
    if (!sel) return;
    years = years.filter(function (y, i, a) { return y && a.indexOf(y) === i; }).sort(function (a, b) { return b - a; });
    if (!years.length) { sel.hidden = true; return; }
    sel.hidden = false;
    sel.insertAdjacentHTML('beforeend', years.map(function (y) { return '<option value="' + y + '">' + y + '</option>'; }).join(''));
  }
  function setCount(el, n, total, q, y) {
    if (!el) return;
    if (!q && !y) { el.textContent = ''; return; }
    el.innerHTML = '<b>' + n + '</b> of ' + total + ' shown' + (q ? ' for “' + esc(q) + '”' : '') + (y ? ' in ' + y : '') + ' <button type="button" class="textlink find-clear">Clear</button>';
  }
  function wireFind(form, input, year, run) {
    if (!form) return;
    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    input.addEventListener('input', run);
    if (year) year.addEventListener('change', run);
  }

  var sBox = $('#stories'), sPager = $('#stories-pager'), sQ = $('#story-q'), sSort = $('#story-sort'), sYear = $('#story-year'), sCount = $('#story-count'), sPage = 1, PER_S = 4;
  fillYears(sYear, (D.stories || []).map(function (s) { return (s.d || '').slice(0, 4); }));
  function drawStories() {
    if (!sBox) return;
    var q = (sQ.value || '').trim().toLowerCase(), y = sYear ? sYear.value : '', all = D.stories || [];
    var list = all.filter(function (s) { return (!q || (s.t + ' ' + s.who + ' ' + s.where + ' ' + s.x).toLowerCase().indexOf(q) > -1) && (!y || (s.d || '').slice(0, 4) === y); });
    setCount(sCount, list.length, all.length, sQ.value.trim(), y);
    list.sort(function (a, b) { return sSort.value === 'oldest' ? a.d.localeCompare(b.d) : b.d.localeCompare(a.d); });
    var pages = Math.max(1, Math.ceil(list.length / PER_S)); if (sPage > pages) sPage = pages;
    sBox.innerHTML = list.length ? list.slice((sPage - 1) * PER_S, sPage * PER_S).map(function (s) {
      return '<article class="story-item lift"><div class="si-meta"><span>' + fmt(s.d) + '</span><span>' + esc(s.where) + '</span></div><h4>' + esc(s.t) + '</h4><p class="si-who">' + esc(s.who) + '</p><p>' + esc(s.x) + '</p><a class="textlink" href="' + s.u + '">Read the full report</a></article>';
    }).join('') : '<p class="small find-none">No stories match. Try another name, city or year.</p>';
    pager(sPager, sPage, pages, function (p) { sPage = p; drawStories(); sBox.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' }); });
  }
  if (sBox) {
    wireFind($('#story-find'), sQ, sYear, function () { sPage = 1; drawStories(); });
    sSort.addEventListener('change', drawStories);
    if (sCount) sCount.addEventListener('click', function (e) { if (e.target.closest('.find-clear')) { sQ.value = ''; if (sYear) sYear.value = ''; sPage = 1; drawStories(); sQ.focus(); } });
    drawStories();
  }

  /* Feedback: find, year (shown once testimonials carry a "y" year), paginate */
  var fBox = $('#feedback'), fPager = $('#feedback-pager'), fQ = $('#fb-q'), fYear = $('#fb-year'), fCount = $('#fb-count'), fPage = 1, PER_F = 6;
  fillYears(fYear, (D.feedback || []).map(function (f) { return f.y ? String(f.y) : ''; }));
  function drawFeedback() {
    if (!fBox) return;
    var q = fQ ? fQ.value.trim().toLowerCase() : '', y = fYear && !fYear.hidden ? fYear.value : '', every = D.feedback || [];
    var all = every.filter(function (f) { return (!q || (f.n + ' ' + (f.p || '') + ' ' + f.x).toLowerCase().indexOf(q) > -1) && (!y || String(f.y) === y); });
    var pages = Math.max(1, Math.ceil(all.length / PER_F)); if (fPage > pages) fPage = pages;
    setCount(fCount, all.length, every.length, fQ ? fQ.value.trim() : '', y);
    if (!all.length) { fBox.innerHTML = '<p class="small find-none">No testimonials match. Try another name or city.</p>'; pager(fPager, 1, 1); return; }
    fBox.innerHTML = all.slice((fPage - 1) * PER_F, fPage * PER_F).map(function (f) {
      var initials = f.n.replace(/^(Mr|Ms|Mrs|Dr)\.?\s+/i, '').split(/\s+/).map(function (w) { return w[0]; }).slice(0, 2).join('');
      return '<figure class="fb-item"><blockquote>' + esc(f.x) + '</blockquote><figcaption><span class="av">' + esc(initials) + '</span><span><b>' + esc(f.n) + '</b>' + ((f.p || f.y) ? '<small>' + esc([f.p, f.y].filter(Boolean).join(' · ')) + '</small>' : '') + '</span></figcaption></figure>';
    }).join('');
    pager(fPager, fPage, pages, function (p) { fPage = p; drawFeedback(); fBox.scrollLeft = 0; fBox.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' }); });
  }
  wireFind($('#fb-find'), fQ || document.createElement('input'), fYear, function () { fPage = 1; fBox.scrollLeft = 0; drawFeedback(); });
  if (fCount) fCount.addEventListener('click', function (e) { if (e.target.closest('.find-clear')) { fQ.value = ''; if (fYear) fYear.value = ''; fPage = 1; drawFeedback(); fQ.focus(); } });
  drawFeedback();

  /* ---------- Star ambassador slider ---------- */
  var sl = $('#star-slider');
  if (sl) {
    var prev = $('#star-prev'), next = $('#star-next'), cnt = $('#star-count');
    var upd = function () { var i = Math.round(sl.scrollLeft / sl.clientWidth), n = sl.children.length; prev.disabled = i <= 0; next.disabled = i >= n - 1; cnt.textContent = (i + 1) + ' / ' + n; };
    prev.addEventListener('click', function () { sl.scrollBy({ left: -sl.clientWidth, behavior: 'smooth' }); });
    next.addEventListener('click', function () { sl.scrollBy({ left: sl.clientWidth, behavior: 'smooth' }); });
    sl.addEventListener('scroll', function () { clearTimeout(sl._t); sl._t = setTimeout(upd, 80); }, { passive: true }); upd();
  }

  /* ---------- Sidebar media tabs ---------- */
  $$('[data-mtab]').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('[data-mtab]').forEach(function (o) { o.setAttribute('aria-selected', String(o === b)); });
      $$('[data-mpane]').forEach(function (p) { p.hidden = p.getAttribute('data-mpane') !== b.getAttribute('data-mtab'); });
    });
  });

  /* ---------- Reality stats: count up when scrolled into view ---------- */
  var statsEl = $('[data-stats]');
  if (statsEl) {
    var nums = $$('[data-count]', statsEl);
    var fmtN = function (n) { return Math.round(n).toLocaleString('en-IN'); };
    var runStats = function () {
      statsEl.classList.add('go');
      nums.forEach(function (b) {
        var to = +b.getAttribute('data-count'), pre = b.getAttribute('data-prefix') || '', suf = b.getAttribute('data-suffix') || '';
        if (still || to <= 1) { b.textContent = pre + fmtN(to) + suf; return; }
        var t0 = 0, dur = 1900;
        var step = function (ts) {
          if (!t0) t0 = ts;
          var p = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - p, 4);
          b.textContent = pre + fmtN(to * e) + suf;
          if (p < 1) requestAnimationFrame(step);
        };
        b.textContent = pre + '0' + suf; requestAnimationFrame(step);
      });
    };
    if ('IntersectionObserver' in window && !still) {
      statsEl.classList.add('anim');
      nums.forEach(function (b) { if (+b.getAttribute('data-count') > 1) b.textContent = (b.getAttribute('data-prefix') || '') + '0' + (b.getAttribute('data-suffix') || ''); });
      var sio = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) { runStats(); sio.disconnect(); } }); }, { threshold: .35 });
      sio.observe(statsEl);
    } else { runStats(); }
  }

  /* ---------- What an ambassador does: cards open a popup ---------- */
  var DOES = {
    talk: { t: 'You talk to people', lede: 'No stage, no slides needed. Most pledges start with an ordinary conversation.',
      list: ['<b>Where:</b> the family WhatsApp group, the dinner table, your college canteen, the office lunch break.',
             '<b>How:</b> share one fact, listen to the worry behind the question, and show how simple pledging is.',
             '<b>What you get:</b> talking points and answers to the most common questions, from the training.'],
      say: { k: 'Try opening with', q: '“Did you know one donor can save up to eight lives?”' } },
    myths: { t: 'You bust myths', lede: 'Fear grows in silence. A calm, correct answer is often all it takes.',
      myths: [['Doctors won’t try to save me if I’m a pledged donor.', 'The treating team’s only job is to save your life. Donation is considered only after brain death is certified by a separate panel.'],
              ['My religion does not allow organ donation.', 'All major religions in India support organ donation as an act of giving.'],
              ['The body is disfigured after donation.', 'Organs are retrieved with surgical care. The body is returned to the family with dignity for the last rites.']] },
    buzz: { t: 'You create buzz', lede: 'Bring the topic into spaces where it has never been discussed.',
      list: ['<b>Online:</b> an Instagram reel, a YouTube short or a post series for a month.',
             '<b>On campus:</b> a stall at the college fest, a talk in class, a pledge drive.',
             '<b>In the community:</b> an info desk at a blood donation camp, a webinar, a survey.'],
      say: { k: 'Module 3', q: 'Plan and run one initiative of your own. We help you shape it.' } },
    recog: { t: 'You earn recognition', lede: 'Your effort is seen, and it counts.',
      list: ['<b>A certificate</b> as an Organ Donation Ambassador once you finish all three modules.',
             '<b>A spotlight</b> in our newsletter, and a chance to be named a Star Ambassador.',
             '<b>Real impact:</b> the families you reach may one day say yes. That is how lives are saved.'] }
  };
  var dDlg = $('#does-dlg'), dBody = $('#does-body'), dCount = $('#does-count'), dKeys = Object.keys(DOES), dIdx = 0, dLast = null;
  function drawDoes(i) {
    dIdx = (i + dKeys.length) % dKeys.length;
    var k = dKeys[dIdx], d = DOES[k], card = $('[data-does="' + k + '"]'), ic = card ? card.querySelector('.chip-ic').outerHTML : '';
    var h = '<div class="dd-top">' + ic + '<h3 id="does-title">' + d.t + '</h3></div><p class="dd-lede">' + d.lede + '</p>';
    if (d.list) h += '<ul class="dd-list">' + d.list.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>';
    if (d.myths) h += '<ul class="dd-list">' + d.myths.map(function (m) { return '<li><span class="myth">Myth</span>' + esc(m[0]) + '<span class="fact">Fact</span>' + esc(m[1]) + '</li>'; }).join('') + '</ul>';
    if (d.say) h += '<p class="dd-say"><small>' + d.say.k + '</small>' + d.say.q + '</p>';
    dBody.innerHTML = h; dCount.textContent = (dIdx + 1) + ' of ' + dKeys.length;
  }
  if (dDlg && dDlg.showModal) {
    $$('[data-does]').forEach(function (b) {
      b.addEventListener('click', function () { dLast = b; drawDoes(dKeys.indexOf(b.getAttribute('data-does'))); dDlg.showModal(); });
    });
    $$('[data-does-step]', dDlg).forEach(function (b) { b.addEventListener('click', function () { drawDoes(dIdx + (+b.getAttribute('data-does-step'))); }); });
    $('[data-close-does]', dDlg).addEventListener('click', function () { dDlg.close(); });
    dDlg.addEventListener('click', function (e) { if (e.target === dDlg) dDlg.close(); });
    dDlg.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') drawDoes(dIdx + 1); if (e.key === 'ArrowLeft') drawDoes(dIdx - 1); });
    dDlg.addEventListener('close', function () { if (dLast) dLast.focus(); });
  }

  /* ---------- Certificate preview with the visitor's name ---------- */
  var cIn = $('#cert-name'), cOut = $('#cert-out');
  if (cIn && cOut) cIn.addEventListener('input', function () { cOut.textContent = cIn.value.trim() || 'Your Name'; });

  /* ---------- Ambassadors in action: photo viewer ---------- */
  var lb = $('#lb-dlg'), lbItems = $$('#act-grid [data-lb]'), lbI = 0, lbLast = null;
  function lbShow(i) {
    lbI = (i + lbItems.length) % lbItems.length;
    var b = lbItems[lbI], im = b.querySelector('img'), w = b.querySelector('.cap small'), t = b.querySelector('.cap b');
    $('#lb-img').src = im.currentSrc || im.src; $('#lb-img').alt = im.alt;
    $('#lb-cap').innerHTML = '<small>' + esc(w ? w.textContent : '') + '</small>' + esc(t ? t.textContent : '');
  }
  /* Show the first 12 photos; the rest open with "Show all photos" */
  var actGrid = $('#act-grid'), SHOW_N = 12;
  if (actGrid && lbItems.length > SHOW_N) {
    lbItems.slice(SHOW_N).forEach(function (b) { b.classList.add('act-more'); });
    actGrid.classList.add('collapsed');
    var moreBtn = document.createElement('button');
    moreBtn.type = 'button'; moreBtn.className = 'btn btn-line act-more-btn'; moreBtn.setAttribute('aria-expanded', 'false');
    var moreLabel = function (open) { moreBtn.innerHTML = (open ? 'Show fewer photos' : 'Show all ' + lbItems.length + ' photos') + ' <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="' + (open ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6') + '"/></svg>'; };
    moreLabel(false);
    var addCard = actGrid.querySelector('.act-card.add'); if (addCard) actGrid.insertBefore(moreBtn, addCard); else actGrid.insertAdjacentElement('afterend', moreBtn);
    moreBtn.addEventListener('click', function () {
      var open = actGrid.classList.toggle('collapsed') === false;
      moreBtn.setAttribute('aria-expanded', String(open)); moreLabel(open);
      if (!open) actGrid.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
    });
  }
  /* Tap a sample certificate to see it large, in the same viewer */
  if (lb && lb.showModal) {
    $$('[data-zoom]').forEach(function (z) {
      z.addEventListener('click', function () {
        lbLast = z; lb.classList.add('single');
        $('#lb-img').src = z.getAttribute('data-zoom'); $('#lb-img').alt = z.getAttribute('data-zoom-cap') || '';
        $('#lb-cap').textContent = z.getAttribute('data-zoom-cap') || '';
        lb.showModal();
      });
    });
    lb.addEventListener('close', function () { lb.classList.remove('single'); });
  }
  if (lb && lb.showModal && lbItems.length) {
    lbItems.forEach(function (b, i) { b.addEventListener('click', function () { lbLast = b; lb.classList.remove('single'); lbShow(i); lb.showModal(); }); });
    $$('[data-lb-step]', lb).forEach(function (b) { b.addEventListener('click', function () { lbShow(lbI + (+b.getAttribute('data-lb-step'))); }); });
    $('[data-lb-close]', lb).addEventListener('click', function () { lb.close(); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
    lb.addEventListener('keydown', function (e) { if (lb.classList.contains('single')) return; if (e.key === 'ArrowRight') lbShow(lbI + 1); if (e.key === 'ArrowLeft') lbShow(lbI - 1); });
    lb.addEventListener('close', function () { if (lbLast) lbLast.focus(); });
  }

  /* ---------- Pop-ins, same as the homepage: green ribbon burst + gentle fact toasts ---------- */
  var RIB = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1.5c-2.4 0-4.3 1.9-4.3 4.3 0 1.7.7 3.4 1.8 5L3.6 20.3l2.9 2.2 5.5-7.6 5.5 7.6 2.9-2.2-5.9-9.5c1.1-1.6 1.8-3.3 1.8-5 0-2.4-1.9-4.3-4.3-4.3zm0 2.6c1 0 1.7.8 1.7 1.7 0 1-.5 2.2-1.7 3.9-1.2-1.7-1.7-2.9-1.7-3.9 0-.9.7-1.7 1.7-1.7z"/></svg>';
  var XIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var ss = { get: function (k) { try { return sessionStorage.getItem('mf-amb-' + k); } catch (e) { return null; } }, set: function (k, v) { try { sessionStorage.setItem('mf-amb-' + k, v); } catch (e) {} } };
  var isStill = function () { return still || document.documentElement.getAttribute('data-motion') === 'reduce'; };
  var burst = document.createElement('div'); burst.className = 'amb-burst'; burst.setAttribute('aria-hidden', 'true'); document.body.appendChild(burst);
  var toast = document.createElement('div'); toast.className = 'amb-toast'; toast.setAttribute('role', 'status'); toast.hidden = true; document.body.appendChild(toast);
  var topLayer = function (el) { if (!el.showPopover) return; if (!el.hasAttribute('popover')) el.setAttribute('popover', 'manual'); try { el.hidePopover(); } catch (e) {} try { el.showPopover(); } catch (e) {} };
  function ribbonBurst(x, y) {
    if (isStill()) return;
    var n = 14, h = '';
    for (var i = 0; i < n; i++) {
      var a = (Math.PI * 2 * i) / n + Math.random() * .4, d = 70 + Math.random() * 90;
      h += '<i style="left:' + x + 'px;top:' + y + 'px;--dx:' + (Math.cos(a) * d).toFixed(0) + 'px;--dy:' + (Math.sin(a) * d - 40).toFixed(0) + 'px;--r:' + (Math.random() * 360 | 0) + 'deg;--s:' + (.6 + Math.random() * .7).toFixed(2) + '">' + RIB + '</i>';
    }
    h += '<b style="left:' + x + 'px;top:' + y + 'px">' + RIB + '</b>';
    burst.innerHTML = h; topLayer(burst); burst.classList.remove('go'); void burst.offsetWidth; burst.classList.add('go');
    clearTimeout(ribbonBurst.t); ribbonBurst.t = setTimeout(function () { burst.innerHTML = ''; burst.classList.remove('go'); if (burst.hidePopover) try { burst.hidePopover(); } catch (e) {} }, 1500);
  }
  var toastT;
  function hideToast() { document.body.classList.remove('amb-toast-on'); toast.classList.remove('on'); setTimeout(function () { toast.hidden = true; if (toast.hidePopover) try { toast.hidePopover(); } catch (e) {} }, 400); }
  function showToast(html, ms) {
    toast.innerHTML = '<span class="amb-toast-rib">' + RIB + '</span><div>' + html + '</div><button type="button" aria-label="Dismiss">' + XIC + '</button>';
    toast.hidden = false; document.body.classList.add('amb-toast-on'); topLayer(toast); toast.classList.remove('on'); void toast.offsetWidth; toast.classList.add('on');
    toast.querySelector('button').onclick = hideToast;
    clearTimeout(toastT); toastT = setTimeout(hideToast, ms || 9000);
  }
  /* pledge and "start your journey" links: a ribbon unfurls before we go */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href="donorcard.html"], a[href="organ-donation-ambassador-register.html"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || isStill()) return;
    e.preventDefault();
    var r = a.getBoundingClientRect();
    ribbonBurst(r.left + r.width / 2, r.top + r.height / 2);
    showToast(/register/.test(a.getAttribute('href')) ? '<b>Welcome aboard, future ambassador.</b> Opening registration…' : '<b>Thank you for choosing to pledge.</b> Opening the donor card…', 1600);
    setTimeout(function () { location.href = a.href; }, 900);
  });
  var FACTS = [
    '<b>One donor can save up to eight lives</b> and improve many more through tissue donation. <a href="donorcard.html">Pledge</a>',
    '<b>The training is 100% online.</b> Module 1 takes about four hours, at your own pace. <a href="organ-donation-ambassador-register.html">Start today</a>',
    '<b>Donor or recipient family, or a recipient yourself?</b> Module 1 is free for you. <a href="organ-donation-ambassador-register.html">Register</a>',
    '<b>Brain death is death.</b> It is not a coma, and it is certified by a panel of doctors. <a href="brain-death.html">Learn more</a>',
    '<b>All major religions support organ donation</b> as an act of giving. <a href="faqs.html">Read more</a>'
  ];
  var fi = 0, factTimer;
  function factTick() {
    if (document.hidden || document.querySelector('dialog[open]') || document.body.classList.contains('reel-view') || document.body.classList.contains('touring') || document.body.classList.contains('ask-open')) return;
    var shown = +(ss.get('facts') || 0); if (shown >= 4) { clearInterval(factTimer); return; }
    ss.set('facts', shown + 1); showToast(FACTS[fi++ % FACTS.length]);
  }
  setTimeout(function () { factTick(); factTimer = setInterval(factTick, 75000); }, 20000);

  /* ---------- Floating "Become an ambassador" button ----------
     Shows once the hero is gone, and steps aside whenever another join button,
     the film, the footer, a pop-in or a dialog is on screen, so it never doubles up. */
  var sticky = $('#amb-sticky');
  if (sticky && 'IntersectionObserver' in window) {
    var blockers = $$('main a[href="organ-donation-ambassador-register.html"]').filter(function (a) { return a !== sticky && !a.closest('.megabar, .drawer'); });
    ['.amb-hero', '#reel-player', '.footer', '.cta-pair'].forEach(function (s) { var el = $(s); if (el) blockers.push(el); });
    var inView = new Set();
    var setSticky = function () {
      var hide = inView.size > 0 || document.body.classList.contains('amb-toast-on') || !!document.querySelector('dialog[open]');
      sticky.classList.toggle('on', !hide);
      sticky.setAttribute('aria-hidden', String(hide)); sticky.tabIndex = hide ? -1 : 0;
    };
    var bio = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) inView.add(e.target); else inView.delete(e.target); });
      setSticky();
    }, { rootMargin: '0px 0px -40px 0px' });
    blockers.forEach(function (b) { bio.observe(b); });
    new MutationObserver(setSticky).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    document.addEventListener('close', setSticky, true);
    document.addEventListener('click', function () { setTimeout(setSticky, 50); });
  }

  /* ---------- Ambassador sign-in: opens the Knowledge Hub (see js/amb-auth.js) ---------- */
  var lf = $('#amb-login'), AUTH = window.MF_AMB;
  if (lf && AUTH) {
    var card = lf.closest('.login-card'), me = AUTH.user();
    if (me) {
      card.innerHTML = '<h2>Welcome back</h2><p>You are signed in as <b style="color:#fff">' + esc(me.name) + '</b>.</p>' +
        '<p style="margin-top:1.4rem"><a class="btn btn-sun" style="width:100%;color:#1A1A1A" href="' + AUTH.HUB + '">Open the Knowledge Hub</a></p>' +
        '<p class="small" style="margin-top:1rem;color:var(--on-deep-soft)">Not you? <a href="#amb-signin" data-amb-out>Sign out</a></p>';
      $('[data-amb-out]', card).addEventListener('click', function (e) { e.preventDefault(); AUTH.signOut(); location.reload(); });
    } else { AUTH.bindForm(lf, function () { location.href = AUTH.HUB; }); }
  }
})();
