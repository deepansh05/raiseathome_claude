// Raise at Home: read a Founder's Desk export (.xlsx or .csv) in the browser and turn it into
// teachers and paid monthly plans. Nothing leaves the browser except the writes the team approves.
// Expected tabs/columns (extra columns are ignored):
//   Teachers: Name, Subjects, Total exp (yrs), Qualification, Profile
//   Paid customers <Mon YYYY>: Parent, Child, Phone, Subject, Mode, City, Teacher, Sessions,
//                               Per session (₹), Amount paid (₹), Paid on, Note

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
const slug = s => norm(s).slice(0, 40) || 'x';

export function parse(sheets) {
  const teachers = [], families = [], skipped = [];
  for (const [name, rows] of Object.entries(sheets)) {
    const t = table(rows, ['name', 'qualification']) || table(rows, ['name', 'subjects']);
    if (t && !table(rows, ['parent', 'child'])) {
      const c = { name: t.col('name'), subj: t.col('subjects'), exp: t.col('totalexp'), q: t.col('qualification'), prof: t.col('profile') };
      for (const r of t.rows) {
        const nm = txt(r[c.name]); if (!nm || /^total/i.test(nm)) continue;
        const bits = [txt(r[c.subj]), num(r[c.exp]) ? `${num(r[c.exp])} years teaching` : '', txt(r[c.q])].filter(Boolean);
        teachers.push({ name: nm, about: (txt(r[c.prof]) || bits.join(' · ')).slice(0, 200) });
      }
      continue;
    }
    const f = table(rows, ['parent', 'child']);
    if (!f) { skipped.push(name); continue; }
    const mm = name.match(/([A-Za-z]{3,9})\s*(\d{4})/);
    const tabMonth = mm && MON.includes(mm[1].slice(0, 3).toLowerCase()) ? `${mm[2]}-${pad(MON.indexOf(mm[1].slice(0, 3).toLowerCase()) + 1)}` : '';
    const c = { parent: f.col('parent'), child: f.col('child'), phone: f.col('phone', 'mobile', 'whatsapp'), subj: f.col('subject', 'program'), mode: f.col('mode'), city: f.col('city'), teacher: f.col('teacher'), n: f.col('sessions', 'classes'), rate: f.col('persession', 'rate'), paid: f.col('amountpaid', 'amount'), on: f.col('paidon', 'date'), note: f.col('note') };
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
      const teacher = txt(r[c.teacher]);
      families.push({
        parent, child: txt(r[c.child]), phone: txt(r[c.phone]), phoneKey: phoneKey(r[c.phone]),
        program: txt(r[c.subj]), mode: txt(r[c.mode]), place: txt(r[c.city]), note: txt(r[c.note]),
        teacher: /not assigned|^-$|^$/i.test(teacher) ? '' : teacher, month, sessionsPaid: qty,
        rate: rr, classes: qty, gstRate, amount, total: paid, paidOn: on ? on.toISOString() : '',
        problem: !month ? 'No month found' : !paid ? 'No amount paid' : ''
      });
    }
  }
  return { teachers, families, skipped };
}
export const planId = f => `imp_${f.month}_${f.phoneKey || slug(f.parent)}_${slug(f.child)}`;
