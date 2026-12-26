/* Small extras for the alternative layouts. All the real features live in the original js/ files. */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var root = document.documentElement;
  var still = function () { return root.getAttribute('data-motion') === 'reduce' || matchMedia('(prefers-reduced-motion: reduce)').matches; };

  /* 1. A frame on the wall opens the same donor story as the memorial below */
  document.addEventListener('click', function (e) {
    var f = e.target.closest('[data-lx-donor]'); if (!f) return;
    var d = $('#donors [data-donor="' + f.getAttribute('data-lx-donor') + '"]'); if (d) d.click();
  });

  /* 2. Lights go out, then come back on one home at a time */
  var yes = $('[data-lx-yes]'), wins = $('.lx-wins');
  if (yes && wins) yes.addEventListener('click', function () {
    if (still()) return;
    wins.classList.remove('go'); wins.classList.add('off');
    setTimeout(function () { wins.classList.remove('off'); wins.classList.add('go'); }, 700);
  });

  /* 2. The menu starts at the foot of the hero, so its panels open upwards until it reaches the top */
  var bar = $('.lx-eight-windows .megabar');
  if (bar) {
    var flip = function () { bar.classList.toggle('up', bar.getBoundingClientRect().top > innerHeight * .45); };
    addEventListener('scroll', flip, { passive: true }); addEventListener('resize', flip); flip();
  }

  /* 4. Full-page menu */
  var btn = $('.lx-menu'), mega = $('#lx-mega');
  if (btn && mega) {
    var set = function (on) {
      document.body.classList.toggle('lx-open', on);
      btn.setAttribute('aria-expanded', String(on)); $('.lx-menu b').textContent = on ? 'Close' : 'Menu';
      if (on) mega.style.top = Math.max(0, $('.hx-mast').getBoundingClientRect().bottom) + 'px';
    };
    btn.addEventListener('click', function () { set(!document.body.classList.contains('lx-open')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.body.classList.contains('lx-open')) { set(false); btn.focus(); } });
    mega.addEventListener('click', function (e) { if (e.target.closest('a, [data-open-search]')) set(false); });
    matchMedia('(max-width: 899.98px)').addEventListener('change', function () { set(false); });
  }
})();

/* lx-find-view: keep the search suggestions on screen when the search box sits low in the window */
(function () {
  var q = document.getElementById('hx-q'), res = document.getElementById('hx-find-res');
  if (!q || !res) return;
  q.addEventListener('input', function () {
    setTimeout(function () {
      var r = res.getBoundingClientRect(), over = r.bottom + 16 - window.innerHeight;
      if (q.value && r.height && over > 0) window.scrollBy(0, over);
    }, 60);
  });
})();
