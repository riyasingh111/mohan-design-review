/* Review copy only: a way back to the voting form, and a filled-in demo sign-in */
(function () {
  var FORM = "https://docs.google.com/forms/d/e/1FAIpQLSdnt2TZo2lVZ-I29KN0lhhZVOG0kre_mVBVDlX9rIuRsZ3i2A/viewform";
  ['amb', 'hub'].forEach(function (k) { var u = document.getElementById(k + '-u'), p = document.getElementById(k + '-p'); if (u && p) { u.value = 'demo'; p.value = 'demo123'; } });
  if (!FORM) return;
  var s = document.createElement('style');
  s.textContent = '.mfvote{position:fixed;z-index:60;left:50%;bottom:18px;transform:translateX(-50%);background:#F2C14E;color:#1A1A1A;font-family:inherit;font-size:15px;line-height:1;font-weight:700;padding:15px 20px;border-radius:5px;text-decoration:none;box-shadow:0 10px 26px -8px rgba(14,42,71,.6)}.mfvote:focus-visible{outline:3px solid #1F5C99;outline-offset:3px}.mfvote-in{display:none}.lx-our-story .mfvote{bottom:4px;padding:11px 18px}@media(max-width:899.98px){.mfvote{display:none}.mfvote-in{display:flex;align-items:center;justify-content:center;min-height:44px;padding:4px 16px;background:#F6B02C;color:#0E2A47;font-family:inherit;font-size:15px;font-weight:700;text-decoration:underline;text-underline-offset:3px}}@media print{.mfvote{display:none}}';
  document.head.appendChild(s);
  var a = document.createElement('a'); a.className = 'mfvote'; a.href = FORM; a.target = 'mf-vote'; a.rel = 'noopener'; a.textContent = 'Vote and comment'; document.body.appendChild(a); /* phones: a line at the very top and one before the footer, never on top of a button */
  [document.body.firstChild, document.querySelector('footer')].forEach(function (x, i) { if (!x) return; var l = a.cloneNode(true); l.className = 'mfvote-in'; l.textContent = i ? 'Seen it all? Vote and comment' : 'Design preview: vote and comment'; x.parentNode.insertBefore(l, x); });
})();
