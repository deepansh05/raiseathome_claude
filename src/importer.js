// Raise at Home: read a Founder's Desk export (.xlsx or .csv) in the browser and turn it into
// teachers and paid monthly plans. Nothing leaves the browser except the writes the team approves.
// Expected tabs/columns (extra columns are ignored):
//   Teachers: Name, Subjects, Total exp (yrs), Qualification, Profile,
//             Alloted slots (optional, India time, 24h, separated by ;):
//               "Mon/Tue/Wed 16:15-17:15 (Tasvik); Tue/Thu 14:30-15:30; Sat 14:45-15:45 (Aisha and Amaan)"
//               a slot with a child's name books that child's classes; a slot without a name is free time;
//               a slot can name dates instead of weekdays: "15, 22 Dec 16:00-17:00" (extra class or extra free time)
//             Available slots (optional, the teacher's free time each week): "Mon/Tue/Wed 18:00-19:00; Sun 18:30-19:30"
//             Date-specific slots (optional, extra free time): "Dec 2026: 14 (14:00-15:00); Jan 2027: 1, 3, 4 (11:00-12:00)"
//             Off dates (optional): "25 Dec; 30-31 Dec" -> no classes and no free time on those days
//   Paid customers <Mon YYYY>: Parent, Child, Phone, Subject, Mode, City, Teacher, Sessions,
//                               Per session (₹), Amount paid (₹), Paid on, Note,
//                               Class days (optional, India time: "Mon, Wed 5 PM", "Tue 4:30 PM, Sat 11 AM",
//                                           "Mon-Fri 6 PM", "Daily 7 PM" or dates "2, 4, 9, 11 at 5 PM")

// ---------- tiny .xlsx reader (zip + XML), no library ----------
async function inflate(bytes) {
  const ds = new DecompressionStream('deflate-raw');
  const buf = await new Response(new Blob([bytes]).stream().pipeThrough(ds)).arrayBuffer();
  return new Uint8Array(buf);
}
async function unzip(ab) {
  const u8 = new Uint8Array(ab), dv = new DataView(ab), out = {};
  let e = u8.length - 22;
  while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('This is not an .xlsx file.');
  let p = dv.getUint32(e + 16, true);
  const n = dv.getUint16(e + 10, true);
  for (let i = 0; i < n; i++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    const method = dv.getUint16(p + 10, true), size = dv.getUint32(p + 20, true);
    const nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true);
    const off = dv.getUint32(p + 42, true);
    const name = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nl));
    const start = off + 30 + dv.getUint16(off + 26, true) + dv.getUint16(off + 28, true);
    const data = u8.subarray(start, start + size);
    if (/\.(xml|rels)$/.test(name)) out[name] = method === 8 ? await inflate(data) : data;
    p += 46 + nl + xl + cl;
  }
  return out;
}
const xml = bytes => new DOMParser().parseFromString(new TextDecoder().decode(bytes), 'application/xml');
const colNum = ref => { let n = 0; for (const ch of ref.replace(/\d+/g, '')) n = n * 26 + ch.charCodeAt(0) - 64; return n - 1; };

