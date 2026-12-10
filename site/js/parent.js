// Raise at Home: parent login, monthly class planner, cancellations and make-up classes,
// plus the team page (admin.html). Login and storage use Firebase (free Spark plan).
// Config comes from js/chat-data.js (window.RAH_FB), written by build.py.
// With no Firebase config, add ?preview=1 to the URL to try the pages with data saved only in this browser.
const CFG = window.RAH_FB || {};
const RULES = CFG.rules || { cancels: 2, noticeHours: 48 };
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
    updatePlan: (id, d) => F.updateDoc(F.doc(db, 'plans', id), d)
  };
}
function previewBackend() {
  const K = 'rahPreviewDB';
  const load = () => JSON.parse(localStorage.getItem(K) || '{"parents":{},"plans":{}}');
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
    updatePlan: async (id, d) => { const db = load(); db.plans[id] = { ...db.plans[id], ...d }; save(db); }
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

// ---------- rules ----------
const nowMs = () => Date.now();
const isMine = s => s.by === 'parent';
function parentCancels(plan) { return (plan.sessions || []).filter(s => s.state === 'cancelled' && isMine(s)).length; }
function credits(plan) {
  const used = new Set((plan.sessions || []).filter(s => s.makeupFor).map(s => s.makeupFor));
  return (plan.sessions || []).filter(s => s.state === 'cancelled' && !s.makeup && !used.has(s.id));
}
function canCancel(plan, s) {
  if (plan.status !== 'confirmed' || s.state !== 'booked') return [false, ''];
  if (s.makeup) return [false, 'Make-up classes cannot be cancelled online.'];
  if (new Date(s.at) - nowMs() < RULES.noticeHours * 3600e3) return [false, `This class is less than ${RULES.noticeHours / 24} days away, so we are not able to cancel it or offer a make-up class for it. Your teacher has already set this time aside for your child, and we look forward to seeing them. If something urgent has come up, please message us on WhatsApp and we will do our best to help.`];
  if (parentCancels(plan) >= RULES.cancels) return [false, `You have already used your ${RULES.cancels} cancellations for this month, so we are not able to offer another make-up class this time. We are keeping your child's place ready and would love to see them in class. If something unexpected has come up, please message us on WhatsApp and we will do our best to help.`];
  return [true, ''];
}
const sortS = a => [...a].sort((x, y) => x.at.localeCompare(y.at));

// ---------- parent page ----------
async function parentPage(root) {
  const B = await backend().catch(() => null);
  const off = $('#pl-off'), auth = $('#pl-auth'), app = $('#pl-app');
  if (!B) { off.hidden = false; return; }
  if (B.preview) $('#pl-preview').hidden = false;
  const P = JSON.parse($('#pl-data').textContent);
  let user = null, profile = null, plans = [];
  let draft = null; // {id?, month, picked: {date: time}, dur, note, child, age}

  B.onUser(async u => {
    user = u;
    if (!u) { app.hidden = true; auth.hidden = false; authCard(auth, B, 'Plan your child\'s classes for the month, cancel or book make-up classes, all in one place.'); return; }
    auth.hidden = true; app.hidden = false;
    app.innerHTML = '<p class="small">Loading your classes...</p>';
    try { profile = await B.getProfile(u.uid); plans = await B.myPlans(u.uid); }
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
      <div class="two"><label>Program<select name="program" required>${P.programs.map(n => `<option${n === p.program ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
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
      const tag = s.state === 'cancelled' ? `<span class="st st-off">Cancelled${s.by === 'rah' ? ' by RAH' : ''}</span>` : s.makeup ? '<span class="st st-mk">Make-up</span>' : '';
      return `<li class="${s.state === 'cancelled' ? 'gone' : ''}"><span>${esc(when(s.at))}</span>${tag}
        ${(pl.status === 'confirmed' && s.state === 'booked' && !s.makeup && new Date(s.at) > nowMs()) ? `<button type="button" class="linkbtn" data-act="cancel" data-plan="${pl.id}" data-s="${s.id}">Cancel this class</button>` : ''}</li>`;
    }).join('');
    const edit = ['requested', 'changes'].includes(pl.status);
    return `<article class="pl-card" id="p-${pl.id}"><header><div><h3>${esc(monthName(pl.month))}</h3><p class="small">${esc(pl.child)} &middot; ${esc(pl.program)} &middot; ${esc(pl.mode)} &middot; ${pl.dur} min</p></div>${badge(pl.status)}</header>
      ${pl.adminNote ? `<p class="pl-note"><b>Note from RAH:</b> ${esc(pl.adminNote)}</p>` : ''}
      <ul class="sess-list">${rows}</ul>
      ${pl.status === 'confirmed' ? `<p class="small">Cancellations used this month: ${used} of ${RULES.cancels}. Cancel at least ${RULES.noticeHours / 24} days before a class.</p>` : ''}
      ${pl.status === 'confirmed' && cr.length ? `<div class="mk-box"><p><b>You can book ${cr.length} make-up class${cr.length > 1 ? 'es' : ''}.</b></p>
        <form class="mk-form" data-plan="${pl.id}" data-for="${cr[0].id}"><label>Day<input type="date" name="date" required min="${ymd(new Date(nowMs() + 864e5))}" max="${ymd(new Date(+pl.month.slice(0, 4), +pl.month.slice(5) + 1, 0))}"></label><label>Time<select name="time">${timeOpts(pl.sessions.find(s => s.id === cr[0].id)?.time)}</select></label><button class="btn btn-sun" type="submit">Book make-up class</button></form>
        <p class="small">Book it any day from tomorrow until the end of next month. Times are in your time zone (${esc(TZ)}).</p></div>` : ''}
      ${edit ? `<div class="row"><button type="button" class="btn btn-line" data-act="edit" data-plan="${pl.id}">Change days and times</button><button type="button" class="linkbtn" data-act="withdraw" data-plan="${pl.id}">Withdraw this request</button></div>` : ''}
    </article>`;
  }

  function render() {
    const shown = plans.filter(p => p.status !== 'withdrawn').sort((a, b) => b.month.localeCompare(a.month));
    app.innerHTML = top() + `
    <section class="pl-box pl-plan" id="planner"></section>
    <section class="pl-mine"><h2 class="h3">Your classes</h2>${shown.length ? shown.map(planCard).join('') : '<p class="small">No classes planned yet. Pick your days above.</p>'}
    <div class="pl-rules"><h3 class="h3">How it works</h3><ul class="ticks">
      <li>Choose the days and times you want for the month and send your request. We confirm it, usually within a day.</li>
      <li>You can cancel up to ${RULES.cancels} classes a month, at least ${RULES.noticeHours / 24} days before the class.</li>
      <li>For each class you cancel, book a make-up class here, any day until the end of the next month.</li>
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

  function drawPlanner() {
    const el = $('#planner', app); if (!el) return;
    const [y, m] = draft.month.split('-').map(Number);
    const first = new Date(y, m - 1, 1), days = new Date(y, m, 0).getDate(), lead = (first.getDay() + 6) % 7;
    const today = ymd(new Date());
    const locked = plans.find(p => p.month === draft.month && p.child === profile.child && ['confirmed'].includes(p.status));
    const months = [0, 1, 2].map(i => ym(new Date(new Date().getFullYear(), new Date().getMonth() + i, 1)));
    let cells = '<span class="cal-h">Mon</span><span class="cal-h">Tue</span><span class="cal-h">Wed</span><span class="cal-h">Thu</span><span class="cal-h">Fri</span><span class="cal-h">Sat</span><span class="cal-h">Sun</span>' + '<span></span>'.repeat(lead);
    for (let d = 1; d <= days; d++) {
      const k = `${draft.month}-${pad(d)}`, on = k in draft.picked, past = k <= today;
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
      ${picked.length ? `<ul class="picked">${picked.map(k => `<li><span>${new Date(k + 'T12:00').toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}</span><select data-t="${k}" aria-label="Time on ${k}">${timeOpts(draft.picked[k])}</select><button type="button" class="x" data-rm="${k}" aria-label="Remove ${k}">&times;</button></li>`).join('')}</ul>` : '<p class="small">Tap days on the calendar, or use quick pick.</p>'}
      <label>Anything we should know? <span class="opt">(optional)</span><textarea id="d-note" rows="2">${esc(draft.note)}</textarea></label>
      <p class="err" id="d-err" hidden></p>
      <button type="button" class="btn btn-main" id="d-send"${picked.length ? '' : ' disabled'}>${draft.id ? 'Update my request' : 'Send my request'}</button>
    </div></div>`}`;
    const t = $('#d-time', el); if (t) t.onchange = () => { draft.time = t.value; };
    const du = $('#d-dur', el); if (du) du.onchange = () => { draft.dur = +du.value; };
    const no = $('#d-note', el); if (no) no.oninput = () => { draft.note = no.value; };
  }

  async function sendDraft() {
    const btn = $('#d-send', app), err = $('#d-err', app);
    const sessions = Object.entries(draft.picked).sort().map(([date, time]) => ({ id: sid(), date, time, at: new Date(`${date}T${time}:00`).toISOString(), state: 'booked', by: '', makeup: false }));
    const base = { child: profile.child, age: profile.age, program: profile.program, mode: profile.mode, parent: profile.name, phone: profile.phone, place: profile.place, email: user.email, month: draft.month, tz: TZ, dur: draft.dur, note: draft.note, sessions, status: 'requested', updated: new Date().toISOString() };
    btn.disabled = true;
    try {
      if (draft.id) await B.updatePlan(draft.id, base);
      else await B.addPlan({ ...base, uid: user.uid, adminNote: '', created: base.updated });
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
    if (b.dataset.day) { const k = b.dataset.day; k in draft.picked ? delete draft.picked[k] : draft.picked[k] = draft.time; return drawPlanner(); }
    if (b.dataset.wd) {
      const [y, m] = draft.month.split('-').map(Number), today = ymd(new Date());
      for (let d = 1; d <= new Date(y, m, 0).getDate(); d++) { const dt = new Date(y, m - 1, d); if (dt.getDay() === +b.dataset.wd && ymd(dt) > today) draft.picked[ymd(dt)] = draft.time; }
      return drawPlanner();
    }
    if (b.dataset.clear) { draft.picked = {}; return drawPlanner(); }
    if (b.dataset.rm) { delete draft.picked[b.dataset.rm]; return drawPlanner(); }
    if (b.id === 'd-send') return sendDraft();
    const pl = plans.find(p => p.id === b.dataset.plan);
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
      await reload(); flash('Class cancelled. You can book a make-up class below.');
    }
  });
  app.addEventListener('change', e => {
    const s = e.target.closest('select[data-t]'); if (s) { draft.picked[s.dataset.t] = s.value; drawPlanner(); }
  });
  app.addEventListener('submit', async e => {
    const f = e.target.closest('.mk-form'); if (!f) return;
    e.preventDefault();
    const pl = plans.find(p => p.id === f.dataset.plan), date = f.elements.date.value, time = f.elements.time.value;
    if (!date || date < f.elements.date.min || date > f.elements.date.max) { f.elements.date.classList.add('bad'); return; }
    const at = new Date(`${date}T${time}:00`).toISOString();
    const s = { id: sid(), date, time, at, state: 'booked', by: 'parent', makeup: true, makeupFor: f.dataset.for, bookedAt: new Date().toISOString() };
    try { await B.updatePlan(pl.id, { sessions: [...pl.sessions, s], updated: s.bookedAt }); } catch (x) { return flash(nice(x)); }
    notify(`Make-up class booked: ${pl.child}`, `${when(at)} (IST ${ist(at)})`);
    await reload(); flash('Make-up class booked. See you then!');
  });
}

// ---------- team page ----------
async function adminPage(root) {
  const B = await backend().catch(() => null);
  if (!B) { root.innerHTML = '<p>The parent login is not switched on yet. Add the Firebase settings in src/build.py (see firebase/SETUP.md).</p>'; return; }
  const admins = (CFG.admins || []).map(s => s.toLowerCase());
  let month = ym(new Date()), plans = [], view = 'plans';
  B.onUser(u => {
    if (!u) return authCard(root, B, 'For the Raise at Home team only.');
    if (!B.preview && (!admins.includes((u.email || '').toLowerCase()) || !u.verified)) {
      root.innerHTML = `<p>${esc(u.email)} is not on the team list${u.verified ? '' : ', or the email is not verified yet'}. <button type="button" class="linkbtn" id="ad-out">Log out</button></p>`;
      $('#ad-out', root).onclick = () => B.logout(); return;
    }
    load(u);
  });
  async function load(u) {
    root.innerHTML = '<p class="small">Loading...</p>';
    try { plans = await B.monthPlans(month); } catch (e) { root.innerHTML = `<p class="err">${esc(nice(e))}</p>`; return; }
    draw(u);
  }
  function waLink(p, text) { return 'https://wa.me/' + String(p.phone || '').replace(/\D/g, '') + '?text=' + encodeURIComponent(text); }
  function draw(u) {
    const live = plans.filter(p => p.status !== 'withdrawn').sort((a, b) => (a.status === 'requested' ? 0 : 1) - (b.status === 'requested' ? 0 : 1) || a.child.localeCompare(b.child));
    const months = [-1, 0, 1, 2].map(i => ym(new Date(new Date().getFullYear(), new Date().getMonth() + i, 1)));
    const all = live.flatMap(p => (p.sessions || []).map(s => ({ p, s }))).sort((a, b) => a.s.at.localeCompare(b.s.at));
    const flags = p => {
      const f = [];
      const pc = (p.sessions || []).filter(s => s.state === 'cancelled' && s.by === 'parent');
      if (pc.length > RULES.cancels) f.push(`${pc.length} cancellations (limit ${RULES.cancels})`);
      for (const s of pc) if (new Date(s.at) - new Date(s.cancelledAt) < RULES.noticeHours * 3600e3) f.push(`Late cancel: ${ist(s.at)}`);
      return f;
    };
    const card = p => {
      const ss = sortS(p.sessions || []), fl = flags(p);
      return `<article class="pl-card" data-id="${p.id}"><header><div><h3>${esc(p.child)} <small>(age ${esc(p.age)})</small></h3>
        <p class="small">${esc(p.program)} &middot; ${esc(p.mode)} &middot; ${p.dur} min &middot; ${ss.filter(s => s.state === 'booked').length} classes booked</p>
        <p class="small">${esc(p.parent)} &middot; <a href="${esc(waLink(p, `Hi ${p.parent}, this is Raise at Home about ${p.child}'s classes in ${monthName(p.month)}.`))}" target="_blank" rel="noopener">WhatsApp ${esc(p.phone)}</a> &middot; ${esc(p.email)} &middot; ${esc(p.place)} &middot; parent's time zone ${esc(p.tz)}</p></div>${badge(p.status)}</header>
        ${fl.length ? `<p class="pl-flag">${fl.map(esc).join('<br>')}</p>` : ''}
        ${p.note ? `<p class="pl-note"><b>Parent's note:</b> ${esc(p.note)}</p>` : ''}
        <table class="ad-t"><thead><tr><th>India time (IST)</th><th>Parent's time</th><th>Status</th><th></th></tr></thead><tbody>
        ${ss.map(s => `<tr class="${s.state === 'cancelled' ? 'gone' : ''}"><td>${esc(ist(s.at))}</td><td>${esc(when(s.at, p.tz))}</td><td>${s.state === 'cancelled' ? `Cancelled by ${s.by === 'rah' ? 'RAH' : 'parent'}${s.cancelledAt ? ' on ' + esc(ist(s.cancelledAt)) : ''}` : s.makeup ? 'Make-up' : 'Booked'}</td>
          <td>${s.state === 'booked' ? `<button type="button" class="linkbtn" data-rc="${s.id}">Cancel (by RAH)</button>` : ''}</td></tr>`).join('')}</tbody></table>
        <label>Note to parent <span class="opt">(shown on their page)</span><input data-note value="${esc(p.adminNote)}"></label>
        <div class="row">${p.status !== 'confirmed' ? '<button type="button" class="btn btn-main" data-st="confirmed">Confirm</button>' : ''}<button type="button" class="btn btn-line" data-st="changes">Ask for changes</button><button type="button" class="btn btn-line" data-st="save">Save note</button>
        <a class="btn btn-line" target="_blank" rel="noopener" href="${esc(waLink(p, `Hi ${p.parent}, ${p.child}'s classes for ${monthName(p.month)} are confirmed. You can see them, cancel (up to ${RULES.cancels} a month, ${RULES.noticeHours / 24} days ahead) and book make-up classes at ${location.origin + location.pathname.replace(/admin\.html$/, 'my-classes.html')}`))}">Send confirmation on WhatsApp</a></div></article>`;
    };
    root.innerHTML = `<div class="pl-top"><p>Team view &middot; ${esc(u.email)}${B.preview ? ' (preview data)' : ''}</p><button type="button" class="linkbtn" id="ad-out">Log out</button></div>
    <div class="chips">${months.map(m => `<button type="button" class="chip${m === month ? ' on' : ''}" data-m="${m}">${esc(monthName(m))}</button>`).join('')}</div>
    <div class="chips"><button type="button" class="chip${view === 'plans' ? ' on' : ''}" data-v="plans">By child (${live.length})</button><button type="button" class="chip${view === 'day' ? ' on' : ''}" data-v="day">Day by day (${all.filter(x => x.s.state === 'booked').length} classes)</button><button type="button" class="chip" data-csv="1">Download CSV</button></div>
    ${view === 'plans' ? (live.length ? live.map(card).join('') : '<p class="small">No requests for this month yet.</p>') :
      `<table class="ad-t"><thead><tr><th>India time (IST)</th><th>Child</th><th>Program</th><th>Mode</th><th>Status</th></tr></thead><tbody>${all.map(({ p, s }) => `<tr class="${s.state === 'cancelled' ? 'gone' : ''}"><td>${esc(ist(s.at))}</td><td>${esc(p.child)}</td><td>${esc(p.program)}</td><td>${esc(p.mode)}</td><td>${s.state === 'cancelled' ? 'Cancelled' : s.makeup ? 'Make-up' : STATUS[p.status]?.[0]}</td></tr>`).join('')}</tbody></table>`}`;
    $('#ad-out', root).onclick = () => B.logout();
    root.onclick = async e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.m) { month = b.dataset.m; return load(u); }
      if (b.dataset.v) { view = b.dataset.v; return draw(u); }
      if (b.dataset.csv) {
        const rows = [['IST', 'Parent time', 'Child', 'Age', 'Program', 'Mode', 'Minutes', 'Status', 'Parent', 'WhatsApp', 'Email']].concat(all.map(({ p, s }) => [ist(s.at), when(s.at, p.tz), p.child, p.age, p.program, p.mode, p.dur, s.state === 'cancelled' ? 'Cancelled' : s.makeup ? 'Make-up' : p.status, p.parent, p.phone, p.email]));
        const csv = rows.map(r => r.map(c => '"' + String(c ?? '').replace(/"/g, '""').replace(/^[=+\-@]/, "'$&") + '"').join(',')).join('\n');
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = `rah-classes-${month}.csv`; a.click(); return;
      }
      const c = b.closest('.pl-card'); if (!c) return;
      const p = plans.find(x => x.id === c.dataset.id), note = $('[data-note]', c).value.trim();
      const patch = { adminNote: note, updated: new Date().toISOString() };
      if (b.dataset.st && b.dataset.st !== 'save') patch.status = b.dataset.st;
      if (b.dataset.rc) patch.sessions = p.sessions.map(s => s.id === b.dataset.rc ? { ...s, state: 'cancelled', by: 'rah', cancelledAt: patch.updated } : s);
      try { await B.updatePlan(p.id, patch); } catch (x) { return alertIn(c, nice(x)); }
      load(u);
    };
  }
  function alertIn(c, t) { const p = document.createElement('p'); p.className = 'err'; p.textContent = t; c.append(p); }
}

const pr = document.getElementById('parent-login'); if (pr) parentPage(pr);
const ad = document.getElementById('rah-admin'); if (ad) adminPage(ad);
