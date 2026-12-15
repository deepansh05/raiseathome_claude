// Raise at Home parent app (served at /app/). It reads the same parent login and class data as
// my-classes.html (Firebase: parents, plans, teachers), only for the parent who is logged in.
// Planning, cancelling, make-ups and invoice downloads stay on my-classes.html, which the app links to.
// Preview without Firebase: open /app/?preview=1 (uses the same browser-only data as my-classes.html?preview=1).
const CFG = window.RAH_FB || {};
const RULES = CFG.rules || { cancels: 2, noticeHours: 48 };
const PAY = CFG.pay || {};
const WA_NO = '917983755846', PHONE = '+91 79837 55846', EMAIL = 'help@raiseathome.com';
const wa = t => `https://wa.me/${WA_NO}?text=${encodeURIComponent(t)}`;
const SITE = '../';
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const ym = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
const monthName = m => new Date(m + '-01T12:00').toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
const when = iso => new Date(iso).toLocaleString(undefined, { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const inr = n => '₹' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
const total = inv => inv.total ?? inv.amount;
const upiLink = inv => 'upi://pay?' + new URLSearchParams({ pa: PAY.vpa, pn: PAY.payee, am: Number(total(inv)).toFixed(2), cu: 'INR', tn: ('RAH ' + inv.no).slice(0, 50) }).toString().replace(/%40/g, '@');
const sortS = a => [...a].sort((x, y) => String(x.at).localeCompare(String(y.at)));
const nice = e => (e && e.code ? ({
  'auth/invalid-credential': 'That email and password do not match. Try again or reset your password.',
  'auth/wrong-password': 'That password is not right. Try again or reset it.',
  'auth/user-not-found': 'No account with that email yet. Choose "Create an account".',
  'auth/email-already-in-use': 'An account with this email already exists. Log in instead.',
  'auth/weak-password': 'Please use a password of at least 6 characters.',
  'auth/invalid-email': 'Please check the email address.',
  'auth/popup-closed-by-user': 'The Google window was closed before signing in.',
  'auth/popup-blocked': 'Google sign-in could not open here. Please log in with your email and password.',
  'permission-denied': 'You do not have permission to see this.'
}[e.code] || e.message) : String(e));

const I = {
  cal: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 17.5h.01M12 17.5h.01"/></svg>',
  bars: '<svg viewBox="0 0 24 24"><path d="M6 20V11M12 20V5M18 20v-7" stroke-width="3.2"/></svg>',
  wallet: '<svg viewBox="0 0 24 24"><path d="M4 6.5A2.5 2.5 0 0 1 6.5 4H18v4"/><path d="M4 6.5V18a2 2 0 0 0 2 2h14V8H6.5A2.5 2.5 0 0 1 4 6.5z"/><circle cx="16.5" cy="14" r="1.3"/></svg>',
  calPlus: '<svg viewBox="0 0 24 24"><path d="M21 12V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h7M16 3v4M8 3v4M3 10h18M18 15v6M15 18h6"/></svg>',
  book: '<svg viewBox="0 0 24 24"><path d="M12 7v14M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></svg>',
  chat: '<svg viewBox="0 0 24 24"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22z"/></svg>',
  bell: '<svg viewBox="0 0 24 24"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></svg>',
  go: '<svg class="go" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg>',
  phone: '<svg viewBox="0 0 24 24"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>',
  mail: '<svg viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/></svg>',
  doc: '<svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/></svg>',
  globe: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/></svg>'
};

// ---------- data: Firebase, or browser-only preview ----------
if (new URLSearchParams(location.search).has('preview')) sessionStorage.setItem('rahAppPreview', '1');
const PREVIEW = sessionStorage.getItem('rahAppPreview') === '1';
async function firebaseBackend(cfg) {
  const base = `https://www.gstatic.com/firebasejs/${cfg.sdk || '13.5.0'}/`;
  const [{ initializeApp }, A, F] = await Promise.all([import(base + 'firebase-app.js'), import(base + 'firebase-auth.js'), import(base + 'firebase-firestore.js')]);
  const app = initializeApp(cfg.config);
  const auth = A.getAuth(app), db = F.getFirestore(app);
  return {
    onUser: cb => A.onAuthStateChanged(auth, u => cb(u && { uid: u.uid, email: u.email, name: u.displayName || '' })),
    google: () => A.signInWithPopup(auth, new A.GoogleAuthProvider()),
    login: (e, p) => A.signInWithEmailAndPassword(auth, e, p),
    signup: async (e, p) => { const c = await A.createUserWithEmailAndPassword(auth, e, p); A.sendEmailVerification(c.user).catch(() => {}); },
    reset: e => A.sendPasswordResetEmail(auth, e),
    logout: () => A.signOut(auth),
    getProfile: async uid => { const s = await F.getDoc(F.doc(db, 'parents', uid)); return s.exists() ? s.data() : null; },
    myPlans: async uid => (await F.getDocs(F.query(F.collection(db, 'plans'), F.where('uid', '==', uid)))).docs.map(d => ({ id: d.id, ...d.data() })),
    getTeacher: async id => { const s = await F.getDoc(F.doc(db, 'teachers', id)); return s.exists() ? { id, ...s.data() } : null; }
  };
}
function previewBackend() {
  const load = () => ({ parents: {}, plans: {}, teachers: {}, ...JSON.parse(localStorage.getItem('rahPreviewDB') || '{}') });
  let cb = () => {};
  const cur = () => JSON.parse(sessionStorage.getItem('rahPreviewUser') || 'null');
  const set = u => { sessionStorage.setItem('rahPreviewUser', JSON.stringify(u)); cb(u); };
  const fake = email => ({ uid: 'u_' + email.replace(/\W/g, ''), email, name: '' });
  return {
    preview: true,
    onUser: f => { cb = f; setTimeout(() => f(cur()), 0); },
    google: async () => set({ ...fake('parent@example.com'), name: 'Preview Parent' }),
    login: async e => set(fake(e)), signup: async e => set(fake(e)), reset: async () => {},
    logout: async () => set(null),
    getProfile: async uid => load().parents[uid] || null,
    myPlans: async uid => Object.entries(load().plans).map(([id, p]) => ({ id, ...p })).filter(p => p.uid === uid),
    getTeacher: async id => { const t = load().teachers[id]; return t ? { id, ...t } : null; }
  };
}

// pages of the website opened from here show app-style (app bar, tabs; see site.js)
try { sessionStorage.setItem('rahApp', '1'); } catch (e) {}

// ---------- state ----------
const S = { B: null, ready: false, user: null, profile: null, plans: [], teacher: null, err: '' };
const view = $('#view');
const live = () => S.plans.filter(p => p.status !== 'withdrawn');
const allSessions = () => live().flatMap(p => (p.sessions || []).map(s => ({ ...s, plan: p })));
const upcoming = () => sortS(allSessions().filter(s => (s.state === 'booked' || s.state === 'pending') && new Date(s.at) > Date.now()));
const done = () => allSessions().filter(s => s.state === 'booked' && new Date(s.at) <= Date.now() && s.plan.status === 'confirmed');
const programs = () => [...new Set([...live().map(p => p.program), S.profile?.program].filter(Boolean))];
const invoices = () => live().filter(p => p.invoice).sort((a, b) => b.month.localeCompare(a.month));
const dueInvoices = () => invoices().filter(p => !p.invoice.paid);
function notices() {
  const n = [];
  for (const p of dueInvoices()) n.push({ t: `Invoice ${p.invoice.no} for ${monthName(p.month)} is ${p.payClaim ? 'being checked' : 'due'}: ${inr(total(p.invoice))}`, h: '#payments' });
  for (const p of live()) {
    if (p.adminNote && ['changes', 'requested', 'confirmed'].includes(p.status)) n.push({ t: `Note from RAH (${monthName(p.month)}): ${p.adminNote}`, h: '#classes' });
    if (p.status === 'changes') n.push({ t: `RAH asked for changes to your ${monthName(p.month)} plan.`, h: SITE + 'my-classes.html' });
    if (p.status === 'requested') n.push({ t: `Your ${monthName(p.month)} plan is waiting for RAH to confirm.`, h: '#classes' });
  }
  for (const s of allSessions()) if (s.state === 'pending') n.push({ t: `Make-up class on ${when(s.at)} is waiting for RAH to confirm.`, h: '#classes' });
  return n;
}

// ---------- screens ----------
const bar = t => `<div class="bar"><a href="#home" aria-label="Back to home">${I.back}</a><h1>${esc(t)}</h1></div>`;
const childName = () => S.profile?.child || 'your child';
const loginCta = what => `<section class="card"><h3>Log in to see ${esc(what)}</h3><p class="muted small">Use the same login as the My classes page on our website.</p><a class="btn btn-main full" href="#login">Log in</a></section>`;
const item = (href, icon, title, sub, ext) => `<a class="item" href="${esc(href)}"${ext ? ' target="_blank" rel="noopener"' : ''}>${icon}<span>${esc(title)}${sub ? `<small>${esc(sub)}</small>` : ''}</span>${I.go}</a>`;

function home() {
  const next = upcoming()[0], progs = programs(), n = S.user ? notices().length : 0;
  const first = (S.profile?.name || S.user?.name || '').trim().split(' ')[0];
  const tiles = [
    ['#classes', I.cal, 'My Classes', 'Schedule and attendance'],
    ['#progress', I.bars, 'Progress', "Child's development"],
    ['#payments', I.wallet, 'Payments', 'Fees and invoices'],
    [SITE + 'book-demo.html', I.calPlus, 'Book a Class', 'Book a demo'],
    ['#resources', I.book, 'Resources', 'Notes, homework, printables'],
    ['#support', I.chat, 'Support', 'Contact our team']
  ];
  return `<section class="hero">
    <div class="hero-top"><div class="brand"><img src="../img/logo.png" alt="" width="44" height="44"><div><h1>Raise at Home</h1><p>Parent Learning Portal</p></div></div><a class="bell" href="#updates" aria-label="Updates${n ? `, ${n} new` : ''}">${I.bell}${n ? '<i></i>' : ''}</a></div>
    <div class="welcome"><h2>Welcome back${first ? ', ' + esc(first) : ''}!</h2>
      <p class="sub">${S.user && S.profile?.child ? `${esc(S.profile.child)}'s learning journey, all in one place.` : "Your child's learning journey starts here."}</p>
      <div class="stats">
        <a href="#progress"><b>${S.user ? progs.length || 'My' : 'My'}</b><small>Learning program${progs.length === 1 ? '' : 's'}</small></a>
        <a href="#classes"><b class="${next ? 'when' : ''}">${next ? esc(when(next.at)) : 'Next'}</b><small>${next ? 'Next class' : S.user ? 'No upcoming classes yet' : 'Upcoming classes'}</small></a>
      </div>${next && joinUrl(next.plan) ? `<a class="btn btn-sun full" style="margin-top:12px" href="${esc(joinUrl(next.plan))}" target="_blank" rel="noopener">Join class</a>` : ''}</div></section>
    <h2 class="sec">${S.user ? 'What would you like to do?' : 'Explore'}</h2>
    <div class="tiles">${tiles.map(([h, i, t, s]) => `<a class="tile" href="${h}">${i}<b>${t}</b><small>${s}</small></a>`).join('')}</div>
    ${!S.user && S.ready ? '<div class="row"><a class="btn btn-main full" href="#login">Log in to see your classes</a></div>' : ''}
    ${installHint()}`;
}

function classes() {
  if (!S.user) return bar('My Classes') + loginCta("your child's classes");
  const up = upcoming(), past = sortS(allSessions().filter(s => new Date(s.at) <= Date.now())).reverse().slice(0, 12);
  const tag = s => s.state === 'cancelled' ? `<span class="st st-off">Cancelled${s.by === 'rah' ? ' by RAH' : ''}</span>`
    : s.state === 'pending' ? '<span class="st st-wait">Make-up, to be confirmed</span>'
    : s.state === 'declined' ? '<span class="st st-off">Make-up not possible</span>'
    : s.plan.status !== 'confirmed' ? '<span class="st st-wait">Requested</span>'
    : new Date(s.at) <= Date.now() ? '<span class="st st-ok">Completed</span>'
    : s.makeup ? '<span class="st st-mk">Make-up</span>' : '<span class="st st-ok">Booked</span>';
  const li = s => `<li class="${['cancelled', 'declined'].includes(s.state) ? 'gone' : ''}"><span>${esc(when(s.at))}</span>${tag(s)}</li>`;
  const cur = live().find(p => p.month === ym(new Date()));
  const used = cur ? (cur.sessions || []).filter(s => s.state === 'cancelled' && s.by === 'parent').length : 0;
  return bar('My Classes') + `
    ${S.teacher ? `<section class="card"><p class="muted small" style="margin:0">${esc(childName())}'s teacher</p><h3>${esc(S.teacher.name)}</h3>${S.teacher.about ? `<p class="small" style="margin:4px 0 0">${esc(S.teacher.about)}</p>` : ''}</section>` : ''}
    <section class="card"><h3>Upcoming classes</h3><p class="muted small" style="margin:0">Times are in your time zone.</p>
      ${up.length ? `<ul class="list">${up.slice(0, 15).map(li).join('')}</ul>` : '<p class="small">No upcoming classes yet. Plan your month on the My classes page.</p>'}
      <div class="row">${up[0] && joinUrl(up[0].plan) ? `<a class="btn btn-sun" href="${esc(joinUrl(up[0].plan))}" target="_blank" rel="noopener">Join class</a>` : ''}<a class="btn btn-main" href="${SITE}my-classes.html">Plan, cancel or reschedule</a></div>
      <p class="note">You can cancel up to ${RULES.cancels} classes a month, at least ${RULES.noticeHours / 24} days before the class, and request a make-up class for each.${cur ? ` Used this month: ${used} of ${RULES.cancels}.` : ''}</p></section>
    ${past.length ? `<section class="card"><h3>Attendance</h3><ul class="list">${past.map(li).join('')}</ul></section>` : ''}`;
}

function progress() {
  if (!S.user) return bar('Progress') + loginCta("your child's progress");
  const d = done(), m = ym(new Date());
  const cur = live().find(p => p.month === m && p.status === 'confirmed');
  const curAll = cur ? (cur.sessions || []).filter(s => s.state === 'booked') : [];
  const curDone = curAll.filter(s => new Date(s.at) <= Date.now()).length;
  const pct = curAll.length ? Math.round(curDone / curAll.length * 100) : 0;
  const months = new Set(d.map(s => s.plan.month)).size;
  const notes = live().filter(p => p.progressNote).sort((a, b) => b.month.localeCompare(a.month));
  return bar('Progress') + `
    <div class="kpis"><div class="kpi"><b>${d.length}</b><small>Classes completed</small></div><div class="kpi"><b>${months}</b><small>Month${months === 1 ? '' : 's'} of learning</small></div></div>
    <section class="card"><h3>${esc(monthName(m))}</h3>
      ${cur ? `<div class="meter"><i style="width:${pct}%"></i></div><p class="small muted" style="margin:0">${curDone} of ${curAll.length} classes done this month</p>` : '<p class="small muted">No confirmed classes this month yet.</p>'}</section>
    <section class="card"><h3>Learning programs</h3>${programs().length ? `<ul class="list">${programs().map(p => `<li><span>${esc(p)}</span>${I.star}</li>`).join('')}</ul>` : '<p class="small muted">None yet.</p>'}</section>
    ${notes.map(p => `<section class="card"><h3>Teacher's note, ${esc(monthName(p.month))}</h3><p class="small" style="margin:0">${esc(p.progressNote)}</p></section>`).join('')}
    <section class="card"><h3>Want a detailed progress update?</h3><p class="small muted">Ask us for a progress review with ${esc(childName())}'s teacher.</p><a class="btn btn-wa" href="${wa(`Hi RAH, could I get a progress update for ${childName()}?`)}" target="_blank" rel="noopener">Ask on WhatsApp</a></section>`;
}

function payments() {
  if (!S.user) return bar('Payments') + loginCta('your fees and invoices');
  const inv = invoices();
  const card = p => {
    const v = p.invoice, st = v.paid ? '<span class="st st-ok">Paid</span>' : p.payClaim ? '<span class="st st-wait">Being checked</span>' : '<span class="st st-wait">Due</span>';
    return `<section class="card"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px"><div><p class="muted small" style="margin:0">${esc(monthName(p.month))} &middot; ${esc(v.no)}</p><p class="amt">${inr(total(v))}</p><p class="small muted" style="margin:0">${esc(p.program)}${v.classes ? ` &middot; ${v.classes} classes` : ''}</p></div>${st}</div>
      <div class="row">${!v.paid && PAY.vpa ? `<a class="btn btn-sun" href="${esc(upiLink(v))}">Pay with UPI app</a>` : ''}<a class="btn btn-line" href="${SITE}my-classes.html#p-${esc(p.id)}">${v.paid ? 'Download invoice' : 'Invoice, QR and "I have paid"'}</a></div>
      ${!v.paid ? `<p class="small muted">After paying, please <a href="${wa(`Hi RAH, I have paid invoice ${v.no}. Sharing the screenshot.`)}" target="_blank" rel="noopener">send the screenshot on WhatsApp</a>.</p>` : ''}</section>`;
  };
  return bar('Payments') + (inv.length ? inv.map(card).join('') : '<section class="card"><h3>No invoices yet</h3><p class="small muted">Your monthly invoice appears here once RAH confirms your classes.</p></section>')
    + `<p class="small muted">Payments are by UPI. Paying from outside India? <a href="${wa('Hi RAH, I would like to pay my invoice from outside India.')}" target="_blank" rel="noopener">Message us on WhatsApp</a>.</p>`;
}

// class work notes and homework: links the team adds per child on the team page (plan.material)
const joinUrl = p => p && p.status === 'confirmed' && /^https:\/\//i.test(p.classLink || '') ? p.classLink : '';
const safeUrl = u => /^https?:\/\//i.test(String(u || '')) ? u : '#';
const dayLabel = d => d ? new Date(d + 'T12:00').toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '';
const material = kind => live().flatMap(p => (p.material || []).filter(m => m.kind === kind).map(m => ({ ...m, child: p.child }))).sort((a, b) => String(b.date).localeCompare(String(a.date)));
function resources() {
  const n = S.user ? material('notes').length : 0, h = S.user ? material('homework').length : 0;
  return bar('Resources') + `<section class="card links">
    ${item('#notes', I.doc, 'Class work notes', S.user ? (n ? `${n} from ${childName()}'s classes` : 'Notes from your teacher will appear here') : 'Log in to see your notes')}
    ${item('#homework', I.calPlus.replace('M18 15v6M15 18h6', 'M9 16l2 2 4-4'), 'Homework assignments', S.user ? (h ? `${h} assignment${h === 1 ? '' : 's'}` : 'Homework from your teacher will appear here') : 'Log in to see homework')}
    ${item(SITE + 'resources.html', I.book, 'Free printables', 'Worksheets and activity packs to download')}
  </section>`;
}
function matList(kind, title, empty) {
  if (!S.user) return bar(title) + loginCta(title.toLowerCase());
  const list = material(kind), today = new Date().toISOString().slice(0, 10);
  return bar(title) + (list.length ? `<section class="card links">${list.map(m => `<a class="item" href="${esc(safeUrl(m.url))}" target="_blank" rel="noopener">${I.doc}<span>${esc(m.title)}<small>${esc(dayLabel(m.date))}${m.due ? ` &middot; due ${esc(dayLabel(m.due))}` : ''}</small></span>${m.due ? (m.due < today ? '<span class="st st-off">Past due</span>' : '<span class="st st-wait">Due</span>') : I.go}</a>`).join('')}</section>`
    : `<section class="card"><h3>Nothing here yet</h3><p class="small muted">${empty}</p></section>`);
}
const notes = () => matList('notes', 'Class work notes', `${childName()}'s teacher adds notes from each class here.`);
const homework = () => matList('homework', 'Homework assignments', `Homework from ${childName()}'s teacher will appear here, with due dates.`);

function support() {
  return bar('Support') + `<section class="card links">
    ${item(wa('Hi RAH, I need help with my child\'s classes.'), '<svg viewBox="0 0 24 24"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22z"/></svg>', 'Chat on WhatsApp', 'Fastest way to reach our team', true)}
    ${item('tel:' + PHONE.replace(/\s/g, ''), I.phone, 'Call us', PHONE)}
    ${item('mailto:' + EMAIL, I.mail, 'Email us', EMAIL)}
  </section>
  <section class="card links">
    ${item(SITE + 'terms.html', I.doc, 'Terms for parents', 'Classes, cancellations and make-ups')}
    ${item(SITE + 'refunds.html', I.doc, 'Refund policy', '')}
    ${item(SITE + 'privacy.html', I.doc, 'Privacy', '')}
    ${item(SITE + '?app=0', I.globe, 'Visit our website', 'www.raiseathome.com', true)}
  </section>`;
}

function updates() {
  if (!S.user) return bar('Updates') + loginCta('updates about your classes');
  const n = notices();
  return bar('Updates') + (n.length ? `<section class="card links">${n.map(x => `<a class="item" href="${esc(x.h)}">${I.bell}<span>${esc(x.t)}</span>${I.go}</a>`).join('')}</section>` : '<section class="card"><h3>You are all caught up</h3><p class="small muted">Notes from RAH, invoices and make-up updates will show here.</p></section>');
}

function profile() {
  if (!S.user) return bar('Profile') + loginCta('your details') + support().replace(bar('Support'), '');
  const p = S.profile || {};
  const row = (k, v) => v ? `<li><span class="muted">${k}</span><span>${esc(v)}</span></li>` : '';
  return bar('Profile') + `<section class="card"><h3>${esc(p.name || S.user.name || 'Your details')}</h3><p class="small muted" style="margin:0">${esc(S.user.email)}</p>
    <ul class="list">${row('Child', p.child)}${row("Child's age", p.age)}${row('Program', p.program)}${row('Mode', p.mode)}${row('WhatsApp', p.phone)}${row('Place', p.place)}</ul>
    <div class="row"><a class="btn btn-line" href="${SITE}my-classes.html">Edit my details</a><button class="btn btn-line" type="button" id="logout">Log out</button></div></section>
    ${PREVIEW ? '<p class="small muted">Preview mode: data is kept only in this browser.</p>' : ''}`;
}

function login() {
  if (S.user) { location.hash = '#home'; return ''; }
  if (!S.B) return bar('Log in') + `<section class="card"><h3>Parent login is coming soon</h3><p class="small">Until then, message us to plan or change your child's classes.</p><a class="btn btn-wa" href="${wa("Hi RAH, I need help with my child's class schedule.")}" target="_blank" rel="noopener">Message us on WhatsApp</a></section>`;
  return bar('Log in') + `<section class="card"><h3>Log in to Raise at Home</h3><p class="small muted">Use the same login as the My classes page on our website.</p>
    <button type="button" class="btn btn-line full" id="a-google">Continue with Google</button>
    <p class="or">or use your email</p>
    <form class="form" id="a-form" novalidate>
      <label>Email<input name="email" type="email" autocomplete="email" required></label>
      <label>Password<input name="pw" type="password" autocomplete="current-password" minlength="6" required></label>
      <p class="err" hidden></p><p class="ok" hidden></p>
      <div class="row"><button class="btn btn-main full" type="submit">Log in</button></div>
      <div class="row" style="justify-content:space-between"><button type="button" class="linkbtn" id="a-mode">New here? Create an account</button><button type="button" class="linkbtn" id="a-reset">Forgot password?</button></div>
    </form></section>`;
}
function wireLogin() {
  const f = $('#a-form'); if (!f) return;
  let signup = false;
  const err = $('.err', f), ok = $('.ok', f);
  const show = (el, t) => { err.hidden = ok.hidden = true; if (el) { el.textContent = t; el.hidden = false; } };
  $('#a-google').onclick = () => S.B.google().catch(e => show(err, nice(e)));
  $('#a-mode').onclick = () => { signup = !signup; f.querySelector('[type=submit]').textContent = signup ? 'Create account' : 'Log in'; $('#a-mode').textContent = signup ? 'Already have an account? Log in' : 'New here? Create an account'; };
  $('#a-reset').onclick = () => { const e = f.elements.email.value.trim(); if (!e) return show(err, 'Type your email above, then tap "Forgot password?" again.'); S.B.reset(e).then(() => show(ok, 'We have emailed you a link to set a new password.')).catch(x => show(err, nice(x))); };
  f.onsubmit = ev => { ev.preventDefault(); const e = f.elements.email.value.trim(), p = f.elements.pw.value; if (!e || p.length < 6) return show(err, 'Please enter your email and a password of at least 6 characters.'); show(null); (signup ? S.B.signup(e, p) : S.B.login(e, p)).catch(x => show(err, nice(x))); };
}

function installHint() {
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (standalone || localStorage.getItem('rahAppHint') === 'no') return '';
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  return `<div class="install"><b>Add this app to your home screen</b>${ios ? 'In Safari, tap the Share button, then <b style="display:inline">Add to Home Screen</b>.' : 'In Chrome, tap the menu (&#8942;), then <b style="display:inline">Install app</b> or <b style="display:inline">Add to Home screen</b>.'} <button type="button" class="linkbtn" id="hint-x">Hide</button></div>`;
}

const ROUTES = { home, classes, progress, payments, resources, notes, homework, support, updates, profile, login };
const TAB = { home: 'home', classes: 'classes', progress: 'home', payments: 'home', resources: 'resources', notes: 'resources', homework: 'resources', support: 'home', updates: 'home', profile: 'profile', login: 'profile' };
function draw() {
  const r = (location.hash.slice(1) || 'home').split('?')[0];
  const fn = ROUTES[r] || home;
  const busy = !S.ready && r !== 'home' && r !== 'resources' && r !== 'support';
  view.innerHTML = busy ? '<p class="loading">Loading...</p>' : (S.err && S.user ? `<p class="card small">${esc(S.err)}</p>` : '') + fn();
  document.querySelectorAll('.tabbar a').forEach(a => a.classList.toggle('on', a.dataset.tab === TAB[r]));
  wireLogin();
  const lo = $('#logout'); if (lo) lo.onclick = () => S.B.logout().then(() => { location.hash = '#home'; });
  const hx = $('#hint-x'); if (hx) hx.onclick = () => { localStorage.setItem('rahAppHint', 'no'); draw(); };
}
addEventListener('hashchange', () => { draw(); scrollTo(0, 0); });

(async () => {
  draw();
  try { S.B = CFG.config && CFG.config.apiKey && !PREVIEW ? await firebaseBackend(CFG) : PREVIEW ? previewBackend() : null; } catch (e) { S.B = null; }
  if (!S.B) { S.ready = true; return draw(); }
  S.B.onUser(async u => {
    S.user = u; S.profile = null; S.plans = []; S.teacher = null; S.err = '';
    if (u) {
      try {
        S.profile = await S.B.getProfile(u.uid);
        S.plans = await S.B.myPlans(u.uid);
        S.teacher = S.profile?.teacherId ? await S.B.getTeacher(S.profile.teacherId).catch(() => null) : null;
      } catch (e) { S.err = nice(e); }
      if (location.hash === '#login') location.hash = S.profile ? '#home' : '#profile';
    }
    S.ready = true; draw();
  });
})();

if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js', { scope: './' }).catch(() => {}));