async function readXlsx(file) {
  const z = await unzip(await file.arrayBuffer());
  const strings = z['xl/sharedStrings.xml'] ? [...xml(z['xl/sharedStrings.xml']).getElementsByTagName('si')].map(si => [...si.getElementsByTagName('t')].map(t => t.textContent).join('')) : [];
  const rels = {};
  for (const r of xml(z['xl/_rels/workbook.xml.rels']).getElementsByTagName('Relationship')) rels[r.getAttribute('Id')] = r.getAttribute('Target').replace(/^\/?(xl\/)?/, 'xl/');
  const sheets = {};
  for (const s of xml(z['xl/workbook.xml']).getElementsByTagName('sheet')) {
    const rid = s.getAttribute('r:id') || s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id');
    const doc = z[rels[rid]]; if (!doc) continue;
    const rows = [];
    for (const row of xml(doc).getElementsByTagName('row')) {
      const r = [];
      for (const c of row.getElementsByTagName('c')) {
        const t = c.getAttribute('t'), v = c.getElementsByTagName('v')[0];
        let val = '';
        if (t === 's') val = strings[+v?.textContent] ?? '';
        else if (t === 'inlineStr') val = [...c.getElementsByTagName('t')].map(x => x.textContent).join('');
        else if (v) val = t === 'str' || t === 'b' ? v.textContent : Number(v.textContent);
        r[colNum(c.getAttribute('r'))] = val;
      }
      rows.push(Array.from(r, x => x ?? ''));
    }
    sheets[s.getAttribute('name')] = rows;
  }
  return sheets;
}
function readCsv(text) {
  const rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
    else if (ch === '"') q = true;
    else if (ch === ',') { row.push(cur); cur = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; }
    else cur += ch;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return rows;
}
export async function readFile(file) {
  if (/\.csv$/i.test(file.name)) return { [file.name.replace(/\.csv$/i, '')]: readCsv(await file.text()) };
  return readXlsx(file);
}

