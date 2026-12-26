/* Ambassador sign-in, shared by the ambassador page and the Knowledge Hub.
   Sign in once on either page and both remember it, so nobody types a password twice.

   FOR THE DEVELOPER
   1. Set SIGNIN_URL to the Foundation's sign-in address. It receives { username, password }
      and should answer 200 with { "name": "..." }, or 401 when the details are wrong.
   2. The browser alone cannot keep files private. On the live server, also refuse
      js/hub-resources.js (and any poster, slide or game files) to visitors who are not signed in.
   Until SIGNIN_URL is set, sign-in only works as a preview on your own computer or on the
   addresses in PREVIEW_HOSTS. Anywhere else it stays closed. */
(function () {
  'use strict';
  var SIGNIN_URL = '';
  var PREVIEW_HOSTS = ['', 'localhost', '127.0.0.1', 'riyasingh111.github.io'];   /* add a test site here to show the client, e.g. 'test.example.org' */
  var DAYS = 30;                                         /* how long "keep me signed in" lasts, counted from the last visit */
  var KEY = 'mf-ambassador', HUB = 'ambassador-knowledge-hub.html';

  var preview = !SIGNIN_URL && PREVIEW_HOSTS.indexOf(location.hostname) > -1;
  function read(s) { try { return JSON.parse(s.getItem(KEY)); } catch (e) { return null; } }
  function write(s, v) { try { if (v) s.setItem(KEY, JSON.stringify(v)); else s.removeItem(KEY); } catch (e) {} }
  function box(n) { try { return window[n]; } catch (e) { return { getItem: function () { return null; }, setItem: function () {}, removeItem: function () {} }; } }
  var L = box('localStorage'), S = box('sessionStorage');

  function user() {
    var u = read(S) || read(L);
    if (!u || !u.name || !(u.until > Date.now())) return null;
    if (u.keep) { u.until = Date.now() + DAYS * 864e5; write(L, u); }
    return u;
  }
  function save(name, keep) {
    var u = { name: name, keep: !!keep, until: Date.now() + (keep ? DAYS * 864e5 : 12 * 36e5) };
    write(L, keep ? u : null); write(S, keep ? null : u);
    return u;
  }
  function signOut() { write(L, null); write(S, null); }
  function nameFrom(id) { var n = id.split('@')[0].split(/[._\-\s]+/)[0] || 'friend'; return n.charAt(0).toUpperCase() + n.slice(1); }

  function signIn(id, pass, keep) {
    if (SIGNIN_URL) {
      return fetch(SIGNIN_URL, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: id, password: pass }) })
        .then(function (r) {
          if (r.status === 401 || r.status === 403) throw new Error('That username and password do not match. Please try again.');
          if (!r.ok) throw new Error('Sign-in is not responding right now. Please try again in a few minutes.');
          return r.json();
        }, function () { throw new Error('We could not reach the sign-in service. Check your connection and try again.'); })
        .then(function (d) { return save((d && d.name) || nameFrom(id), keep); });
    }
    if (preview) return Promise.resolve(save(nameFrom(id), keep));
    return Promise.reject(new Error('Sign-in opens soon. For access now, write to ambassadors@mohanfoundation.org.'));
  }

  /* Wires any form holding one text field, one password field, a button and a .form-status */
  function bindForm(form, done) {
    var id = form.querySelector('input[type=text]'), pw = form.querySelector('input[type=password]'), st = form.querySelector('.form-status'), btn = form.querySelector('button[type=submit]');
    var keep = document.createElement('label'); keep.className = 'amb-keep';
    keep.innerHTML = '<input type="checkbox" checked><span>Keep me signed in on this device</span>';
    btn.parentNode.parentNode.insertBefore(keep, btn.parentNode);
    if (preview) { var n = document.createElement('p'); n.className = 'amb-preview'; n.textContent = 'Preview: any login works for now.'; form.appendChild(n); }
    var say = function (t) { st.textContent = t; st.classList.add('show'); };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!id.value.trim()) { say('Please enter your username or email.'); id.focus(); return; }
      if (!pw.value) { say('Please enter your password.'); pw.focus(); return; }
      btn.disabled = true; st.classList.remove('show');
      signIn(id.value.trim(), pw.value, keep.firstChild.checked).then(function (u) { pw.value = ''; btn.disabled = false; done(u); },
        function (err) { btn.disabled = false; say(err.message); pw.focus(); });
    });
  }
  window.MF_AMB = { HUB: HUB, user: user, signIn: signIn, signOut: signOut, bindForm: bindForm };
})();
