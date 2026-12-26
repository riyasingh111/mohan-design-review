/* Review copy only: a way back to the voting form, and a filled-in demo sign-in */
(function () {
  var FORM = "https://docs.google.com/forms/d/e/1FAIpQLSdnt2TZo2lVZ-I29KN0lhhZVOG0kre_mVBVDlX9rIuRsZ3i2A/viewform";
  ['amb', 'hub'].forEach(function (k) { var u = document.getElementById(k + '-u'), p = document.getElementById(k + '-p'); if (u && p) { u.value = 'demo'; p.value = 'demo123'; } });
  if (!FORM) return;
  var s = document.createElement('style');
  s.textContent = '.rv{position:fixed;z-index:60;left:50%;bottom:18px;transform:translateX(-50%);background:#F2C14E;color:#1A1A1A;font:800 15px/1 "Plus Jakarta Sans",sans-serif;padding:15px 22px;border-radius:99px;text-decoration:none;box-shadow:0 10px 26px -8px rgba(14,42,71,.6)}.rv:focus-visible{outline:3px solid #1F5C99;outline-offset:3px}@media(max-width:899.98px){.rv{left:auto;right:62px;bottom:calc(82px + env(safe-area-inset-bottom));transform:none;padding:14px 16px;font-size:14px}}@media print{.rv{display:none}}';
  document.head.appendChild(s);
  var a = document.createElement('a'); a.className = 'rv'; a.href = FORM; a.target = 'mf-vote'; a.rel = 'noopener'; a.textContent = 'Vote and comment'; document.body.appendChild(a);
})();