// ---------- turn rows into records ----------
const norm = s => String(s ?? '').toLowerCase().replace(/[^a-z0-9%]/g, '');
const txt = v => String(v ?? '').trim();
const num = v => typeof v === 'number' ? v : parseFloat(String(v ?? '').replace(/[^\d.\-]/g, '')) || 0;
export const phoneKey = v => String(v ?? '').replace(/\D/g, '').slice(-10);
const MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const pad = n => String(n).padStart(2, '0');
function toDate(v) {
  if (typeof v === 'number' && v > 20000) return new Date(Date.UTC(1899, 11, 30) + v * 864e5);
  const m = String(v ?? '').match(/(\d{1,2})[\s\-\/]+([A-Za-z]{3,9})[\s\-\/,]+(\d{4})/);
  if (m && MON.includes(m[2].slice(0, 3).toLowerCase())) return new Date(Date.UTC(+m[3], MON.indexOf(m[2].slice(0, 3).toLowerCase()), +m[1]));
  const d = new Date(v); return isNaN(d) ? null : d;
}
function table(rows, must) {
  const hi = rows.findIndex(r => must.every(k => r.some(c => norm(c).startsWith(k))));
  if (hi < 0) return null;
  const head = rows[hi].map(norm);
  const col = (...keys) => head.findIndex(h => keys.some(k => h.startsWith(k)));
  return { rows: rows.slice(hi + 1).filter(r => r.some(c => txt(c))), col };
}
// ---------- "Mon, Wed 5 PM" -> class dates in the month (India time) ----------
const WDN = { sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6 };
const DAYS = 'sun|mon|tue|wed|thu|fri|sat';
export function schedule(text, month, count) {
  let s = String(text ?? '').toLowerCase().replace(/\./g, (m, i, all) => /\d/.test(all[i - 1] || '') && /\d/.test(all[i + 1] || '') ? ':' : ' ');
  if (!s.trim() || !/^\d{4}-\d{2}$/.test(month || '')) return { slots: [], groups: 0 };
  // ranges like Mon-Fri, Mon to Sat
  s = s.replace(new RegExp(`\\b(${DAYS})[a-z]*\\s*(?:-|–|to)\\s*(${DAYS})[a-z]*`, 'g'), (m, a, b) => { const out = []; for (let d = WDN[a]; ; d = (d + 1) % 7) { out.push(Object.keys(WDN)[d]); if (d === WDN[b] || out.length > 7) break; } return ' ' + out.join(' ') + ' '; });
  const re = new RegExp(`(\\d{1,2})(?::(\\d{2}))?\\s*(am|pm)\\b|\\b(\\d{1,2}):(\\d{2})\\b|\\b(daily|everyday|every day|weekdays?|weekends?|${DAYS})[a-z]*|\\b(\\d{1,2})(?:st|nd|rd|th)?\\b`, 'g');
  const groups = []; let days = new Set(), dates = new Set(), lastTime = '', m;
  const close = time => { if (days.size || dates.size) groups.push({ days, dates, time }); days = new Set(); dates = new Set(); };
  while ((m = re.exec(s))) {
    let time = '';
    if (m[3]) { const h = +m[1], mi = +(m[2] || 0); if (h >= 1 && h <= 12 && mi < 60) time = `${pad(h % 12 + (m[3] === 'pm' ? 12 : 0))}:${pad(mi)}`; }
    else if (m[4]) { const h = +m[4], mi = +m[5]; if (h < 24 && mi < 60) time = `${pad(h)}:${pad(mi)}`; }
    else if (m[6]) {
      const w = m[6].replace(/\s/g, '');
      if (w === 'daily' || w === 'everyday') [0, 1, 2, 3, 4, 5, 6].forEach(d => days.add(d));
      else if (w.startsWith('weekday')) [1, 2, 3, 4, 5].forEach(d => days.add(d));
      else if (w.startsWith('weekend')) [0, 6].forEach(d => days.add(d));
      else days.add(WDN[w.slice(0, 3)]);
      continue;
    } else if (m[7]) { const d = +m[7]; if (d >= 1 && d <= 31) dates.add(d); continue; }
    if (!time) continue;
    if (!days.size && !dates.size && groups.length && !groups[groups.length - 1].time) groups[groups.length - 1].time = time;
    close(time); lastTime = time;
  }
  close(lastTime);
  return { slots: monthSlots(groups, month, count), groups: groups.length, noTime: groups.some(g => !g.time) };
}
// groups: [{ days: Set of weekday numbers, dates: Set of day-of-month, time: 'HH:MM' }]
function monthSlots(groups, month, count, off) {
  const [Y, M] = month.split('-').map(Number), last = new Date(Date.UTC(Y, M, 0)).getUTCDate(), seen = new Set();
  let slots = [];
  for (const g of groups) {
    if (!g.time) continue;
    for (let d = 1; d <= last; d++) {
      if (off && off.has(d)) continue;
      if (!(g.dates.has(d) || g.days.has(new Date(Date.UTC(Y, M - 1, d)).getUTCDay()))) continue;
      const date = `${month}-${pad(d)}`, k = date + g.time;
      if (seen.has(k)) continue; seen.add(k);
      const [h, mi] = g.time.split(':').map(Number);
      slots.push({ date, time: g.time, at: new Date(Date.UTC(Y, M - 1, d, h, mi) - 330 * 6e4).toISOString() });
    }
  }
  slots.sort((a, b) => a.at.localeCompare(b.at));
  if (count > 0) slots = slots.slice(0, count);
  return slots;
}
// "15, 22 Dec", "Dec 15", "15/12", "24-26 Dec" -> [{ mm, dd }] (mm 0 = any month)
export function parseDates(text) {
  const out = [];
  let pend = [], cur = 0;
  const add = (mm, list) => list.forEach(dd => dd >= 1 && dd <= 31 && out.push({ mm, dd }));
  for (const m of String(text ?? '').toLowerCase().matchAll(/(\d{1,2})\/(\d{1,2})(?:\/\d{2,4})?|(\d{1,2})(?:st|nd|rd|th)?\s*(?:-|–|to)\s*(\d{1,2})(?:st|nd|rd|th)?|(\d{1,2})(?:st|nd|rd|th)?|([a-z]{3,9})/g)) {
    if (m[1]) { add(+m[2], [+m[1]]); continue; }
    if (m[3]) { const l = []; for (let d = +m[3]; d <= +m[4] && l.length < 31; d++) l.push(d); cur ? add(cur, l) : pend.push(...l); continue; }
    if (m[5]) { cur ? add(cur, [+m[5]]) : pend.push(+m[5]); continue; }
    const mi = MON.indexOf(m[6].slice(0, 3));
    if (mi < 0) continue;
    if (pend.length) { add(mi + 1, pend); pend = []; cur = 0; } else cur = mi + 1;
  }
  add(cur, pend);
  return out;
}
const inMonth = (list, month) => new Set((list || []).filter(d => (!d.mm || d.mm === +month.slice(5)) && (!d.yy || d.yy === +month.slice(0, 4))).map(d => d.dd));
// a time range: "18:00-19:00", "18:00 – 19:00", "6-7 PM", "6:30 pm to 7:30 pm", "11-12 pm" (11 AM to noon)
const toMin = t => +t.slice(0, 2) * 60 + +t.slice(3);
const clean = v => String(v ?? '').replace(/[   ]/g, ' ').replace(/[‐-―−]/g, '-').replace(/\b([ap])\.\s?m\.?/gi, '$1m');
export function findRange(str) {
  for (const m of clean(str).matchAll(/(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?\s*(?:-|to)\s*(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?/gi)) {
    if (!(m[2] || m[3] || m[5] || m[6])) continue; // "24-26" is a date range, not a time
    const a1 = (m[3] || '').toLowerCase(), a2 = (m[6] || '').toLowerCase(), m1 = +(m[2] || 0), m2 = +(m[5] || 0);
    const h24 = (h, a) => a ? h % 12 + (a === 'pm' ? 12 : 0) : h;
    let s = h24(+m[1], a1 || a2), e = h24(+m[4], a2 || a1);
    if (!a1 && a2 && s * 60 + m1 >= e * 60 + m2) s = +m[1] % 12;
    if (s > 23 || e > 23 || m1 > 59 || m2 > 59 || (a1 && +m[1] > 12) || (a2 && +m[4] > 12)) continue;
    return { start: `${pad(s)}:${pad(m1)}`, end: `${pad(e)}:${pad(m2)}`, text: m[0] };
  }
  return null;
}
const mkSlot = (r, extra) => ({ days: [], dates: [], start: r.start, end: r.end, dur: Math.max(15, (toMin(r.end) - toMin(r.start) + 1440) % 1440 || 60), who: '', ...extra });
// "Dec 2026: 14 (14:00-15:00); Jan 2027: 1, 3, 4 (11:00-12:00)" -> free slots on those dates
export function parseDated(text) {
  const slots = [], bad = [];
  let mm = 0, yy = 0;
  for (const part of clean(text).split(/[;\n]+/).map(x => x.trim()).filter(Boolean)) {
    let rest = part.toLowerCase();
    const head = rest.match(/^([a-z]{3,9})\.?\s*,?\s*(\d{4})?\s*[:\-]?/);
    if (head && MON.includes(head[1].slice(0, 3))) { mm = MON.indexOf(head[1].slice(0, 3)) + 1; yy = head[2] ? +head[2] : yy; rest = rest.slice(head[0].length); }
    let days = [], ok = false;
    for (const m of rest.matchAll(/\(([^)]*)\)|(\d{1,2})\s*(?:-|to)\s*(\d{1,2})(?!\s*[:.]\d)(?!\s*[ap]m)|(\d{1,2})(?:st|nd|rd|th)?/g)) {
      if (m[1] !== undefined) {
        const r = findRange(m[1]);
        if (!r || !days.length || !mm) continue;
        slots.push(mkSlot(r, { dates: days.filter(d => d >= 1 && d <= 31).map(dd => ({ yy, mm, dd })) }));
        days = []; ok = true;
      } else if (m[2]) { for (let d = +m[2]; d <= +m[3] && d <= 31; d++) days.push(d); }
      else days.push(+m[4]);
    }
    if (!ok || days.length) bad.push(part);
  }
  return { slots, bad };
}
// "Mon/Tue/Wed 16:15-17:15 (Tasvik); Tue/Thu 2:30-3:30 PM; 15 Dec 10:00-11:00" -> slots
export function parseSlots(text, child) {
  const slots = [], bad = [];
  for (const part of clean(text).split(/[;\n]+/).map(x => x.trim()).filter(Boolean)) {
    let who = '', rest = part;
    for (const m of part.matchAll(/\(([^)]*)\)/g)) if (!findRange(m[1])) { who = who || m[1].trim(); rest = rest.replace(m[0], ' '); }
    rest = rest.toLowerCase();
    const tm = findRange(rest);
    const days = new Set();
    const dtxt = rest.replace(new RegExp(`\\b(${DAYS})[a-z]*\\.?\\s*(?:-|to)\\s*(${DAYS})[a-z]*`, 'g'), (m, a, b) => { const o = []; for (let d = WDN[a]; ; d = (d + 1) % 7) { o.push(Object.keys(WDN)[d]); if (d === WDN[b] || o.length > 7) break; } return ' ' + o.join(' ') + ' '; });
    for (const m of dtxt.matchAll(new RegExp(`\\b(daily|everyday|weekdays?|weekends?|${DAYS})[a-z]*`, 'g'))) {
      const w = m[1];
      if (w === 'daily' || w === 'everyday') [0, 1, 2, 3, 4, 5, 6].forEach(d => days.add(d));
      else if (w.startsWith('weekday')) [1, 2, 3, 4, 5].forEach(d => days.add(d));
      else if (w.startsWith('weekend')) [0, 6].forEach(d => days.add(d));
      else days.add(WDN[w.slice(0, 3)]);
    }
    const dates = tm ? parseDates(rest.replace(tm.text.toLowerCase(), ' ')) : [];
    if (dates.length) days.clear();
    if (!tm || !(days.size || dates.length)) { bad.push(part); continue; }
    slots.push(mkSlot(tm, { days: [...days].sort((a, b) => (a + 6) % 7 - (b + 6) % 7), dates, who: who || child || '' }));
  }
  return { slots, bad };
}
// the teacher's free times in a month (unnamed slots), minus off dates
export function freeTimes(t, month) {
  const free = (t.slots || []).filter(s => !(s.who || s.booked));
  return monthSlots(free.map(s => ({ days: new Set(s.days), dates: inMonth(s.dates, month), time: s.start })), month, 0, inMonth(t.off, month));
}
// names: "Aisha and Amaan", "Kid B & Kid C" -> ['aisha', 'amaan']
const names = s => String(s ?? '').toLowerCase().split(/\band\b|&|,|\/|\+/).map(x => x.trim()).filter(Boolean);
const sameChild = (a, b) => names(a).some(x => names(b).some(y => x === y || x.split(/\s+/)[0] === y.split(/\s+/)[0]));
// teacher names: ignore case, spaces and titles; "Priya" finds "Priya Sharma" when only one Priya has that first name
const noTitle = n => String(n || '').toLowerCase().replace(/\b(ms|mrs|mr|miss|dr)\b\.?/g, '').trim();
export const tKey = n => noTitle(n).replace(/[^a-z0-9]/g, '');
export function findT(list, name) {
  const k = tKey(name); if (!k) return null;
  const exact = list.filter(t => tKey(t.name) === k); if (exact.length) return exact[0];
  const first = noTitle(name).split(/\s+/)[0];
  const hits = list.filter(t => tKey(t.name).startsWith(k) || noTitle(t.name).split(/\s+/)[0] === first);
  return hits.length === 1 ? hits[0] : null;
}
const slug = s => norm(s).slice(0, 40) || 'x';

