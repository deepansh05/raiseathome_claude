// Raise at Home: parent login, monthly class planner, cancellations and make-up classes,
// plus the team page (admin.html). Login and storage use Firebase (free Spark plan).
// Config comes from js/chat-data.js (window.RAH_FB), written by build.py.
// With no Firebase config, add ?preview=1 to the URL to try the pages with data saved only in this browser.
const CFG = window.RAH_FB || {};
const RULES = CFG.rules || { cancels: 2, noticeHours: 48 };
const MAXSLOTS = 5;
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const ym = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
const TZ = Intl.DateTimeFormat().resolvedOptions().timeZone || 'local time';
const monthName = m => new Date(m + '-01T12:00').toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
const when = (iso, tz) => new Date(iso).toLocaleString(undefined, { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', ...(tz ? { timeZone: tz } : {}) });
const ist = iso => new Date(iso).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const sid = () => Math.random().toString(36).slice(2, 10);
const timeLabel = t => new Date(`2000-01-01T${t}:00`).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
const TIMES = [];
for (let m = (CFG.slots?.start ?? 7) * 60; m <= (CFG.slots?.end ?? 21) * 60; m += CFG.slots?.step ?? 30) TIMES.push(`${pad(Math.floor(m / 60))}:${pad(m % 60)}`);
const timeOpts = sel => TIMES.map(t => `<option value="${t}"${t === sel ? ' selected' : ''}>${timeLabel(t)}</option>`).join('');
const STATUS = { requested: ['Waiting for RAH to confirm', 'st-wait'], confirmed: ['Confirmed', 'st-ok'], changes: ['RAH asked for changes', 'st-chg'], withdrawn: ['Withdrawn', 'st-off'] };
const badge = s => `<span class="st ${STATUS[s]?.[1] || ''}">${esc(STATUS[s]?.[0] || s)}</span>`;
const nice = e => (e && e.code ? ({
  'auth/invalid-credential': 'That email and password do not match. Try again or reset your password.',
  'auth/wrong-password': 'That password is not right. Try again or reset it.',
  'auth/user-not-found': 'No account with that email yet. Choose "Create an account".',
  'auth/email-already-in-use': 'An account with this email already exists. Log in instead.',
  'auth/weak-password': 'Please use a password of at least 6 characters.',
  'auth/invalid-email': 'Please check the email address.',
  'auth/popup-closed-by-user': 'The Google window was closed before signing in.',
  'permission-denied': 'You do not have permission to do that.'
}[e.code] || e.message) : String(e));

// ---------- backends ----------
async function firebaseBackend(cfg) {
  const base = `https://www.gstatic.com/firebasejs/${cfg.sdk || '13.5.0'}/`;
  const [{ initializeApp }, A, F] = await Promise.all([import(base + 'firebase-app.js'), import(base + 'firebase-auth.js'), import(base + 'firebase-firestore.js')]);
  const app = initializeApp(cfg.config);
  const auth = A.getAuth(app), db = F.getFirestore(app);
  const list = async q => (await F.getDocs(q)).docs.map(d => ({ id: d.id, ...d.data() }));
  return {
    onUser: cb => A.onAuthStateChanged(auth, u => cb(u && { uid: u.uid, email: u.email, name: u.displayName || '', verified: u.emailVerified })),
    google: () => A.signInWithPopup(auth, new A.GoogleAuthProvider()),
    login: (e, p) => A.signInWithEmailAndPassword(auth, e, p),
    signup: async (e, p) => { const c = await A.createUserWithEmailAndPassword(auth, e, p); A.sendEmailVerification(c.user).catch(() => {}); },
    reset: e => A.sendPasswordResetEmail(auth, e),
    logout: () => A.signOut(auth),
    getProfile: async uid => { const s = await F.getDoc(F.doc(db, 'parents', uid)); return s.exists() ? s.data() : null; },
    saveProfile: (uid, d) => F.setDoc(F.doc(db, 'parents', uid), d, { merge: true }),
    myPlans: uid => list(F.query(F.collection(db, 'plans'), F.where('uid', '==', uid))),
    monthPlans: month => list(F.query(F.collection(db, 'plans'), F.where('month', '==', month))),
    addPlan: async d => (await F.addDoc(F.collection(db, 'plans'), d)).id,
    updatePlan: (id, d) => F.updateDoc(F.doc(db, 'plans', id), d),
    setPlan: (id, d) => F.setDoc(F.doc(db, 'plans', id), d, { merge: true }),
    allParents: () => list(F.collection(db, 'parents')),
    getTeacher: async id => { const s = await F.getDoc(F.doc(db, 'teachers', id)); return s.exists() ? { id, ...s.data() } : null; },
    teachers: () => list(F.collection(db, 'teachers')),
    saveTeacher: async (id, d) => { if (id) { await F.setDoc(F.doc(db, 'teachers', id), d, { merge: true }); return id; } return (await F.addDoc(F.collection(db, 'teachers'), d)).id; },
    setParentTeacher: (uid, teacherId) => F.setDoc(F.doc(db, 'parents', uid), { teacherId }, { merge: true })
  };
}
function previewBackend() {
  const K = 'rahPreviewDB';
  const load = () => ({ teachers: {}, ...JSON.parse(localStorage.getItem(K) || '{"parents":{},"plans":{}}') });
  const save = db => localStorage.setItem(K, JSON.stringify(db));
  let cb = () => {};
  const cur = () => JSON.parse(sessionStorage.getItem('rahPreviewUser') || 'null');
  const set = u => { sessionStorage.setItem('rahPreviewUser', JSON.stringify(u)); cb(u); };
  const fake = email => ({ uid: 'u_' + email.replace(/\W/g, ''), email, name: '', verified: true });
  return {
    preview: true,
    onUser: f => { cb = f; setTimeout(() => f(cur()), 0); },
    google: async () => set({ ...fake('parent@example.com'), name: 'Preview Parent' }),
    login: async e => set(fake(e)), signup: async e => set(fake(e)), reset: async () => {},
    logout: async () => set(null),
    getProfile: async uid => load().parents[uid] || null,
    saveProfile: async (uid, d) => { const db = load(); db.parents[uid] = { ...db.parents[uid], ...d }; save(db); },
    myPlans: async uid => Object.entries(load().plans).map(([id, p]) => ({ id, ...p })).filter(p => p.uid === uid),
    monthPlans: async m => Object.entries(load().plans).map(([id, p]) => ({ id, ...p })).filter(p => p.month === m),
    addPlan: async d => { const db = load(), id = sid(); db.plans[id] = d; save(db); return id; },
    updatePlan: async (id, d) => { const db = load(); db.plans[id] = { ...db.plans[id], ...d }; save(db); },
    setPlan: async (id, d) => { const db = load(); db.plans[id] = { ...db.plans[id], ...d }; save(db); },
    allParents: async () => Object.entries(load().parents).map(([id, p]) => ({ id, ...p })),
    getTeacher: async id => { const t = load().teachers[id]; return t ? { id, ...t } : null; },
    teachers: async () => Object.entries(load().teachers).map(([id, t]) => ({ id, ...t })),
    saveTeacher: async (id, d) => { const db = load(); id = id || sid(); db.teachers[id] = { ...db.teachers[id], ...d }; save(db); return id; },
    setParentTeacher: async (uid, teacherId) => { const db = load(); db.parents[uid] = { ...db.parents[uid], teacherId }; save(db); }
  };
}
async function backend() {
  if (CFG.config && CFG.config.apiKey) return firebaseBackend(CFG);
  if (new URLSearchParams(location.search).has('preview')) return previewBackend();
  return null;
}

// ---------- shared login card ----------
function authCard(root, B, note) {
  root.innerHTML = `<div class="auth-card">
  <h2 class="h3">Log in to Raise at Home</h2>${note ? `<p class="small">${note}</p>` : ''}
  <button type="button" class="btn btn-line g-btn" id="a-google"><svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3A12 12 0 1 1 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7A20 20 0 1 0 44 24c0-1.2-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8A12 12 0 0 1 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7A20 20 0 0 0 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2A12 12 0 0 1 12.7 28l-6.5 5A20 20 0 0 0 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3a12 12 0 0 1-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.2-.1-2.4-.4-3.5z"/></svg><span>Continue with Google</span></button>
  <p class="or"><span>or use your email</span></p>
  <form class="form" id="a-form" novalidate>
    <label>Email<input name="email" type="email" autocomplete="email" required></label>
    <label>Password<input name="pw" type="password" autocomplete="current-password" minlength="6" required></label>
    <p class="err" hidden></p><p class="ok" hidden></p>
    <button class="btn btn-main" type="submit">Log in</button>
    <div class="row"><button type="button" class="linkbtn" id="a-mode">New here? Create an account</button><button type="button" class="linkbtn" id="a-reset">Forgot password?</button></div>
  </form></div>`;
  let signup = false;
  const f = $('#a-form', root), err = $('.err', f), ok = $('.ok', f);
  const show = (el, t) => { err.hidden = ok.hidden = true; if (el) { el.textContent = t; el.hidden = false; } };
  $('#a-google', root).onclick = () => B.google().catch(e => show(err, nice(e)));
  $('#a-mode', root).onclick = () => {
    signup = !signup;
    f.querySelector('[type=submit]').textContent = signup ? 'Create account' : 'Log in';
    f.elements.pw.autocomplete = signup ? 'new-password' : 'current-password';
    $('#a-mode', root).textContent = signup ? 'Already have an account? Log in' : 'New here? Create an account';
  };
  $('#a-reset', root).onclick = () => {
    const e = f.elements.email.value.trim();
    if (!e) return show(err, 'Type your email above, then tap "Forgot password?" again.');
    B.reset(e).then(() => show(ok, 'We have emailed you a link to set a new password.')).catch(x => show(err, nice(x)));
  };
  f.onsubmit = ev => {
    ev.preventDefault();
    const e = f.elements.email.value.trim(), p = f.elements.pw.value;
    if (!e || p.length < 6) return show(err, 'Please enter your email and a password of at least 6 characters.');
    show(null);
    (signup ? B.signup(e, p) : B.login(e, p)).catch(x => show(err, nice(x)));
  };
}

// ---------- teacher availability (teacher hours are in India time) ----------
const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const istFmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const toMin = t => { const [h, m] = String(t || '0:0').split(':').map(Number); return h * 60 + (m || 0); };
function fits(teacher, date, time, dur) {
  if (!teacher || !teacher.days) return true;
  const parts = Object.fromEntries(istFmt.formatToParts(new Date(`${date}T${time}:00`)).map(x => [x.type, x.value]));
  const min = +parts.hour * 60 + +parts.minute;
  return teacher.days.includes(WD.indexOf(parts.weekday)) && min >= toMin(teacher.start) && min + (dur || 60) <= toMin(teacher.end);
}
const okTimes = (teacher, date, dur) => TIMES.filter(t => fits(teacher, date, t, dur));
const clock = v => { const [h, m] = v.split(':').map(Number); return `${(h % 12) || 12}:${pad(m)} ${h < 12 ? 'AM' : 'PM'}`; };
const hoursText = t => t && t.days ? `${t.days.slice().sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map(d => WD[d]).join(', ')}, ${clock(t.start)} to ${clock(t.end)} India time` : '';

// ---------- invoices and UPI ----------
const PAY = CFG.pay || {};
const inr = n => '\u20b9' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const total = inv => inv.total ?? inv.amount;
const upiLink = inv => 'upi://pay?' + new URLSearchParams({ pa: PAY.vpa, pn: PAY.payee, am: Number(total(inv)).toFixed(2), cu: 'INR', tn: ('RAH ' + inv.no).slice(0, 50) }).toString().replace(/%40/g, '@');
async function qrSvg(text) {
  const { default: qrcode } = await import('./qrcode.mjs');
  const q = qrcode(0, 'M'); q.addData(text); q.make();
  return q.createSvgTag({ cellSize: 5, margin: 2, scalable: true });
}
// The invoice layout lives in invoice-template.html (plain HTML with {{fields}}), so it can be restyled
// to match the founder's desk invoices without touching this code.
async function openInvoice(p) {
  const w = window.open('', '_blank');
  const tpl = await (await fetch('invoice-template.html?v=' + (CFG.ver || ''))).text();
  const inv = p.invoice, ss = sortS(p.sessions || []), qr = await qrSvg(upiLink(inv));
  const rows = ss.map((s, i) => `<tr><td>${i + 1}</td><td>${esc(ist(s.at))}</td><td>${s.state === 'cancelled' ? 'Cancelled' + (s.by === 'rah' ? ' by RAH' : '') : s.state === 'pending' ? 'Make-up (to be confirmed)' : s.state === 'declined' ? 'Make-up declined' : s.makeup ? 'Make-up class' : 'Class'}</td></tr>`).join('');
  const d = x => new Date(x).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const f = {
    invoice_no: inv.no, invoice_date: d(inv.issued), balance_due: inr(inv.paid ? 0 : total(inv)),
    bill_name: p.parent, bill_place: p.place, bill_phone: p.phone,
    subject: p.program, line: inv.note || `${p.mode} classes for ${new Date(p.month + '-01T12:00').toLocaleDateString('en-US', { month: 'short' })} (${p.child})`,
    rate: inv.rate ? inr(inv.rate) : '-', qty: inv.classes || 1, subtotal: inr(inv.amount), gst_rate: inv.gstRate || 0, gst: inr(total(inv) - inv.amount), total: inr(total(inv)),
    base: location.href.replace(/[^/]*$/, '')
  };
  const html = tpl.replace(/\{\{(\w+)\}\}/g, (_, k) => k === 'session_rows' ? rows : k === 'paid_badge' ? (inv.paid ? '<div class="iv-paid">PAID</div>' : '') : k === 'qr' ? qr : esc(f[k] ?? ''));
  const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
  if (w) w.location = url; else location.href = url;
}

// ---------- rules ----------
const nowMs = () => Date.now();
const isMine = s => s.by === 'parent';
const LIVE = s => s.state === 'booked' || s.state === 'pending';
function parentCancels(plan) { return (plan.sessions || []).filter(s => s.state === 'cancelled' && isMine(s)).length; }
function credits(plan) {
  // a make-up uses up its credit only while it is booked or waiting; if RAH declines or cancels it, the credit comes back
  const used = new Set((plan.sessions || []).filter(s => s.makeupFor && LIVE(s)).map(s => s.makeupFor));
  return (plan.sessions || []).filter(s => s.state === 'cancelled' && !s.makeup && !used.has(s.id));
}
function canCancel(plan, s) {
  if (plan.status !== 'confirmed' || s.state !== 'booked') return [false, ''];
  if (s.makeup) return [false, 'Make-up classes cannot be cancelled online.'];
  if (new Date(s.at) - nowMs() < RULES.noticeHours * 3600e3) return [false, `This class is less than ${RULES.noticeHours / 24} days away, so we are not able to cancel it or offer a make-up class for it. Your teacher has already set this time aside for your child, and we look forward to seeing them. If something urgent has come up, please message us on WhatsApp and we will do our best to help.`];
  if (parentCancels(plan) >= RULES.cancels) return [false, `You have already used your ${RULES.cancels} cancellations for this month, so we are not able to offer another make-up class this time. We are keeping your child's place ready and would love to see them in class. If something unexpected has come up, please message us on WhatsApp and we will do our best to help.`];
  return [true, ''];
}
const safeUrl = u => /^https?:\/\//i.test(String(u || '')) ? u : '#';
const sortM = a => [...(a || [])].sort((x, y) => String(y.date).localeCompare(String(x.date)));
const sortS = a => [...a].sort((x, y) => x.at.localeCompare(y.at));

// ---------- parent page ----------
async function parentPage(root) {
  const B = await backend().catch(() => null);
  const off = $('#pl-off'), auth = $('#pl-auth'), app = $('#pl-app');
  if (!B) { off.hidden = false; return; }
  if (B.preview) $('#pl-preview').hidden = false;
  const P = JSON.parse($('#pl-data').textContent);
  let user = null, profile = null, plans = [], teacher = null;
  let draft = null; // {id?, month, picked: {date: time}, dur, note, child, age}

  B.onUser(async u => {
    user = u;
    if (!u) { app.hidden = true; auth.hidden = false; authCard(auth, B, 'Plan your child\'s classes for the month, cancel or book make-up classes, all in one place.'); return; }
    auth.hidden = true; app.hidden = false;
    app.innerHTML = '<p class="small">Loading your classes...</p>';
    try {
      profile = await B.getProfile(u.uid); plans = await B.myPlans(u.uid);
      teacher = profile && profile.teacherId ? await B.getTeacher(profile.teacherId).catch(() => null) : null;
    }
    catch (e) { app.innerHTML = `<p class="err">${esc(nice(e))}</p>`; return; }
    profile ? render() : editProfile();
  });
  const reload = async () => { plans = await B.myPlans(user.uid); render(); };

  function top() {
    return `<div class="pl-top"><p>Logged in as <b>${esc(user.email)}</b></p><div class="row"><button type="button" class="linkbtn" data-act="profile">Edit my details</button><button type="button" class="linkbtn" data-act="logout">Log out</button></div></div>`;
  }
  function editProfile() {
    const p = profile || { name: user.name };
    app.innerHTML = top() + `<section class="pl-box"><h2 class="h3">${profile ? 'Your details' : 'Welcome! Tell us about you and your child'}</h2>
    <form class="form" id="pf" novalidate>
      <div class="two"><label>Your name<input name="name" required value="${esc(p.name)}" autocomplete="name"></label>
      <label>WhatsApp number<input name="phone" required type="tel" value="${esc(p.phone)}" placeholder="+91 98765 43210" autocomplete="tel"></label></div>
      <label>Country and city<input name="place" required value="${esc(p.place)}" placeholder="e.g. India, Bengaluru"></label>
      <div class="two"><label>Child's name<input name="child" required value="${esc(p.child)}"></label>
      <label>Child's age<input name="age" required inputmode="numeric" value="${esc(p.age)}"></label></div>
      <div class="two"><label>Program<select name="program" required>${(p.program && !P.programs.includes(p.program) ? [p.program, ...P.programs] : P.programs).map(n => `<option${n === p.program ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
      <label>Mode<select name="mode">${['Live online', 'At home'].map(n => `<option${n === p.mode ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div>
      <p class="err" hidden>Please fill in every field.</p>
      <div class="row"><button class="btn btn-main" type="submit">Save and continue</button>${profile ? '<button type="button" class="btn btn-line" data-act="home">Back</button>' : ''}</div>
    </form></section>`;
    const f = $('#pf', app);
    f.onsubmit = async e => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(f)); let ok = true;
      for (const el of f.querySelectorAll('[required]')) { const bad = !el.value.trim(); el.classList.toggle('bad', bad); if (bad) ok = false; }
      $('.err', f).hidden = ok; if (!ok) return;
      d.email = user.email; d.updated = new Date().toISOString();
      try { await B.saveProfile(user.uid, d); profile = { ...profile, ...d }; render(); } catch (x) { $('.err', f).textContent = nice(x); $('.err', f).hidden = false; }
    };
  }

  function planCard(pl) {
    const ss = sortS(pl.sessions || []);
    const cr = credits(pl), used = parentCancels(pl);
    const rows = ss.map(s => {
      const tag = s.state === 'cancelled' ? `<span class="st st-off">Cancelled${s.by === 'rah' ? ' by RAH' : ''}</span>`
        : s.state === 'pending' ? '<span class="st st-wait">Make-up, waiting for RAH to confirm</span>'
        : s.state === 'declined' ? '<span class="st st-off">Make-up not possible at this time, please pick another</span>'
        : s.makeup ? '<span class="st st-mk">Make-up</span>' : '';
      return `<li class="${['cancelled', 'declined'].includes(s.state) ? 'gone' : ''}"><span>${esc(when(s.at))}</span>${tag}
        ${(pl.status === 'confirmed' && s.state === 'booked' && !s.makeup && new Date(s.at) > nowMs()) ? `<button type="button" class="linkbtn" data-act="cancel" data-plan="${pl.id}" data-s="${s.id}">Cancel this class</button>` : ''}</li>`;
    }).join('');
    const edit = ['requested', 'changes'].includes(pl.status);
    return `<article class="pl-card" id="p-${pl.id}"><header><div><h3>${esc(monthName(pl.month))}</h3><p class="small">${esc(pl.child)} &middot; ${esc(pl.program)} &middot; ${esc(pl.mode)} &middot; ${pl.dur} min${pl.teacher ? ` &middot; with ${esc(pl.teacher)}` : ''}</p></div>${badge(pl.status)}</header>
      ${pl.adminNote ? `<p class="pl-note"><b>Note from RAH:</b> ${esc(pl.adminNote)}</p>` : ''}
      ${pl.classLink && /^https:\/\//i.test(pl.classLink) && pl.status === 'confirmed' ? `<p><a class="btn btn-main" href="${esc(pl.classLink)}" target="_blank" rel="noopener">Join class</a></p>` : ''}
      ${ss.length ? `<ul class="sess-list">${rows}</ul>` : pl.sessionsPaid ? `<p>${pl.sessionsPaid} classes paid for this month.</p>` : ''}
      ${pl.status === 'confirmed' ? `<p class="small">Cancellations used this month: ${used} of ${RULES.cancels}. Cancel at least ${RULES.noticeHours / 24} days before a class. Classes RAH cancels do not count, and you always get a make-up for them.</p>` : ''}
      ${pl.status === 'confirmed' && cr.length ? mkBox(pl, cr) : ''}
      ${pl.invoice ? invBox(pl) : ''}
      ${edit ? `<div class="row"><button type="button" class="btn btn-line" data-act="edit" data-plan="${pl.id}">Change days and times</button><button type="button" class="linkbtn" data-act="withdraw" data-plan="${pl.id}">Withdraw this request</button></div>` : ''}
    </article>`;
  }

  // make-up slots are offered by the team (up to 5 per child per month); picking one books it
  function openSlots(pl) {
    // a time RAH already cancelled or declined is not offered again; the team can add a new time instead
    const taken = new Set((pl.sessions || []).filter(s => s.makeup).map(s => s.at));
    return (pl.mkSlots || []).filter(x => !taken.has(x.at) && new Date(x.at) - nowMs() > 12 * 3600e3).sort((a, b) => a.at.localeCompare(b.at));
  }
  function mkBox(pl, cr) {
    const sl = openSlots(pl);
    return `<div class="mk-box"><p><b>You can request ${cr.length} make-up class${cr.length > 1 ? 'es' : ''}.</b></p>
      ${sl.length ? `<form class="mk-form" data-plan="${pl.id}" data-for="${cr[0].id}"><fieldset class="slots"><legend>Choose a time ${pl.teacher ? esc(pl.teacher.split(' ')[0]) + ' has' : 'we have'} kept for you</legend>
        ${sl.map((x, i) => `<label class="slot"><input type="radio" name="slot" value="${esc(x.at)}"${i ? '' : ' checked'}><span>${esc(when(x.at))}</span></label>`).join('')}</fieldset>
        <button class="btn btn-sun" type="submit">Request this make-up class</button></form>
        <p class="small">Times are in your time zone (${esc(TZ)}). None of these work? <a href="${esc(P.wa)}" target="_blank" rel="noopener">Message us on WhatsApp</a>.</p>`
      : `<p>We are arranging make-up times with ${pl.teacher ? esc(pl.teacher.split(' ')[0]) : 'your teacher'}. They will appear here soon for you to pick from.</p><a class="btn btn-line" href="${esc(P.wa)}" target="_blank" rel="noopener">Message us on WhatsApp</a>`}
    </div>`;
  }
  function invBox(pl) {
    const inv = pl.invoice;
    return `<div class="inv-box"><div class="inv-head"><div><p class="small">Invoice ${esc(inv.no)}</p><p class="inv-amt">${inr(total(inv))}</p></div>${inv.paid ? '<span class="st st-ok">Paid, thank you</span>' : pl.payClaim ? '<span class="st st-wait">Payment being checked</span>' : '<span class="st st-wait">Due</span>'}</div>
      <div class="row"><button type="button" class="btn btn-line" data-act="inv" data-plan="${pl.id}">Download invoice</button>
      ${inv.paid ? '' : `<a class="btn btn-main pay-app" href="${esc(upiLink(inv))}">Pay ${inr(total(inv))} with UPI app</a><button type="button" class="btn btn-main pay-qr-btn" data-act="qr" data-plan="${pl.id}">Pay ${inr(total(inv))} by UPI QR</button>`}</div>
      <div class="inv-qr" hidden></div>
      ${inv.paid || pl.payClaim ? '' : `<form class="paid-form" data-plan="${pl.id}"><label>Paid already? UPI reference number <span class="opt">(optional)</span><input name="ref" inputmode="numeric" placeholder="12-digit UPI ref"></label><button class="btn btn-sun" type="submit">I have paid</button></form>`}
      ${pl.payClaim && !inv.paid ? `<p class="small">Thanks! We will confirm your payment soon. You can also <a href="${esc(P.waPay)}" target="_blank" rel="noopener">send the screenshot on WhatsApp</a>.</p>` : ''}
    </div>`;
  }
  function render() {
    const shown = plans.filter(p => p.status !== 'withdrawn').sort((a, b) => b.month.localeCompare(a.month));
    app.innerHTML = top() + `
    ${teacher ? `<section class="teacher-box"><span class="t-av" aria-hidden="true">${esc((teacher.name || '?').trim()[0])}</span><div><p class="small">${esc(profile.child)}'s teacher</p><h2 class="h3">${esc(teacher.name)}</h2>${teacher.about ? `<p>${esc(teacher.about)}</p>` : ''}<p class="small">Teaches ${esc(hoursText(teacher))}. Only times when ${esc(teacher.name.split(' ')[0])} is free are shown below, in your time zone.</p></div></section>` : `<p class="teacher-wait small">We will assign ${esc(profile.child)}'s teacher when we confirm your first request.</p>`}
    <section class="pl-box pl-plan" id="planner"></section>
    <section class="pl-mine"><h2 class="h3">Your classes</h2>${shown.length ? shown.map(planCard).join('') : '<p class="small">No classes planned yet. Pick your days above.</p>'}
    <div class="pl-rules"><h3 class="h3">How it works</h3><ul class="ticks">
      <li>Choose the days and times you want for the month and send your request. We confirm it, usually within a day.</li>
      <li>You can cancel up to ${RULES.cancels} classes a month, at least ${RULES.noticeHours / 24} days before the class.</li>
      <li>For each class you cancel, request a make-up class here from the times your teacher keeps free for you. We confirm it before it is booked.</li>
      <li>Need something else? <a href="${esc(P.wa)}" target="_blank" rel="noopener">Message us on WhatsApp</a>.</li></ul></div></section>`;
    if (!draft) newDraft(nextFreeMonth());
    drawPlanner();
  }
  function nextFreeMonth() {
    const d = new Date(); const taken = new Set(plans.filter(p => p.status !== 'withdrawn' && p.child === profile.child).map(p => p.month));
    for (let i = 0; i < 3; i++) { const m = ym(new Date(d.getFullYear(), d.getMonth() + i, 1)); if (!taken.has(m)) return m; }
    return ym(new Date(d.getFullYear(), d.getMonth() + 1, 1));
  }
  function newDraft(month) {
    const ex = plans.find(p => p.month === month && p.child === profile.child && ['requested', 'changes'].includes(p.status));
    if (ex) return loadDraft(ex);
    draft = { month, picked: {}, dur: 60, note: '', time: '17:00' };
  }
  function loadDraft(pl) {
    draft = { id: pl.id, month: pl.month, picked: Object.fromEntries(pl.sessions.map(s => [s.date, s.time])), dur: pl.dur, note: pl.note || '', time: pl.sessions[0]?.time || '17:00' };
  }

  function optsFor(date, sel) { return okTimes(teacher, date, draft ? draft.dur : 60).map(t => `<option value="${t}"${t === sel ? ' selected' : ''}>${timeLabel(t)}</option>`).join(''); }
  function timeFor(date) { const ok = okTimes(teacher, date, draft.dur); return ok.includes(draft.time) ? draft.time : ok[0]; }
  function drawPlanner() {
    const el = $('#planner', app); if (!el) return;
    const [y, m] = draft.month.split('-').map(Number);
    const first = new Date(y, m - 1, 1), days = new Date(y, m, 0).getDate(), lead = (first.getDay() + 6) % 7;
    const today = ymd(new Date());
    const locked = plans.find(p => p.month === draft.month && p.child === profile.child && ['confirmed'].includes(p.status));
    const months = [0, 1, 2].map(i => ym(new Date(new Date().getFullYear(), new Date().getMonth() + i, 1)));
    let cells = '<span class="cal-h">Mon</span><span class="cal-h">Tue</span><span class="cal-h">Wed</span><span class="cal-h">Thu</span><span class="cal-h">Fri</span><span class="cal-h">Sat</span><span class="cal-h">Sun</span>' + '<span></span>'.repeat(lead);
    for (let d = 1; d <= days; d++) {
      const k = `${draft.month}-${pad(d)}`, on = k in draft.picked, past = k <= today || !okTimes(teacher, k, draft.dur).length;
      cells += `<button type="button" class="cal-d${on ? ' on' : ''}" data-day="${k}" ${past ? 'disabled' : ''} aria-pressed="${on}"><b>${d}</b>${on ? `<small>${timeLabel(draft.picked[k])}</small>` : ''}</button>`;
    }
    const picked = Object.keys(draft.picked).sort();
    el.innerHTML = `<h2 class="h3">${draft.id ? 'Change your request' : 'Plan your classes for a month'}</h2>
    <p class="small">For ${esc(profile.child)} &middot; ${esc(profile.program)} &middot; ${esc(profile.mode)}. Times are in your time zone (${esc(TZ)}).</p>
    <div class="chips" role="group" aria-label="Month">${months.map(mo => `<button type="button" class="chip${mo === draft.month ? ' on' : ''}" data-month="${mo}">${esc(monthName(mo))}</button>`).join('')}</div>
    ${locked ? `<p class="pl-note">Your ${esc(monthName(draft.month))} classes are already confirmed. See them below, or pick another month.</p>` : `
    <div class="pl-grid"><div>
      <div class="two"><label>Usual time<select id="d-time">${timeOpts(draft.time)}</select></label>
      <label>Class length<select id="d-dur">${[30, 45, 60, 90].map(n => `<option value="${n}"${n === draft.dur ? ' selected' : ''}>${n} minutes</option>`).join('')}</select></label></div>
      <p class="small pick-lab">Quick pick: every</p><div class="chips">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((w, i) => `<button type="button" class="chip" data-wd="${(i + 1) % 7}">${w}</button>`).join('')}<button type="button" class="chip" data-clear="1">Clear</button></div>
      <div class="cal" role="group" aria-label="Days in ${esc(monthName(draft.month))}">${cells}</div>
    </div><div class="pl-side">
      <h3 class="h3">${picked.length} class${picked.length === 1 ? '' : 'es'} chosen</h3>
      ${picked.length ? `<ul class="picked">${picked.map(k => `<li><span>${new Date(k + 'T12:00').toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}</span><select data-t="${k}" aria-label="Time on ${k}">${optsFor(k, draft.picked[k])}</select><button type="button" class="x" data-rm="${k}" aria-label="Remove ${k}">&times;</button></li>`).join('')}</ul>` : '<p class="small">Tap days on the calendar, or use quick pick.</p>'}
      <label>Anything we should know? <span class="opt">(optional)</span><textarea id="d-note" rows="2">${esc(draft.note)}</textarea></label>
      <p class="err" id="d-err" hidden></p>
      <button type="button" class="btn btn-main" id="d-send"${picked.length ? '' : ' disabled'}>${draft.id ? 'Update my request' : 'Send my request'}</button>
    </div></div>`}`;
    const t = $('#d-time', el); if (t) t.onchange = () => { draft.time = t.value; };
    const du = $('#d-dur', el); if (du) du.onchange = () => {
      draft.dur = +du.value;
      for (const k of Object.keys(draft.picked)) { if (!fits(teacher, k, draft.picked[k], draft.dur)) { const nt = timeFor(k); nt ? draft.picked[k] = nt : delete draft.picked[k]; } }
      drawPlanner();
    };
    const no = $('#d-note', el); if (no) no.oninput = () => { draft.note = no.value; };
  }

  async function sendDraft() {
    const btn = $('#d-send', app), err = $('#d-err', app);
    const sessions = Object.entries(draft.picked).sort().map(([date, time]) => ({ id: sid(), date, time, at: new Date(`${date}T${time}:00`).toISOString(), state: 'booked', by: '', makeup: false }));
    const base = { child: profile.child, age: profile.age, program: profile.program, mode: profile.mode, parent: profile.name, phone: profile.phone, place: profile.place, email: user.email, month: draft.month, tz: TZ, dur: draft.dur, note: draft.note, sessions, status: 'requested', updated: new Date().toISOString() };
    btn.disabled = true;
    try {
      if (draft.id) await B.updatePlan(draft.id, base);
      else await B.addPlan({ ...base, uid: user.uid, adminNote: '', created: base.updated, teacherId: teacher ? teacher.id : '', teacher: teacher ? teacher.name : '' });
    } catch (x) { err.textContent = nice(x); err.hidden = false; btn.disabled = false; return; }
    notify(`${draft.id ? 'Updated' : 'New'} class plan: ${profile.child}, ${monthName(draft.month)}`, sessions.map(s => when(s.at) + ` (IST ${ist(s.at)})`).join('\n') + (draft.note ? '\nNote: ' + draft.note : ''));
    draft = null; await reload();
    flash('Thank you! We have your request and will confirm it soon.');
  }
  function notify(subject, detail) {
    if (window.rahSend) window.rahSend(subject, { 'Lead type': 'Class schedule', 'Name': profile.name, 'Phone': profile.phone, 'Email': user.email, 'Country and city': profile.place, "Child's age": profile.age, 'Interested in': profile.program, 'Mode of teaching': profile.mode, 'Message': detail });
  }
  function kind(li, t) {
    li.parentElement.querySelectorAll('.kind').forEach(x => x.remove());
    const d = document.createElement('div'); d.className = 'kind'; d.setAttribute('role', 'status');
    d.innerHTML = `<p>${esc(t)}</p><a class="btn btn-line" href="${esc(P.wa)}" target="_blank" rel="noopener">Message us on WhatsApp</a>`;
    li.after(d);
  }
  function flash(t) {
    const p = document.createElement('p'); p.className = 'flash'; p.setAttribute('role', 'status'); p.textContent = t;
    app.prepend(p); p.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(() => p.remove(), 7000);
  }

  app.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    const a = b.dataset.act;
    if (a === 'logout') { draft = null; return B.logout(); }
    if (a === 'profile') return editProfile();
    if (a === 'home') return render();
    if (b.dataset.month) { newDraft(b.dataset.month); return drawPlanner(); }
    if (b.dataset.day) { const k = b.dataset.day; k in draft.picked ? delete draft.picked[k] : draft.picked[k] = timeFor(k); return drawPlanner(); }
    if (b.dataset.wd) {
      const [y, m] = draft.month.split('-').map(Number), today = ymd(new Date());
      for (let d = 1; d <= new Date(y, m, 0).getDate(); d++) { const dt = new Date(y, m - 1, d); if (dt.getDay() === +b.dataset.wd && ymd(dt) > today && timeFor(ymd(dt))) draft.picked[ymd(dt)] = timeFor(ymd(dt)); }
      return drawPlanner();
    }
    if (b.dataset.clear) { draft.picked = {}; return drawPlanner(); }
    if (b.dataset.rm) { delete draft.picked[b.dataset.rm]; return drawPlanner(); }
    if (b.id === 'd-send') return sendDraft();
    const pl = plans.find(p => p.id === b.dataset.plan);
    if (a === 'inv' && pl) return openInvoice(pl);
    if (a === 'qr' && pl) {
      const box = b.closest('.inv-box').querySelector('.inv-qr');
      if (box.hidden) { box.innerHTML = `<div class="qr">${await qrSvg(upiLink(pl.invoice))}</div><p class="small">Scan with GPay, PhonePe, Paytm or any UPI app. Paying to ${esc(PAY.payee)} (${esc(PAY.vpa)}).</p>`; }
      box.hidden = !box.hidden; return;
    }
    if (a === 'edit' && pl) { loadDraft(pl); drawPlanner(); return $('#planner', app).scrollIntoView({ behavior: 'smooth' }); }
    if (a === 'withdraw' && pl) {
      if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Tap again to withdraw'; return; }
      await B.updatePlan(pl.id, { status: 'withdrawn', updated: new Date().toISOString() }); draft = null; return reload();
    }
    if (a === 'cancel' && pl) {
      const s = pl.sessions.find(x => x.id === b.dataset.s);
      const [ok, why] = canCancel(pl, s); if (!ok) return kind(b.closest('li'), why);
      if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Tap again to confirm cancelling'; b.classList.add('warn'); return; }
      const sessions = pl.sessions.map(x => x.id === s.id ? { ...x, state: 'cancelled', by: 'parent', cancelledAt: new Date().toISOString() } : x);
      try { await B.updatePlan(pl.id, { sessions, updated: new Date().toISOString() }); } catch (x) { return flash(nice(x)); }
      notify(`Class cancelled by parent: ${pl.child}`, `${when(s.at)} (IST ${ist(s.at)}) cancelled. Cancellations this month: ${parentCancels({ sessions })} of ${RULES.cancels}.`);
      await reload(); flash('Class cancelled. You can request a make-up class below.');
    }
  });
  app.addEventListener('change', e => {
    const dIn = e.target.closest('.mk-form [name=date]');
    if (dIn) {
      const sel = dIn.form.elements.time, ok = okTimes(teacher, dIn.value, +sel.dataset.dur);
      sel.innerHTML = ok.length ? ok.map(t => `<option value="${t}">${timeLabel(t)}</option>`).join('') : `<option value="">${teacher ? esc(teacher.name.split(' ')[0]) + ' does not teach on this day' : 'No times'}</option>`;
      return;
    }
    const s = e.target.closest('select[data-t]'); if (s) { draft.picked[s.dataset.t] = s.value; drawPlanner(); }
  });
  app.addEventListener('submit', async e => {
    const pf = e.target.closest('.paid-form');
    if (pf) {
      e.preventDefault();
      const pl = plans.find(p => p.id === pf.dataset.plan), ref = pf.elements.ref.value.replace(/[^\w]/g, '').slice(0, 30);
      try { await B.updatePlan(pl.id, { payClaim: { ref, at: new Date().toISOString() }, updated: new Date().toISOString() }); } catch (x) { return flash(nice(x)); }
      notify(`Payment made: ${pl.invoice.no} ${inr(total(pl.invoice))}`, `${pl.child}, ${monthName(pl.month)}. UPI reference: ${ref || 'not given'}`);
      await reload(); return flash('Thank you! We will check and confirm your payment.');
    }
    const f = e.target.closest('.mk-form'); if (!f) return;
    e.preventDefault();
    const pl = plans.find(p => p.id === f.dataset.plan), at = (f.querySelector('[name=slot]:checked') || {}).value;
    if (!at || !openSlots(pl).some(x => x.at === at)) return flash('Please choose one of the times shown.');
    const d = new Date(at), s = { id: sid(), date: ymd(d), time: `${pad(d.getHours())}:${pad(d.getMinutes())}`, at, state: 'pending', by: 'parent', makeup: true, makeupFor: f.dataset.for, bookedAt: new Date().toISOString() };
    try { await B.updatePlan(pl.id, { sessions: [...pl.sessions, s], updated: s.bookedAt }); } catch (x) { return flash(nice(x)); }
    notify(`Make-up class to confirm: ${pl.child}`, `${when(at)} (IST ${ist(at)}), picked from the offered make-up times. Please confirm or decline it on the team page.`);
    await reload(); flash('Make-up class requested. We will confirm it with the teacher soon.');
  });
}

