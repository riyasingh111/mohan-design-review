/* The main menu of "Our story", as marked up by the team in Homepage-Suggestions.pptx.
   ABOUT US, EVENTS and LAW follow the slides. HOME is a plain link: its Annual Report and Policies moved to
   About us, Contact Us is in the top bar and Sitemap in the footer, so no page is listed twice. The other sections stay as they are in index.html.
   A page the team took out of a menu is still listed on that section's "Everything in ..." page. */
const MF = 'https://www.mohanfoundation.org/';
const city = (name, q) => [name, MF + 'activities/index.asp?slt_city=' + (q || name)];

const ABOUT = { t: 'About us', h: 'About us', p: 'Who we are, how the Foundation is governed, and the programmes we have run since 1997.', all: ['hub-about.html', 'Everything in about us'],
  g: [['Who We Are', [['Our History', 'about-us.html'], ['Vision & Mission', MF + 'who.asp#ch'], ['Trustees & Members', 'trustees.html'], ['Advisory Members', 'advisory-members.html'], ['Our Team', 'changemakers.html'], ['Our Supporters', 'supporting-organisations.html'], ['Awards & Accolades', 'awards.html'], ['Annual Reports', 'annual-reports.html'], ['Our Tax Status', 'tax-benefits.html'], ['Institutional Policies & Compliance', MF + 'policy-and-compliances.asp']]],
    ['What We Do', [['Public Education', 'educating-schools-colleges.html'], ['Anudaan: Making Transplants Affordable', 'anudaan.html'], ['TRIOMPH: Patient Support Group', 'patient-support-group.html'], ['Training Programme', 'transplant-coordinators-training-programme.html'], ['Research & Publications', 'research-and-publications.html'], ['Transplant Registry: Kerala', 'http://www.knos.org.in/']]]] };
const LAW = { t: 'Law', h: 'Law', p: 'The Transplantation of Human Organs Act, its rules and forms, and government orders.', all: ['hub-law.html', 'Everything in law & policy'],
  g: [['Acts, Rules, Bills & GOs', [['Transplantation of Human Organs Act 1994', 'tho-act.html'], ['Transplantation of Human Organs Rule 2008', 'tho-rules-2008.html'], ['THO Amendment Bill 2011', MF + 'THO-amendment-bill-2011.pdf'], ['THO Amendment Act 2011', MF + 'THO-amendment-act-2011.pdf'], ['THO Rules 2014', MF + 'THO-Rules-2014.pdf'], ['THO Forms', 'tho-forms.html'], ['Lok Sabha Discussion on Organ Donation', 'loksabha-qa.html'], ['Tamil Nadu GOs', 'tamil-nadu-gos.html']]]] };
const EVENTS = { t: 'Events', h: 'Events', p: 'What our teams and volunteers are doing, city by city.', all: ['activities.html', 'All activities by city'],
  g: [['Activities', [city('Bangalore'), city('Chennai'), city('Chandigarh'), city('Delhi-NCR', 'Delhi'), city('Kolkata'), city('Jharkhand'), city('Palghar'), city('Hyderabad'), city('Jaipur'), city('Manipur'), city('Mumbai'), city('Nagaland'), city('Nagpur'), city('Goa'), city('Tripura'), city('Uttarakhand', 'Rishikesh')]]] };

const esc = s => s.replace(/&/g, '&amp;');
const li = ([t, u]) => `<li><a href="${esc(u)}">${esc(t)}</a></li>`;
const DOWN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const homeTop = '<li><a class="top" href="index.html" aria-current="page">Home</a></li>', homeFold = '<a class="st-home" href="index.html" aria-current="page">Home</a>';
const top = m => `<li class="has-panel"><button class="top" type="button" aria-expanded="false">${esc(m.t)}${DOWN}</button><div class="panel"><div class="wrap"><div class="panel-intro"><h2>${esc(m.h)}</h2><p>${esc(m.p)}</p><a class="textlink" href="${m.all[0]}">${esc(m.all[1])}</a></div><div class="st-groups g${m.g.length}">${m.g.map(([h, l]) => `<div>${h ? `<h3>${esc(h)}</h3>` : ''}<ul>${l.map(li).join('')}</ul></div>`).join('')}</div></div></div></li>`;
const fold = m => `<details><summary>${esc(m.t)}${DOWN}</summary>${m.g.map(([h, l], i) => `${h ? `<p class="st-gh">${esc(h)}</p>` : ''}<ul>${l.map(li).join('')}${i === m.g.length - 1 ? `<li><a class="hub-link" href="${m.all[0]}">${esc(m.all[1])}</a></li>` : ''}</ul>`).join('')}</details>`;

const NEWS = [['MOHAN Foundation Blog', 'https://blog.mohanfoundation.org/'], ['Transplant News Blog', 'https://txnews.mohanfoundation.org/'], ['Commonwealth Event', MF + 'commonwealth-tribute-to-life.asp']].map(li).join('');
const news = s => s.replace('<li><a href="activities.html">Activities by city</a></li>', NEWS);

function parts(html, open, close) { const a = []; let i = 0; while ((i = html.indexOf(open, i)) >= 0) { const j = html.indexOf(close, i) + close.length; a.push([i, j]); i = j; } return a; }
/* swap: [About, Organ donation, Patients, Get involved, Courses, Law, Resources, News] -> the team's order */
function rebuild(html, open, close, make, home) {
  const p = parts(html, open, close); if (p.length !== 8) throw Error('menu: expected 8 sections, found ' + p.length);
  const s = p.map(([a, b]) => html.slice(a, b));
  return html.slice(0, p[0][0]) + [home, make(ABOUT), s[1], s[2], s[3], s[4], make(LAW), s[6], news(s[7]), make(EVENTS)].join('') + html.slice(p[7][1]);
}
exports.bar = mega => rebuild(mega, '<li class="has-panel">', '</ul></div></div></li>', top, homeTop);
exports.drawer = d => rebuild(d, '<details>', '</details>', fold, homeFold);

/* phone, bottom row: the second Menu button becomes Activities */
exports.dock = d => {
  const m = d.match(/<button type="button" data-open-menu[\s\S]*?<\/button>/); if (!m) throw Error('dock');
  return d.replace(m[0], '<a class="d-act" href="#happening" data-hap-go="acts"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v14H4zM4 15l4.500-4 4 3.500 3-2.500 4.500 4"/><circle cx="15.500" cy="9" r="1.300"/></svg>Activities</a>');
};
/* taken out of a menu on purpose, so the build does not call them missing */
exports.agreed = ['aims-and-activities', 'registration-documents', 'physician-education', 'international-partnerships', 'kerala-gos', 'andhra-pradesh-gos', 'path-breaking-order-for-inquest', 'approval-for-renal-transplantation', 'court-judgements', 'policy-and-compliances', 'privacy-policy', 'terms-of-use', 'disclaimer', 'contact', 'activities'].map(x => 'href=' + x + '.html').concat('data-open-menu', 'aria-controls=drawer');