// slot columns, on the Teachers tab or on a tab of their own (one row per teacher, or per teacher and child)
const SLOTCOLS = { booked: ['allot', 'alot', 'bookedslot'], free: ['available', 'freeslot', 'weeklyslot', 'freetime'], dated: ['datespecific', 'specificdate', 'dateslot', 'datedslot', 'datewise'], off: ['offdate', 'daysoff', 'dayoff', 'leave', 'holiday', 'notavailable', 'unavailable'] };
function slotTable(rows, tabName) {
  for (let hi = 0; hi < Math.min(rows.length, 15); hi++) {
    const head = rows[hi].map(norm), col = keys => head.findIndex(h => h && keys.some(k => h.startsWith(k)));
    const c = { name: col(['teacher', 'tutor', 'name']), child: col(['child', 'student', 'kid']), booked: col(SLOTCOLS.booked), free: col(SLOTCOLS.free), dated: col(SLOTCOLS.dated), off: col(SLOTCOLS.off) };
    if (c.name === c.child) c.name = col(['teacher', 'tutor']);
    if (c.booked < 0 && c.free < 0 && c.dated < 0 && c.off < 0) {
      const g = col(['slot', 'timing', 'schedule', 'time']);
      if (g < 0 || g === c.name) continue;
      if (c.child >= 0 || /allot|alot/i.test(tabName)) c.booked = g; else c.free = g;
    }
    if (c.name < 0) continue;
    return { c, rows: rows.slice(hi + 1).filter(r => r.some(x => txt(x))) };
  }
  return null;
}
function readSlots(r, c) {
  const out = { slots: [], bad: [], off: [] };
  const take = x => { out.slots.push(...x.slots); out.bad.push(...x.bad); };
  if (c.booked >= 0) take(parseSlots(r[c.booked], c.child >= 0 ? txt(r[c.child]) : ''));
  if (c.free >= 0) { const x = parseSlots(r[c.free]); x.slots.forEach(s => { s.who = ''; }); take(x); }
  if (c.dated >= 0) take(parseDated(r[c.dated]));
  if (c.off >= 0) out.off = parseDates(r[c.off]);
  return out;
}
export function parse(sheets) {
  const teachers = [], families = [], skipped = [], slotRows = [];
  for (const [name, rows] of Object.entries(sheets)) {
    const t = table(rows, ['name', 'qualification']) || table(rows, ['name', 'subjects']);
    if (t && !table(rows, ['parent', 'child'])) {
      const c = { name: t.col('name'), subj: t.col('subjects'), exp: t.col('totalexp'), q: t.col('qualification'), prof: t.col('profile') };
      const sc = slotTable(rows, name)?.c;
      for (const r of t.rows) {
        const nm = txt(r[c.name]); if (!nm || /^total/i.test(nm)) continue;
        const bits = [txt(r[c.subj]), num(r[c.exp]) ? `${num(r[c.exp])} years teaching` : '', txt(r[c.q])].filter(Boolean);
        const sl = sc ? readSlots(r, sc) : { slots: [], bad: [], off: [] };
        teachers.push({ name: nm, about: (txt(r[c.prof]) || bits.join(' · ')).slice(0, 200), slots: sl.slots, bad: sl.bad, off: sl.off });
      }
      continue;
    }
    if (!table(rows, ['parent', 'child'])) {
      const st = slotTable(rows, name);
      if (st) { for (const r of st.rows) { const nm = txt(r[st.c.name]); if (nm && !/^total/i.test(nm)) slotRows.push({ nm, ...readSlots(r, st.c) }); } continue; }
    }
    const f = table(rows, ['parent', 'child']);
    if (!f) { skipped.push(name); continue; }
    const mm = name.match(/([A-Za-z]{3,9})\s*(\d{4})/);
    const tabMonth = mm && MON.includes(mm[1].slice(0, 3).toLowerCase()) ? `${mm[2]}-${pad(MON.indexOf(mm[1].slice(0, 3).toLowerCase()) + 1)}` : '';
    const c = { parent: f.col('parent'), child: f.col('child'), phone: f.col('phone', 'mobile', 'whatsapp'), subj: f.col('subject', 'program'), mode: f.col('mode'), city: f.col('city'), teacher: f.col('teacher'), n: f.col('sessions', 'classes'), rate: f.col('persession', 'rate'), paid: f.col('amountpaid', 'amount'), on: f.col('paidon', 'date'), note: f.col('note'), when: f.col('classdays', 'classdates', 'classtime', 'schedule', 'timing', 'days', 'slot') };
    for (const r of f.rows) {
      const parent = txt(r[c.parent]);
      if (!parent || /^total/i.test(parent)) continue;
      const on = toDate(r[c.on]);
      const month = tabMonth || (on ? `${on.getUTCFullYear()}-${pad(on.getUTCMonth() + 1)}` : '');
      const qty = num(r[c.n]), rate = num(r[c.rate]), paid = num(r[c.paid]);
      let gstRate = 0, amount = paid, rr = rate;
      if (rate && qty && Math.abs(paid - rate * qty * 1.18) <= 2) { gstRate = 18; amount = rate * qty; }
      else if (rate && qty && Math.abs(paid - rate * qty) <= 2) amount = rate * qty;
      else if (qty) rr = Math.round(paid / qty * 100) / 100;
      const teacher = txt(r[c.teacher]), when = c.when >= 0 ? txt(r[c.when]) : '';
      const sc = schedule(when, month, qty);
      const warn = !when ? '' : !sc.slots.length ? 'Could not read the class days' : sc.noTime ? 'Some days have no time' : qty && sc.slots.length < qty ? `Only ${sc.slots.length} of ${qty} classes fit in the month` : '';
      families.push({
        parent, child: txt(r[c.child]), phone: txt(r[c.phone]), phoneKey: phoneKey(r[c.phone]),
        program: txt(r[c.subj]), mode: txt(r[c.mode]), place: txt(r[c.city]), note: txt(r[c.note]),
        teacher: /not assigned|^-$|^$/i.test(teacher) ? '' : teacher, month, sessionsPaid: qty,
        rate: rr, classes: qty, when, slots: sc.slots, warn, gstRate, amount, total: paid, paidOn: on ? on.toISOString() : '',
        problem: !month ? 'No month found' : !paid ? 'No amount paid' : ''
      });
    }
  }
  // rows from a separate slots tab join their teacher (added if the Teachers tab doesn't have them)
  for (const x of slotRows) {
    let t = findT(teachers, x.nm);
    if (!t) teachers.push(t = { name: x.nm, about: '', slots: [], bad: [], off: [] });
    t.slots.push(...x.slots); t.bad.push(...x.bad); t.off.push(...x.off);
  }
  // classes from the teacher's alloted slots, when the family row has no Class days of its own
  for (const f of families) {
    f.dur = 0; f.from = f.slots.length ? 'row' : '';
    const t = f.teacher && findT(teachers, f.teacher);
    if (!t || f.when || f.problem) continue;
    const mine = t.slots.filter(s => s.who && sameChild(s.who, f.child));
    if (!mine.length) { if (t.slots.some(s => s.who)) f.warn = `No slot for ${f.child} on ${t.name}'s alloted slots`; continue; }
    f.slots = monthSlots(mine.map(s => ({ days: new Set(s.days), dates: inMonth(s.dates, f.month), time: s.start })), f.month, f.sessionsPaid, inMonth(t.off, f.month));
    f.dur = mine[0].dur; f.from = 'teacher';
    f.warn = f.sessionsPaid && f.slots.length < f.sessionsPaid ? `Only ${f.slots.length} of ${f.sessionsPaid} classes fit in the month` : '';
  }
  for (const t of teachers) {
    t.unused = t.slots.filter(s => s.who && !families.some(f => f.teacher && findT(teachers, f.teacher) === t && sameChild(s.who, f.child))).map(s => s.who);
  }
  return { teachers, families, skipped };
}
export const planId = f => `imp_${f.month}_${f.phoneKey || slug(f.parent)}_${slug(f.child)}`;