// ---------- team page ----------
async function adminPage(root) {
  const B = await backend().catch(() => null);
  if (!B) { root.innerHTML = '<p>The parent login is not switched on yet. Add the Firebase settings in src/build.py (see firebase/SETUP.md).</p>'; return; }
  let month = ym(new Date()), plans = [], teachers = [], parents = [], view = 'plans', who = null, imp = null, knownT = [], findT = () => null;
  B.onUser(u => {
    who = u;
    if (!u) return authCard(root, B, 'For the Raise at Home team only.');
    load();
  });
  async function load() {
    root.innerHTML = '<p class="small">Loading...</p>';
    try { [plans, teachers, parents] = await Promise.all([B.monthPlans(month), B.teachers(), B.allParents()]); }
    catch (e) {
      const denied = e && e.code === 'permission-denied';
      root.innerHTML = `<p${denied ? '' : ' class="err"'}>${denied ? `${esc(who.email)} is not on the team list${who.verified ? '' : ', or this email is not verified yet (check your inbox for the Firebase email)'}.` : esc(nice(e))} <button type="button" class="linkbtn" id="ad-out">Log out</button></p>`;
      $('#ad-out', root).onclick = () => B.logout(); return;
    }
    teachers.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    // imported families with no login yet: link automatically when exactly one parent account has the same phone
    const pk = v => String(v || '').replace(/\D/g, '').slice(-10);
    for (const p of plans.filter(p => !p.uid && pk(p.phone).length === 10)) {
      const hits = parents.filter(x => pk(x.phone) === pk(p.phone));
      if (hits.length !== 1) continue;
      try {
        await B.updatePlan(p.id, { uid: hits[0].id, email: hits[0].email || '', updated: new Date().toISOString() });
        if (p.teacherId) await B.setParentTeacher(hits[0].id, p.teacherId);
        Object.assign(p, { uid: hits[0].id, email: hits[0].email || '' });
      } catch (x) { /* leave it for manual linking */ }
    }
    draw();
  }
  const waLink = (p, text) => 'https://wa.me/' + String(p.phone || '').replace(/\D/g, '') + '?text=' + encodeURIComponent(text);
  // founder's desk numbering: INVRAH + MM + YYYY + running number, e.g. INVRAH12202603
  const nextNo = m => { const used = plans.map(p => p.invoice?.no || '').filter(n => n.startsWith(`INVRAH${m.slice(5)}${m.slice(0, 4)}`)).map(n => +n.slice(12) || 0); return `INVRAH${m.slice(5)}${m.slice(0, 4)}${pad(Math.max(0, ...used) + 1)}`; };
  const tName = id => (teachers.find(t => t.id === id) || {}).name || '';
  function flags(p) {
    const f = [];
    const pc = (p.sessions || []).filter(s => s.state === 'cancelled' && s.by === 'parent');
    if (pc.length > RULES.cancels) f.push(`${pc.length} cancellations (limit ${RULES.cancels})`);
    for (const s of pc) if (new Date(s.at) - new Date(s.cancelledAt) < RULES.noticeHours * 3600e3) f.push(`Late cancel: ${ist(s.at)}`);
    return f;
  }
  function clashes(all) {
    const out = new Set(), live = all.filter(x => x.s.state === 'booked' && x.p.teacherId);
    for (let a = 0; a < live.length; a++) for (let b = a + 1; b < live.length; b++) {
      const A = live[a], Bx = live[b];
      if (A.p.teacherId !== Bx.p.teacherId) continue;
      const a0 = +new Date(A.s.at), b0 = +new Date(Bx.s.at);
      if (a0 < b0 + Bx.p.dur * 6e4 && b0 < a0 + A.p.dur * 6e4) { out.add(A.s.id); out.add(Bx.s.id); }
    }
    return out;
  }
  function card(p, clash) {
    const ss = sortS(p.sessions || []), fl = flags(p), inv = p.invoice, held = ss.filter(s => s.state === 'booked').length;
    return `<article class="pl-card" data-id="${p.id}"><header><div><h3>${esc(p.child)} <small>(age ${esc(p.age)})</small></h3>
      <p class="small">${esc(p.program)} &middot; ${esc(p.mode)} &middot; ${p.dur} min &middot; ${held} classes booked</p>
      <p class="small">${esc(p.parent)} &middot; <a href="${esc(waLink(p, `Hi ${p.parent}, this is Raise at Home about ${p.child}'s classes in ${monthName(p.month)}.`))}" target="_blank" rel="noopener">WhatsApp ${esc(p.phone)}</a> &middot; ${esc(p.email)} &middot; ${esc(p.place)} &middot; parent's time zone ${esc(p.tz)}</p></div>${badge(p.status)}</header>
      ${p.uid ? '' : linkBox(p)}
      ${p.sessionsPaid && !(p.sessions || []).length ? `<p class="pl-note">Imported from Founder's Desk: ${p.sessionsPaid} sessions paid. No class days found: add this child to the teacher's Alloted slots, for example "Mon/Wed 16:15-17:15 (${esc(p.child)})", and import again.</p>` : ''}
      <div class="row"><label class="inline">Teacher <select data-teacher>${['<option value="">Not assigned yet</option>'].concat(teachers.map(t => `<option value="${t.id}"${t.id === p.teacherId ? ' selected' : ''}>${esc(t.name)}</option>`)).join('')}</select></label><button type="button" class="linkbtn" data-v="teachers">${teachers.length ? 'Manage teachers' : '+ Add a teacher first'}</button></div>
      ${fl.length ? `<p class="pl-flag">${fl.map(esc).join('<br>')}</p>` : ''}
      ${p.note ? `<p class="pl-note"><b>Parent's note:</b> ${esc(p.note)}</p>` : ''}
      <table class="ad-t"><thead><tr><th>India time (IST)</th><th>Parent's time</th><th>Status</th><th></th></tr></thead><tbody>
      ${ss.map(s => `<tr class="${['cancelled', 'declined'].includes(s.state) ? 'gone' : ''}${s.state === 'pending' ? ' pend' : ''}"><td>${esc(ist(s.at))}${clash.has(s.id) ? ' <b class="clash">Teacher clash</b>' : ''}</td><td>${esc(when(s.at, p.tz))}</td><td>${sLabel(s)}</td>
        <td>${s.state === 'pending' ? `<button type="button" class="btn btn-main btn-s" data-mk="ok" data-sid="${s.id}">Confirm make-up</button> <button type="button" class="linkbtn" data-mk="no" data-sid="${s.id}">Decline</button>` : s.state === 'booked' ? `<button type="button" class="linkbtn" data-rc="${s.id}">Cancel (by RAH)</button>` : ''}</td></tr>`).join('')}</tbody></table>
      <div class="cl-adm"><label>Class link <span class="opt">(optional, e.g. Microsoft Teams meeting; parents see a "Join class" button)</span><input data-clink type="url" placeholder="https://teams.microsoft.com/..." value="${esc(p.classLink || '')}"></label><button type="button" class="btn btn-line btn-s" data-clsave="1">Save link</button></div>
      <label>Note to parent <span class="opt">(shown on their page)</span><input data-note value="${esc(p.adminNote)}"></label>
      <div class="row">${p.status !== 'confirmed' ? '<button type="button" class="btn btn-main" data-st="confirmed">Confirm</button>' : ''}<button type="button" class="btn btn-line" data-st="changes">Ask for changes</button><button type="button" class="btn btn-line" data-st="save">Save note</button>
      <a class="btn btn-line" target="_blank" rel="noopener" href="${esc(waLink(p, `Hi ${p.parent}, ${p.child}'s classes for ${monthName(p.month)} are confirmed. You can see them, cancel (up to ${RULES.cancels} a month, ${RULES.noticeHours / 24} days ahead), book make-up classes and pay at ${location.origin + location.pathname.replace(/admin\.html$/, 'my-classes.html')}`))}">Send confirmation on WhatsApp</a></div>
      <div class="mk-adm"><h4>Make-up times for ${esc(p.child)} <span class="opt">(up to ${MAXSLOTS}, India time; the parent picks one after cancelling, then you confirm it above)</span></h4>
        <div class="slot-rows">${Array.from({ length: MAXSLOTS }, (_, i) => { const x = (p.mkSlots || [])[i], dt = x ? istParts(x.at) : null; const use = x && (p.sessions || []).find(s => s.makeup && s.at === x.at), taken = use && LIVE(use);
          return `<div class="slot-row"><input type="date" data-sd="${i}" value="${dt ? dt.date : ''}" aria-label="Make-up day ${i + 1}"><select data-st2="${i}" aria-label="Make-up time ${i + 1}">${istOpts(dt ? dt.time : '17:00')}</select>${taken ? (use.state === 'pending' ? '<span class="st st-wait">Picked, waiting for your OK</span>' : '<span class="st st-ok">Booked</span>') : use ? '<span class="st st-off">Cancelled, replace with a new time</span>' : ''}</div>`; }).join('')}</div>
        <div class="row"><button type="button" class="btn btn-line" data-slots="save">Save make-up times</button>${p.teacherId && (teachers.find(t => t.id === p.teacherId)?.slots || []).some(s => !s.booked) ? `<button type="button" class="linkbtn" data-fill="1">Fill from ${esc(tName(p.teacherId))}'s free times</button>` : ''}</div></div>
      <div class="mat-adm"><h4>Class work notes and homework for ${esc(p.child)} <span class="opt">(shown in the parent app; paste a link, e.g. a Google Drive file shared as "Anyone with the link")</span></h4>
        ${(p.material || []).length ? `<ul class="mat-list">${sortM(p.material).map(m => `<li><span class="st ${m.kind === 'homework' ? 'st-wait' : 'st-ok'}">${m.kind === 'homework' ? 'Homework' : 'Notes'}</span> <a href="${esc(safeUrl(m.url))}" target="_blank" rel="noopener">${esc(m.title)}</a> <span class="small">${esc(m.date)}${m.due ? ` &middot; due ${esc(m.due)}` : ''}</span> <button type="button" class="linkbtn" data-matdel="${esc(m.id)}">Remove</button></li>`).join('')}</ul>` : ''}
        <div class="mat-f"><label>Type<select data-mk2><option value="notes">Class work notes</option><option value="homework">Homework</option></select></label><label>Title<input data-mt placeholder="e.g. Story map from 12 Dec"></label><label>Link<input data-mu type="url" placeholder="https://"></label><label>Date<input data-md type="date" value="${new Date().toISOString().slice(0, 10)}"></label><label>Due <span class="opt">(homework)</span><input data-mdue type="date"></label></div>
        <div class="row"><button type="button" class="btn btn-line" data-mat="add">Add</button></div></div>
      <div class="inv-adm"><h4>Invoice for ${esc(monthName(p.month))}${inv ? ` &middot; ${esc(inv.no)} &middot; ${inv.paid ? '<span class="st st-ok">Paid</span>' : '<span class="st st-wait">Due</span>'}` : ''}</h4>
        <div class="inv-f"><label>Invoice no.<input data-no value="${esc(inv?.no ?? nextNo(p.month))}"></label><label>Rate per class (&#8377;)<input data-rate inputmode="decimal" value="${esc(inv?.rate ?? '')}"></label><label>Qty (classes)<input data-cls inputmode="numeric" value="${esc(inv?.classes ?? held)}"></label><label>GST %<input data-gst inputmode="decimal" value="${esc(inv?.gstRate ?? CFG.gst ?? 18)}"></label></div>
        <label>Line under the subject <span class="opt">(optional)</span><input data-invnote value="${esc(inv?.note ?? '')}" placeholder="${esc(`${p.mode} classes for ${new Date(p.month + '-01T12:00').toLocaleDateString('en-US', { month: 'short' })} (Beginner)`)}"></label>
        ${inv ? `<p class="small">Subtotal ${inr(inv.amount)} + GST ${inr(total(inv) - inv.amount)} = <b>${inr(total(inv))}</b></p>` : ''}
        ${p.payClaim ? `<p class="pl-note">Parent says paid on ${esc(ist(p.payClaim.at))}${p.payClaim.ref ? `, UPI reference ${esc(p.payClaim.ref)}` : ''}. Check the bank, then mark it paid.</p>` : ''}
        <div class="row"><button type="button" class="btn btn-line" data-inv="save">${inv ? 'Update invoice' : 'Create invoice'}</button>${inv ? `<button type="button" class="btn ${inv.paid ? 'btn-line' : 'btn-main'}" data-inv="${inv.paid ? 'unpaid' : 'paid'}">${inv.paid ? 'Mark as not paid' : 'Mark as paid'}</button><button type="button" class="linkbtn" data-inv="view">View invoice</button>` : ''}</div></div>
    </article>`;
  }
  function linkBox(p) {
    const k = String(p.phone || '').replace(/\D/g, '').slice(-10);
    const opts = parents.map(x => ({ x, hit: k && String(x.phone || '').replace(/\D/g, '').slice(-10) === k })).sort((a, b) => b.hit - a.hit || (a.x.name || '').localeCompare(b.x.name || ''));
    return `<div class="pl-flag link-box"><b>Not linked to a parent login yet.</b> When this parent signs up on the website, pick their account here so they can see this month and invoice.
      <div class="row"><select data-link><option value="">Choose a parent account</option>${opts.map(({ x, hit }) => `<option value="${x.id}">${hit ? 'Phone matches: ' : ''}${esc(x.name || '?')} (${esc(x.phone || '')}, ${esc(x.email || '')})</option>`).join('')}</select><button type="button" class="btn btn-main btn-s" data-linkbtn="1">Link</button></div></div>`;
  }
  async function runImport(box, data) {
    const { planId, findT, tKey } = await import('./importer.js');
    const log = [], now = new Date().toISOString();
    const known = teachers.map(t => ({ id: t.id, name: t.name, about: t.about }));
    for (const t of data.teachers) {
      const ex = known.find(k => tKey(k.name) === tKey(t.name));
      // weekly slots become the teacher's hours; children's names are left out because parents can read the teacher record
      let hrs = t.slots.length ? { days: [...new Set(t.slots.flatMap(s => s.days))].sort(), start: t.slots.map(s => s.start).sort()[0], end: t.slots.map(s => s.end).sort().pop(), slots: t.slots.map(s => ({ days: s.days, dates: s.dates, start: s.start, end: s.end, booked: !!s.who })) } : null;
      if (t.slots.length || t.off.length) Object.assign(hrs || (hrs = {}), { off: t.off });
      const d = ex ? { ...(ex.about ? {} : { about: t.about }), ...(hrs || {}) } : { name: t.name, about: t.about, days: [1, 2, 3, 4, 5, 6], start: '09:00', end: '20:00', ...(hrs || {}) };
      const id = await B.saveTeacher(ex ? ex.id : null, d);
      if (!ex) known.push({ id, name: t.name });
      log.push(`${ex ? 'Updated' : 'Added'} teacher ${t.name}${t.slots.length ? `, ${t.slots.length} slots` : ''}${t.off.length ? `, ${t.off.length} days off` : ''}`);
    }
    // a teacher named only in a family row (not on the Teachers tab) is added too
    for (const f of data.families.filter(f => !f.problem && f.teacher)) {
      if (findT(known, f.teacher)) continue;
      const id = await B.saveTeacher(null, { name: f.teacher, about: '', days: [1, 2, 3, 4, 5, 6], start: '09:00', end: '20:00' });
      known.push({ id, name: f.teacher });
      log.push(`Added teacher ${f.teacher} (named on a family row)`);
    }
    const byMonth = {};
    for (const f of data.families.filter(f => !f.problem)) {
      byMonth[f.month] = byMonth[f.month] || await B.monthPlans(f.month);
      const mp = byMonth[f.month], id = planId(f), ex = mp.find(x => x.id === id);
      const t = f.teacher ? findT(known, f.teacher) : null;
      const acct = parents.find(x => f.phoneKey && String(x.phone || '').replace(/\D/g, '').slice(-10) === f.phoneKey);
      const used = mp.map(x => x.invoice?.no || '').filter(n => n.startsWith(`INVRAH${f.month.slice(5)}${f.month.slice(0, 4)}`)).map(n => +n.slice(12) || 0);
      const no = ex?.invoice?.no || `INVRAH${f.month.slice(5)}${f.month.slice(0, 4)}${pad(Math.max(0, ...used) + 1)}`;
      const d = {
        parent: f.parent, phone: f.phone, phoneKey: f.phoneKey, child: f.child, age: ex?.age || '', program: f.program, mode: f.mode, place: f.place,
        month: f.month, tz: ex?.tz || 'Asia/Kolkata', dur: f.dur || ex?.dur || 60, note: f.note, sessionsPaid: f.sessionsPaid, imported: true,
        sessions: keepS(ex, f), status: 'confirmed', teacherId: t ? t.id : (ex?.teacherId || ''), teacher: t ? t.name : (ex?.teacher || ''),
        invoice: { no, issued: f.paidOn || now, rate: f.rate, classes: f.classes, gstRate: f.gstRate, amount: f.amount, total: f.total, paid: true, paidOn: f.paidOn || now, note: '' },
        updated: now
      };
      if (!ex) Object.assign(d, { uid: acct ? acct.id : '', email: acct ? acct.email || '' : '', adminNote: '', created: now });
      await B.setPlan(id, d);
      if (!ex) mp.push({ id, ...d });
      const owner = ex?.uid || (acct ? acct.id : '');
      if (owner && d.teacherId) await B.setParentTeacher(owner, d.teacherId);
      const nb = d.sessions.filter(x => x.state === 'booked').length;
      log.push(`${ex ? 'Updated' : 'Added'} ${f.child} (${f.parent}), ${monthName(f.month)}, ${inr(f.total)} paid${d.teacher ? `, teacher ${d.teacher}` : ', no teacher yet'}, ${nb ? `${nb} classes booked` : 'no class days'}${ex && d.sessions === ex.sessions && nb ? ' (kept, the parent already changed them)' : ''}${!ex && acct ? ', linked to their login' : ''}`);
    }
    box.innerHTML = `<p class="flash">Import finished.</p><ul class="ticks">${log.map(l => `<li>${esc(l)}</li>`).join('')}</ul>`;
  }
  const MONS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dLabel = ds => (ds || []).map(d => d.mm ? `${d.dd} ${MONS[d.mm - 1]}` : `${d.dd}`).join(', ');
  const slotLabel = s => `${(s.dates || []).length ? dLabel(s.dates) : s.days.map(d => WD[d]).join('/')} ${clock(s.start)}-${clock(s.end)}`;
  // re-import replaces the class list only while nobody has cancelled or added a make-up
  function keepS(ex, f) {
    const old = ex?.sessions || [];
    const touched = old.some(x => x.state !== 'booked' || x.makeup);
    if (touched || !f.slots.length) return old;
    return f.slots.map(x => ({ id: sid(), date: x.date, time: x.time, at: x.at, state: 'booked', by: '', makeup: false }));
  }
  function sLabel(s) {
    if (s.state === 'cancelled') return `Cancelled by ${s.by === 'rah' ? 'RAH' : 'parent'}${s.cancelledAt ? ' on ' + esc(ist(s.cancelledAt)) : ''}`;
    if (s.state === 'pending') return '<b class="clash">Make-up to confirm</b>';
    if (s.state === 'declined') return 'Make-up declined';
    return s.makeup ? 'Make-up' : 'Booked';
  }
  function istOpts(sel) {
    let o = '';
    for (let m = 6 * 60; m <= 23 * 60; m += 30) { const v = `${pad(Math.floor(m / 60))}:${pad(m % 60)}`; o += `<option value="${v}"${v === sel ? ' selected' : ''}>${clock(v)}</option>`; }
    if (sel && !o.includes(`value="${sel}"`)) o += `<option value="${sel}" selected>${clock(sel)}</option>`;
    return o;
  }
  const istParts = iso => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(iso)).map(x => [x.type, x.value])); return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` }; };
  function teacherForm(t) {
    t = t || { days: [1, 2, 3, 4, 5, 6], start: '09:00', end: '20:00' };
    return `<form class="pl-card t-form" data-tid="${t.id || ''}"><div class="two"><label>Name<input name="name" required value="${esc(t.name)}"></label><label>Short intro for parents <span class="opt">(optional)</span><input name="about" value="${esc(t.about)}" placeholder="e.g. 8 years teaching phonics and storytelling"></label></div>
      ${(t.slots || []).length ? `<p class="small">Slots from the sheet (India time): ${t.slots.map(s => `${esc(slotLabel(s))} ${s.booked ? 'booked' : '<b>free</b>'}`).join(' &middot; ')}${(t.off || []).length ? ` &middot; Off: ${esc(dLabel(t.off))}` : ''}</p>` : ''}
      <fieldset class="days"><legend>Teaches on (India time)</legend>${[1, 2, 3, 4, 5, 6, 0].map(d => `<label><input type="checkbox" name="d" value="${d}"${(t.days || []).includes(d) ? ' checked' : ''}> ${WD[d]}</label>`).join('')}</fieldset>
      <div class="two"><label>From (India time)<select name="start">${istOpts(t.start)}</select></label><label>Until (India time)<select name="end">${istOpts(t.end)}</select></label></div>
      <div class="row"><button class="btn btn-main" type="submit">${t.id ? 'Save' : 'Add teacher'}</button></div></form>`;
  }
  function draw() {
    const live = plans.filter(p => p.status !== 'withdrawn').sort((a, b) => (a.status === 'requested' ? 0 : 1) - (b.status === 'requested' ? 0 : 1) || a.child.localeCompare(b.child));
    const months = [-1, 0, 1, 2].map(i => ym(new Date(new Date().getFullYear(), new Date().getMonth() + i, 1)));
    const all = live.flatMap(p => (p.sessions || []).map(s => ({ p, s }))).sort((a, b) => a.s.at.localeCompare(b.s.at));
    const clash = clashes(all);
    let body;
    if (view === 'teachers') body = `<h2 class="h3">Teachers</h2><p class="small">Each parent sees only their own child's teacher, and can only pick times inside that teacher's hours. Teacher names are never listed publicly.</p>${teachers.map(teacherForm).join('')}<h3 class="h3">Add a teacher</h3>${teacherForm(null)}`;
    else if (view === 'import') body = `<h2 class="h3">Import from Founder's Desk sheet</h2>
      <p class="small">Download your Google Sheet as <b>.xlsx</b> (File &gt; Download &gt; Microsoft Excel) or a tab as <b>.csv</b>, then choose it here. It reads a <b>Teachers</b> tab and <b>Paid customers &lt;Month Year&gt;</b> tabs. Nothing is saved until you press Import. Importing the same file again updates the same families instead of adding duplicates.</p>
      <label class="btn btn-line file-btn">Choose file<input type="file" id="imp-file" accept=".xlsx,.csv" hidden></label>
      <div id="imp-out"></div>`;
    else if (view === 'day') body = `<table class="ad-t"><thead><tr><th>India time (IST)</th><th>Child</th><th>Teacher</th><th>Program</th><th>Mode</th><th>Status</th></tr></thead><tbody>${all.map(({ p, s }) => `<tr class="${s.state === 'cancelled' ? 'gone' : ''}"><td>${esc(ist(s.at))}${clash.has(s.id) ? ' <b class="clash">Clash</b>' : ''}</td><td>${esc(p.child)}</td><td>${esc(tName(p.teacherId) || '-')}</td><td>${esc(p.program)}</td><td>${esc(p.mode)}</td><td>${s.state === 'booked' && !s.makeup ? STATUS[p.status]?.[0] : sLabel(s)}</td></tr>`).join('')}</tbody></table>`;
    else body = live.length ? live.map(p => card(p, clash)).join('') : '<p class="small">No requests for this month yet.</p>';
    root.innerHTML = `<div class="pl-top"><p>Team view &middot; ${esc(who.email)}${B.preview ? ' (preview data)' : ''}</p><button type="button" class="linkbtn" id="ad-out">Log out</button></div>
    <div class="chips">${months.map(m => `<button type="button" class="chip${m === month ? ' on' : ''}" data-m="${m}">${esc(monthName(m))}</button>`).join('')}</div>
    <div class="chips"><button type="button" class="chip${view === 'plans' ? ' on' : ''}" data-v="plans">By child (${live.length})${all.some(x => x.s.state === 'pending') ? ` &middot; ${all.filter(x => x.s.state === 'pending').length} make-up to confirm` : ''}</button><button type="button" class="chip${view === 'day' ? ' on' : ''}" data-v="day">Day by day (${all.filter(x => x.s.state === 'booked').length} classes)</button><button type="button" class="chip${view === 'teachers' ? ' on' : ''}" data-v="teachers">${teachers.length ? `Teachers (${teachers.length})` : '+ Add a teacher'}</button><button type="button" class="chip" data-csv="1">Download CSV</button><button type="button" class="chip${view === 'import' ? ' on' : ''}" data-v="import">Import from sheet</button></div>
    ${body}`;
    $('#ad-out', root).onclick = () => B.logout();
    root.onsubmit = async e => {
      const f = e.target.closest('.t-form'); if (!f) return; e.preventDefault();
      const d = { name: f.elements.name.value.trim(), about: f.elements.about.value.trim(), days: [...f.querySelectorAll('[name=d]:checked')].map(x => +x.value), start: f.elements.start.value || '09:00', end: f.elements.end.value || '20:00' };
      if (!d.name) return f.elements.name.classList.add('bad');
      if (toMin(d.end) <= toMin(d.start)) return alertIn(f, '"Until" must be later than "From".');
      if (!d.days.length) return alertIn(f, 'Tick at least one teaching day.');
      try { await B.saveTeacher(f.dataset.tid || null, d); } catch (x) { return alertIn(f, nice(x)); }
      load();
    };
    root.onchange = async e => {
      if (e.target.id === 'imp-file' && e.target.files[0]) {
        const out = $('#imp-out', root); out.innerHTML = '<p class="small">Reading the file...</p>';
        try {
          const I = await import('./importer.js');
          imp = I.parse(await I.readFile(e.target.files[0]));
          knownT = [...teachers, ...imp.teachers]; findT = I.findT;
        } catch (x) { out.innerHTML = `<p class="err">Could not read this file: ${esc(x.message || x)}</p>`; return; }
        const ok = imp.families.filter(f => !f.problem);
        out.innerHTML = `<h3 class="h3">Preview</h3>
          <p><b>${imp.teachers.length}</b> teachers and <b>${ok.length}</b> paid family months found${imp.skipped.length ? `. Skipped tabs (no Parent and Child columns, no Teacher or Name column with slots): ${esc(imp.skipped.join(', '))}` : ''}.</p>
          ${imp.teachers.length ? `<table class="ad-t"><thead><tr><th>Teacher</th><th>Shown to their families</th><th>Alloted slots (IST)</th></tr></thead><tbody>${imp.teachers.map(t => `<tr><td>${esc(t.name)}</td><td>${esc(t.about)}</td><td>${t.slots.map(s => `${esc(slotLabel(s))}${s.who ? ` (${esc(s.who)})` : ' <span class="opt">free</span>'}`).join('<br>') || '<span class="opt">-</span>'}${t.off.length ? `<br>Off: ${esc(dLabel(t.off))}` : ''}${t.bad.length ? `<br><b class="clash">Could not read: ${esc(t.bad.join('; '))}</b>` : ''}${t.unused.length ? `<br><b class="clash">No paid family found for: ${esc(t.unused.join(', '))}</b>` : ''}</td></tr>`).join('')}</tbody></table>` : ''}
          ${imp.families.length ? `<table class="ad-t"><thead><tr><th>Month</th><th>Parent</th><th>Child</th><th>Phone</th><th>Subject</th><th>Teacher</th><th>Sessions</th><th>Classes booked (IST)</th><th>Paid</th><th></th></tr></thead><tbody>${imp.families.map(f => { const tk = f.teacher && (findT(knownT, f.teacher) ? '' : ' <span class="opt">(new, will be added)</span>');
            return `<tr${f.problem ? ' class="gone"' : ''}><td>${esc(f.month ? monthName(f.month) : '-')}</td><td>${esc(f.parent)}</td><td>${esc(f.child)}</td><td>${esc(f.phone)}</td><td>${esc(f.program)}</td><td>${f.teacher ? esc(f.teacher) + tk : '-'}</td><td>${f.sessionsPaid}</td><td>${f.slots.length ? `${f.slots.length}: ${esc(f.slots.map(x => `${+x.date.slice(8)} ${clock(x.time)}`).join(', '))}` : f.when ? '' : '<span class="opt">No class days</span>'}${f.from === 'teacher' ? ' <span class="opt">(from the teacher\'s slots)</span>' : ''}${f.warn ? ` <b class="clash">${esc(f.warn)}</b>` : ''}</td><td>${inr(f.total)}${f.gstRate ? ' incl. GST' : ''}</td><td>${f.problem ? `<b class="clash">${esc(f.problem)}, skipped</b>` : ''}</td></tr>`; }).join('')}</tbody></table>` : ''}
          <p class="small">Each family month is saved as confirmed with an invoice marked Paid. The teacher is matched by name (new names are added as teachers) and becomes the only teacher that family sees. Classes are booked from the child's slot in the teacher's Alloted slots (India time), up to the number of sessions paid; slots without a name count as the teacher's free time. A Class days column on the family row, if you add one, wins over the teacher's slots. On a re-import, classes are replaced only if the parent has not cancelled or booked a make-up. Tutor and RAH shares are not imported, because parents can see their own records. Families are linked to a parent login automatically when the phone number matches; otherwise you link them on the family card later.</p>
          <div class="row"><button type="button" class="btn btn-main" data-imp="go"${ok.length || imp.teachers.length ? '' : ' disabled'}>Import ${imp.teachers.length} teachers and ${ok.length} family months</button></div>`;
        return;
      }
      const sel = e.target.closest('[data-teacher]'); if (!sel) return;
      const c = sel.closest('.pl-card'), p = plans.find(x => x.id === c.dataset.id), id = sel.value;
      try {
        await B.setParentTeacher(p.uid, id);
        for (const q of plans.filter(x => x.uid === p.uid && x.child === p.child)) await B.updatePlan(q.id, { teacherId: id, teacher: tName(id) });
      } catch (x) { return alertIn(c, nice(x)); }
      load();
    };
    root.onclick = async e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.m) { month = b.dataset.m; return load(); }
      if (b.dataset.v) { view = b.dataset.v; return draw(); }
      if (b.dataset.imp && imp) {
        b.disabled = true; b.textContent = 'Importing...';
        try { await runImport($('#imp-out', root), imp); } catch (x) { return alertIn($('#imp-out', root), nice(x)); }
        imp = null; [plans, teachers] = await Promise.all([B.monthPlans(month), B.teachers()]); return;
      }
      if (b.dataset.linkbtn) {
        const c = b.closest('.pl-card'), p = plans.find(x => x.id === c.dataset.id), uid = $('[data-link]', c).value;
        if (!uid) return alertIn(c, 'Choose a parent account first.');
        const acct = parents.find(x => x.id === uid);
        try { await B.updatePlan(p.id, { uid, email: acct.email || '', updated: new Date().toISOString() }); if (p.teacherId) await B.setParentTeacher(uid, p.teacherId); } catch (x) { return alertIn(c, nice(x)); }
        return load();
      }
      if (b.dataset.csv) {
        const rows = [['IST', 'Parent time', 'Child', 'Age', 'Teacher', 'Program', 'Mode', 'Minutes', 'Status', 'Parent', 'WhatsApp', 'Email', 'Invoice', 'Amount', 'Paid']].concat(all.map(({ p, s }) => [ist(s.at), when(s.at, p.tz), p.child, p.age, tName(p.teacherId), p.program, p.mode, p.dur, s.state === 'cancelled' ? 'Cancelled' : s.state === 'pending' ? 'Make-up to confirm' : s.state === 'declined' ? 'Make-up declined' : s.makeup ? 'Make-up' : p.status, p.parent, p.phone, p.email, p.invoice?.no, p.invoice?.amount, p.invoice ? (p.invoice.paid ? 'Yes' : 'No') : '']));
        const csv = rows.map(r => r.map(c => '"' + String(c ?? '').replace(/"/g, '""').replace(/^[=+\-@]/, "'$&") + '"').join(',')).join('\n');
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = `rah-classes-${month}.csv`; a.click(); return;
      }
      const c = b.closest('.pl-card'); if (!c || !c.dataset.id) return;
      const p = plans.find(x => x.id === c.dataset.id), now = new Date().toISOString();
      if (b.dataset.inv === 'view') return openInvoice(p);
      let patch;
      if (b.dataset.fill) {
        const { freeTimes } = await import('./importer.js');
        const t = teachers.find(x => x.id === p.teacherId), soon = Date.now() + RULES.noticeHours * 3600e3;
        const busy = new Set(plans.filter(x => x.teacherId === p.teacherId).flatMap(x => (x.sessions || []).filter(LIVE).map(s => s.at)));
        const have = new Set([...Array(MAXSLOTS).keys()].map(i => $(`[data-sd="${i}"]`, c).value + $(`[data-st2="${i}"]`, c).value));
        const cand = freeTimes(t, p.month).filter(x => +new Date(x.at) > soon && !busy.has(x.at) && !have.has(x.date + x.time));
        for (let i = 0; i < MAXSLOTS && cand.length; i++) {
          if ($(`[data-sd="${i}"]`, c).value) continue;
          const x = cand.shift(), sel = $(`[data-st2="${i}"]`, c); $(`[data-sd="${i}"]`, c).value = x.date;
          if (![...sel.options].some(o => o.value === x.time)) sel.add(new Option(clock(x.time), x.time)); sel.value = x.time;
        }
        const full = [...Array(MAXSLOTS).keys()].every(i => $(`[data-sd="${i}"]`, c).value), msg = document.createElement('p');
        msg.className = full ? 'pl-note' : 'err'; msg.textContent = full ? 'Filled from the teacher\'s free times. Check them, then click Save make-up times.' : 'Not enough free times left in this month. Add the rest by hand.';
        b.closest('.mk-adm').append(msg); return;
      }
      if (b.dataset.slots) {
        const mkSlots = [];
        for (let i = 0; i < MAXSLOTS; i++) { const d = $(`[data-sd="${i}"]`, c).value, t = $(`[data-st2="${i}"]`, c).value; if (d && t) mkSlots.push({ at: new Date(`${d}T${t}:00+05:30`).toISOString() }); }
        try { await B.updatePlan(p.id, { mkSlots, updated: now }); } catch (x) { return alertIn(c, nice(x)); }
        return load();
      }
      if (b.dataset.clsave) {
        const classLink = $('[data-clink]', c).value.trim();
        if (classLink && !/^https:\/\//i.test(classLink)) return alertIn(c, 'The class link must start with https://');
        try { await B.updatePlan(p.id, { classLink, updated: now }); } catch (x) { return alertIn(c, nice(x)); }
        return load();
      }
      if (b.dataset.mat || b.dataset.matdel) {
        let material = [...(p.material || [])];
        if (b.dataset.matdel) material = material.filter(m => m.id !== b.dataset.matdel);
        else {
          const title = $('[data-mt]', c).value.trim(), url = $('[data-mu]', c).value.trim();
          if (!title || !/^https?:\/\//i.test(url)) return alertIn(c, 'Enter a title and a link starting with https://');
          material.push({ id: sid(), kind: $('[data-mk2]', c).value, title, url, date: $('[data-md]', c).value || now.slice(0, 10), due: $('[data-mdue]', c).value || '' });
        }
        try { await B.updatePlan(p.id, { material, updated: now }); } catch (x) { return alertIn(c, nice(x)); }
        return load();
      }
      if (b.dataset.inv === 'save') {
        const num = sel => parseFloat($(sel, c).value.replace(/[^\d.]/g, '')) || 0;
        const rate = num('[data-rate]'), classes = num('[data-cls]'), gstRate = num('[data-gst]'), amount = Math.round(rate * classes * 100) / 100;
        const no = $('[data-no]', c).value.trim();
        if (!amount || !no) return alertIn(c, 'Enter the invoice number, rate and number of classes.');
        patch = { invoice: { ...(p.invoice || { issued: now, paid: false }), no, rate, classes, gstRate, amount, total: Math.round(amount * (1 + gstRate / 100) * 100) / 100, note: $('[data-invnote]', c).value.trim() }, updated: now };
      } else if (b.dataset.inv) patch = { invoice: { ...p.invoice, paid: b.dataset.inv === 'paid', paidOn: b.dataset.inv === 'paid' ? now : '' }, updated: now };
      else {
        patch = { adminNote: $('[data-note]', c).value.trim(), updated: now };
        if (b.dataset.st && b.dataset.st !== 'save') patch.status = b.dataset.st;
        if (b.dataset.mk) patch.sessions = p.sessions.map(s => s.id === b.dataset.sid ? { ...s, state: b.dataset.mk === 'ok' ? 'booked' : 'declined', decidedAt: now } : s);
        if (b.dataset.rc) patch.sessions = p.sessions.map(s => s.id === b.dataset.rc ? { ...s, state: 'cancelled', by: 'rah', cancelledAt: now } : s);
      }
      try { await B.updatePlan(p.id, patch); } catch (x) { return alertIn(c, nice(x)); }
      load();
    };
  }
  function alertIn(c, t) { const p = document.createElement('p'); p.className = 'err'; p.textContent = t; c.append(p); }
}

const pr = document.getElementById('parent-login'); if (pr) parentPage(pr);
const ad = document.getElementById('rah-admin'); if (ad) adminPage(ad);
