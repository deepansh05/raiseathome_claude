// Send a lead to the Google Sheet and/or Web3Forms (help@raiseathome.com). Keys come from js/chat-data.js.
function rahSend(subject, fields) {
  const cfg = window.RAH_FORMS || {};
  const data = Object.assign({ subject, from_name: 'Raise at Home website' }, fields, { 'Page': location.href });
  if (fields['Email'] && fields['Email'].includes('@')) data.replyto = fields['Email'];
  if (cfg.sheet) fetch(cfg.sheet, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(data) }).catch(() => {});
  // no keys yet: email help@ through FormSubmit (help@ must click its one-time activation email)
  if (!cfg.key && !cfg.sheet) {
    const fs = Object.assign({ _subject: subject, _template: 'table', _captcha: 'false' }, fields, { 'Page': location.href });
    if (data.replyto) fs._replyto = data.replyto;
    fetch('https://formsubmit.co/ajax/help@raiseathome.com', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(fs) }).catch(() => {});
  }
  if (cfg.key) fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(Object.assign({ access_key: cfg.key }, data)) }).catch(() => {});
}
{
  const form = document.getElementById('demo-form');
  if (form) {
    const pay = document.getElementById('demo-pay');
    const area = form.querySelector('.area');
    const sel = form.elements.program;
    // pre-select a program from the link, e.g. book-demo.html#storytelling
    const k = location.hash.slice(1);
    if (k) for (const o of sel.options) if ((o.dataset.k || '').split(' ').includes(k)) sel.value = o.value;
    form.elements.mode.addEventListener('change', e => { area.hidden = !e.target.value.startsWith('At home'); });
    form.addEventListener('submit', e => {
      e.preventDefault();
      let ok = true;
      for (const el of form.querySelectorAll('[required]')) {
        const bad = !el.value.trim();
        el.classList.toggle('bad', bad);
        if (bad) ok = false;
      }
      form.querySelector('.err').hidden = ok;
      if (!ok) return;
      const f = form.elements;
      const lines = [
        'Hi RAH, I would like to book a demo class (Rs 1,000).',
        'Parent: ' + f.name.value.trim(),
        'Phone: ' + f.phone.value.trim(),
        f.email.value.trim() ? 'Email: ' + f.email.value.trim() : '',
        'Location: ' + f.place.value.trim(),
        "Child's age: " + f.age.value,
        'Interested in: ' + f.program.value,
        'Mode: ' + f.mode.value + (f.area.value.trim() && !area.hidden ? ' (' + f.area.value.trim() + ')' : ''),
        f.note.value.trim() ? 'Note: ' + f.note.value.trim() : '',
        'Payment screenshot attached.'
      ].filter(Boolean);
      // send the enquiry to the Google Sheet / help@ email, so no lead is lost if WhatsApp isn't sent
      if (!f.botcheck.checked) {
        const v = n => f[n].value.trim();
        rahSend('New demo class enquiry: ' + v('name'), {
          'Lead type': 'Demo class enquiry',
          'Name': v('name'),
          'Phone': v('phone'),
          'Email': v('email') || 'not given',
          'Country and city': v('place'),
          'Locality': (!area.hidden && v('area')) || '-',
          'Mode of teaching': v('mode'),
          "Child's age": v('age'),
          'Interested in': v('program'),
          'Message': v('note') || '-'
        });
      }
      const wa = document.getElementById('wa-send');
      wa.href = wa.href.split('?')[0] + '?text=' + encodeURIComponent(lines.join('\n'));
      form.hidden = true; pay.hidden = false;
      pay.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    document.getElementById('demo-back').addEventListener('click', () => { pay.hidden = true; form.hidden = false; });
  }
  // keep the current tab visible in the swipeable menu
  const cur = document.querySelector('.nav a[aria-current]');
  const nav = document.querySelector('.nav');
  if (cur && nav && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = cur.offsetLeft - 16;
  // fade the right edge only while there are more tabs to swipe to, so the last tab (e.g. Careers) is never faded out
  if (nav) {
    const edge = () => nav.classList.toggle('at-end', nav.scrollLeft + nav.clientWidth >= nav.scrollWidth - 2);
    edge(); nav.addEventListener('scroll', edge, { passive: true }); addEventListener('resize', edge);
  }
  // parent corner slider
  const sl = document.getElementById('slider');
  if (sl) {
    const dots = [...document.querySelectorAll('.sdot')];
    const n = sl.children.length;
    const idx = () => Math.round(sl.scrollLeft / sl.clientWidth);
    const go = i => sl.scrollTo({ left: ((i + n) % n) * sl.clientWidth });
    const mark = () => dots.forEach((d, i) => d.classList.toggle('on', i === idx()));
    document.querySelector('.sarrow.prev').addEventListener('click', () => go(idx() - 1));
    document.querySelector('.sarrow.next').addEventListener('click', () => go(idx() + 1));
    dots.forEach((d, i) => d.addEventListener('click', () => go(i)));
    sl.addEventListener('scroll', mark, { passive: true }); mark();
    sl.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') go(idx() - 1); if (e.key === 'ArrowRight') go(idx() + 1); });
    if (n < 2) document.querySelectorAll('.sarrow,.sdots').forEach(x => x.hidden = true);
  }
  // topic tabs
  const tabs = [...document.querySelectorAll('.ctab')];
  tabs.forEach(t => t.addEventListener('click', () => {
    tabs.forEach(x => x.classList.toggle('on', x === t));
    for (const c of document.querySelectorAll('#arts .art')) c.hidden = !(t.dataset.tag === 'all' || c.dataset.tag === t.dataset.tag);
  }));
}
// "Chat with us": quick answers from the FAQ in js/chat-data.js, hand-off to WhatsApp
{
  const box = document.getElementById('chat');
  const faq = window.RAH_FAQ || [];
  if (box && faq.length) {
    const btn = document.getElementById('chat-btn'), panel = document.getElementById('chat-panel');
    const log = document.getElementById('chat-log'), form = document.getElementById('chat-in');
    const waBase = document.querySelector('.chat-wa').href.split('?')[0];
    let started = false;
    const add = (who, html) => {
      const d = document.createElement('div');
      d.className = 'msg ' + who;
      if (who === 'me') d.textContent = html; else d.innerHTML = html;
      log.appendChild(d);
      log.scrollTop = log.scrollHeight;
      return d;
    };
    const chips = (list) => {
      const w = document.createElement('div');
      w.className = 'chips';
      for (const i of list) {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = faq[i].q;
        b.addEventListener('click', () => answer(i, faq[i].q));
        w.appendChild(b);
      }
      log.appendChild(w);
      log.scrollTop = log.scrollHeight;
    };
    const answer = (i, asked) => {
      add('me', asked);
      add('bot', faq[i].a);
      const w = document.createElement('div');
      w.className = 'chips';
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = 'Ask something else';
      b.addEventListener('click', () => { w.remove(); chips(faq.map((_, j) => j)); });
      w.appendChild(b);
      log.appendChild(w);
      log.scrollTop = log.scrollHeight;
    };
    const stop = new Set('a an the is are am do does did you your yours i me my we our us of in on at to for and or it its this that what which how when where who why can could will would should be have has with from there any some about please tell want know'.split(' '));
    const words = s => s.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/).filter(w => w.length > 1 && !stop.has(w));
    const find = (text) => {
      const ws = words(text);
      let best = -1, score = 0;
      faq.forEach((f, i) => {
        const keys = new Set(words(f.k));
        let s = 0;
        for (const w of ws) if (keys.has(w) || keys.has(w.replace(/s$/, ''))) s += 1;
        if (s > score) { score = s; best = i; }
      });
      return score > 0 ? best : -1;
    };
    const open = () => {
      panel.hidden = false; btn.setAttribute('aria-expanded', 'true'); box.classList.add('on');
      if (!started) {
        started = true;
        add('bot', 'Hi! I can answer common questions about Raise at Home. Pick one below or type your own.');
        chips(faq.map((_, i) => i));
      }
      if (matchMedia('(min-width: 701px)').matches) form.q.focus();
    };
    const close = () => { panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); box.classList.remove('on'); btn.focus(); };
    btn.addEventListener('click', () => panel.hidden ? open() : close());
    document.getElementById('chat-x').addEventListener('click', close);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) close(); });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const q = form.q.value.trim();
      if (!q) return;
      form.q.value = '';
      log.querySelectorAll('.chips').forEach(c => c.remove());
      const i = find(q);
      if (i >= 0) { answer(i, q); return; }
      add('me', q);
      const link = waBase + '?text=' + encodeURIComponent('Hi RAH, I have a question: ' + q);
      add('bot', 'Good question! I don\'t have a ready answer for that. Our team will reply on WhatsApp: <a href="' + link + '" target="_blank" rel="noopener">send this question on WhatsApp</a>.');
      chips(faq.map((_, j) => j).slice(0, 6));
    });
  }
}
// Free resources: ask for parent details before the PDF download (remembered on this device)
{
  const dlg = document.getElementById('dl-dialog');
  if (dlg) {
    const form = document.getElementById('dl-form'), done = document.getElementById('dl-done');
    const go = document.getElementById('dl-go');
    let cur = null;
    const saved = () => { try { return JSON.parse(localStorage.getItem('rah-lead') || 'null'); } catch (e) { return null; } };
    for (const a of document.querySelectorAll('a.dl-gate')) {
      a.addEventListener('click', e => {
        const who = saved();
        if (who) {   // already shared details: log the download and let it go
          rahSend('Free resource downloaded: ' + a.dataset.title, Object.assign({}, who, { 'Lead type': 'Free resource download (returning)', 'Resource': a.dataset.title }));
          return;
        }
        e.preventDefault();
        cur = a;
        document.getElementById('dl-title').textContent = a.dataset.title;
        form.hidden = false; done.hidden = true;
        dlg.showModal();
      });
    }
    document.getElementById('dl-x').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    form.addEventListener('submit', e => {
      e.preventDefault();
      let ok = true;
      for (const el of form.querySelectorAll('[required]')) { const bad = !el.value.trim(); el.classList.toggle('bad', bad); if (bad) ok = false; }
      form.querySelector('.err').hidden = ok;
      if (!ok) return;
      const f = form.elements, v = n => f[n].value.trim();
      const who = { 'Name': v('name'), 'Phone': v('phone'), 'Email': v('email') || 'not given', 'Country and city': v('place') || '-', "Child's age": v('age'), 'Weekly tips': f.tips.checked ? 'Yes' : 'No' };
      if (!f.botcheck.checked) rahSend('Free resource download: ' + cur.dataset.title + ' (' + who.Name + ')', Object.assign({ 'Lead type': 'Free resource download', 'Resource': cur.dataset.title }, who));
      try { localStorage.setItem('rah-lead', JSON.stringify(who)); } catch (err) {}
      go.href = cur.href;
      form.hidden = true; done.hidden = false;
      go.click();   // start the download straight away; the button stays as a fallback
      go.focus();
    });
  }
}

// keep the header menu from overlapping: first show the login as an icon, then switch to the two-row menu
{
  const top = document.querySelector('.top'), inner = top && top.querySelector('.top-in');
  const nav = top && top.querySelector('.nav');
  const over = () => inner.scrollWidth > inner.clientWidth + 1 || (nav && nav.scrollWidth > nav.clientWidth + 1) || [...inner.children].some(el => el.getBoundingClientRect().right > inner.getBoundingClientRect().right + 1);
  const fit = () => {
    if (!inner || matchMedia('(max-width:1120px)').matches) { top && top.classList.remove('icon', 'tight'); return; }
    top.classList.remove('icon', 'tight');
    if (over()) top.classList.add('icon');
    if (over()) top.classList.add('tight');
  };
  fit(); addEventListener('resize', fit);
  if (document.fonts) document.fonts.ready.then(fit);
}

// close the Log in menu when clicking elsewhere or pressing Escape
{
  const d = document.querySelector('details.login');
  if (d) {
    document.addEventListener('click', e => { if (d.open && !d.contains(e.target)) d.open = false; });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && d.open) { d.open = false; d.querySelector('summary').focus(); } });
  }
}

// Careers: teacher application with resume -> Google Sheet web app (saves the resume to Drive, emails help@raiseathome.com)
{
  const form = document.getElementById('career-form');
  if (form) {
    const MAX = 5 * 1024 * 1024;
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const f = form.elements, err = form.querySelector('.err');
      let ok = true;
      for (const el of form.querySelectorAll('[required]')) {
        const bad = el.type === 'file' ? !el.files.length : !el.value.trim() || (el.type === 'email' && !/^\S+@\S+\.\S+$/.test(el.value.trim()));
        el.classList.toggle('bad', bad); if (bad) ok = false;
      }
      const file = f.resume.files[0];
      err.textContent = 'Please fill in the highlighted fields.';
      if (file && file.size > MAX) { ok = false; f.resume.classList.add('bad'); err.textContent = 'The resume is larger than 5 MB. Please attach a smaller file (a PDF works best).'; }
      err.hidden = ok; if (!ok) return;
      if (f.botcheck.checked) return;
      const v = n => f[n].value.trim();
      const fields = {
        'Name': v('name'), 'Email': v('email'), 'Phone': v('phone'), 'Message': v('message'),
        'Country': v('country'), 'State': v('state'), 'City': v('city'), 'Locality': v('locality'),
        'Convenient travel distance': v('travel'), 'Mode of teaching': v('mode'),
        'Device': /Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'mobile' : 'desktop',
        'Language': navigator.language || '', 'Submitted_from': 'Careers page'
      };
      const cfg = window.RAH_FORMS || {}, btn = form.querySelector('[type=submit]');
      if (!cfg.sheet) {
        // not connected yet: hand over to the applicant's email app
        const body = 'Raise at Home received a new message.\n\n' + Object.entries(fields).map(([k, x]) => k + '\n' + (x || '')).join('\n\n') + '\n\n(Please attach your resume to this email.)';
        location.href = 'mailto:help@raiseathome.com?subject=' + encodeURIComponent('Teacher application: ' + fields.Name) + '&body=' + encodeURIComponent(body);
        return;
      }
      btn.disabled = true; btn.textContent = 'Sending...';
      try {
        const data = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(file); });
        await fetch(cfg.sheet, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(Object.assign({ kind: 'career', subject: 'Teacher application: ' + fields.Name }, fields, { resume: { name: file.name, type: file.type, data } })) });
        form.hidden = true; document.getElementById('career-done').hidden = false;
        document.getElementById('career-done').scrollIntoView({ behavior: 'smooth', block: 'center' });
      } catch (x) {
        btn.disabled = false; btn.textContent = 'Submit application';
        err.textContent = 'Sorry, that did not go through. Please check your connection and try again, or email your resume to help@raiseathome.com.'; err.hidden = false;
      }
    });
  }
}

// home testimonials: a continuous gentle scroll (like the logo strips), arrows still work,
// pauses on hover, touch, focus or an open review; still for reduced-motion users
{
  const tr = document.getElementById('ttrack');
  const moving = tr && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (moving) {
    [...tr.children].forEach(c => { const k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); k.classList.add('clone'); tr.appendChild(k); });
    tr.style.scrollSnapType = 'none';
  }
  if (tr) tr.querySelectorAll('.tcard').forEach(c => {
    const q = c.querySelector('blockquote'), m = c.querySelector('.tc-more');
    if (q.scrollHeight > q.clientHeight + 2) { m.hidden = false; m.addEventListener('click', () => { const o = c.classList.toggle('open'); m.textContent = o ? 'Show less' : 'Read more'; }); }
  });
  let pos = tr ? tr.scrollLeft : 0, rest = 0;
  if (tr) document.querySelectorAll('.tarr').forEach(b => b.addEventListener('click', () => {
    const card = tr.querySelector('.tcard'); const step = card ? card.getBoundingClientRect().width + 20 : 300;
    rest = Date.now() + 1200;
    tr.scrollBy({ left: step * +b.dataset.dir, behavior: 'smooth' });
  }));
  if (moving) {
    let hold = false, seen = false, last = 0;
    const box = tr.closest('section') || tr;
    box.addEventListener('mouseenter', () => hold = true); box.addEventListener('mouseleave', () => hold = false);
    box.addEventListener('focusin', () => hold = true); box.addEventListener('focusout', () => hold = false);
    tr.addEventListener('touchstart', () => rest = Date.now() + 4000, { passive: true });
    tr.addEventListener('scroll', () => { if (Date.now() < rest || hold) pos = tr.scrollLeft; }, { passive: true });
    new IntersectionObserver(es => seen = es[0].isIntersecting, { threshold: .2 }).observe(tr);
    const tick = t => {
      const dt = last ? Math.min(t - last, 50) : 0; last = t;
      const half = tr.scrollWidth / 2;
      if (!hold && seen && !document.hidden && Date.now() >= rest && !tr.querySelector('.tcard.open')) {
        pos += dt * 0.035;              // about 35px a second
        if (pos >= half) pos -= half;
        tr.scrollLeft = pos;
      } else if (tr.scrollLeft >= half) { tr.scrollLeft -= half; pos = tr.scrollLeft; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}

// programs page: panels open like album pages when scrolled to, photos drift gently (parallax)
{
  const panels = document.querySelectorAll('.pt-split');
  if (panels.length && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.add('js-anim');
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .3 });
    panels.forEach(p => io.observe(p));
    const imgs = [...document.querySelectorAll('.pt-photo img')];
    let ticking = false;
    const drift = () => { ticking = false; const h = innerHeight;
      imgs.forEach(im => { const r = im.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > h) return;
        const t = ((r.top + r.height / 2) - h / 2) / h; im.style.transform = `scale(1.12) translateY(${(t * -6).toFixed(2)}%)`; }); };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(drift); } }, { passive: true });
    drift();
  }
}

// home: numbers count up from 0 when the strip scrolls into view
{
  const strip = document.querySelector('.numbers');
  if (strip) {
    const els = [...strip.querySelectorAll('[data-count]')];
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window);
    const run = () => { strip.classList.add('in'); if (still) return;
      const t0 = performance.now(), dur = 1800;
      const step = now => { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        els.forEach(el => { el.textContent = Math.round(+el.dataset.count * e).toLocaleString('en-IN'); });
        if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step); };
    if (still) run();
    else { els.forEach(el => el.textContent = '0');
      const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); run(); } }, { threshold: .35 });
      io.observe(strip); }
  }
}

/* Home hero photo gallery */
(function () {
  const g = document.querySelector('.hero-gal');
  if (!g) return;
  const imgs = g.querySelectorAll('.hg-track img'), dots = g.querySelectorAll('.hg-dots button');
  let i = 0, t = null;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function show(n) {
    imgs[i].classList.remove('on'); dots[i].classList.remove('on');
    i = (n + imgs.length) % imgs.length;
    imgs[i].loading = 'eager';
    imgs[i].classList.add('on'); dots[i].classList.add('on');
    imgs[(i + 1) % imgs.length].loading = 'eager';
  }
  function play() { if (!still) { clearInterval(t); t = setInterval(() => show(i + 1), 1500); } }
  function stop() { clearInterval(t); }
  dots.forEach((d, n) => d.addEventListener('click', () => { show(n); play(); }));
  g.querySelector('.hg-prev').addEventListener('click', () => { show(i - 1); play(); });
  g.querySelector('.hg-next').addEventListener('click', () => { show(i + 1); play(); });
  g.addEventListener('mouseenter', stop); g.addEventListener('mouseleave', play);
  let x = null;
  g.addEventListener('touchstart', e => { x = e.touches[0].clientX; }, { passive: true });
  g.addEventListener('touchend', e => { if (x === null) return; const d = e.changedTouches[0].clientX - x; if (Math.abs(d) > 40) { show(i + (d < 0 ? 1 : -1)); play(); } x = null; });
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : play());
  play();
})();

/* Books: look inside viewer */
document.querySelectorAll('.bv').forEach(function (v) {
  const main = v.querySelector('.bv-main img'), cap = v.querySelector('.bv-cap'), cnt = v.querySelector('.bv-count');
  const th = [...v.querySelectorAll('.bv-thumbs button')];
  let i = 0;
  function show(n) {
    th[i].classList.remove('on');
    i = (n + th.length) % th.length;
    th[i].classList.add('on');
    main.src = th[i].dataset.full;
    main.alt = cap.textContent = th[i].getAttribute('aria-label');
    cnt.textContent = (i + 1) + ' / ' + th.length;
    th[i].scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  th.forEach((b, n) => b.addEventListener('click', () => show(n)));
  v.querySelector('.hg-prev').addEventListener('click', () => show(i - 1));
  v.querySelector('.hg-next').addEventListener('click', () => show(i + 1));
  let x = null;
  main.addEventListener('touchstart', e => { x = e.touches[0].clientX; }, { passive: true });
  main.addEventListener('touchend', e => { if (x === null) return; const d = e.changedTouches[0].clientX - x; if (Math.abs(d) > 40) show(i + (d < 0 ? 1 : -1)); x = null; });
  main.addEventListener('click', () => {
    const z = document.createElement('div'); z.className = 'bv-zoom'; z.setAttribute('role', 'dialog'); z.setAttribute('aria-label', main.alt);
    const im = document.createElement('img'); im.src = main.src; im.alt = main.alt; z.appendChild(im);
    const close = () => { z.remove(); removeEventListener('keydown', key); };
    const key = e => { if (e.key === 'Escape') close(); };
    z.addEventListener('click', close); addEventListener('keydown', key); document.body.appendChild(z);
  });
});

/* Books: shipping details form, emailed to help@ before payment */
(function () {
  const form = document.getElementById('book-form');
  if (!form) return;
  const wrap = document.getElementById('book-order-wrap'), pay = document.getElementById('book-pay');
  const boxes = [...document.querySelectorAll('#book-pick input')], price = document.getElementById('book-price');
  const modes = [...document.querySelectorAll('input[name=bmode]')], pick = document.getElementById('book-pick');
  let lv = [1, 2, 3, 4, 5], amt = 2400;
  function calc() {
    const set = modes[0].checked;
    pick.hidden = set;
    lv = set ? [1, 2, 3, 4, 5] : boxes.filter(b => b.checked).map(b => +b.value);
    if (!set && lv.length === 5) { modes[0].checked = true; boxes.forEach(b => { b.checked = false; }); return calc(); }
    amt = set ? 2400 : lv.length * 500;
    price.querySelector('s').hidden = !set;
    price.querySelector('.bp-amt').textContent = lv.length >= 2 ? '\u20B9' + amt.toLocaleString('en-IN') : 'Tick at least 2 levels';
    price.querySelector('.bp-note').textContent = set ? 'Full set, free shipping in India' : lv.length >= 2 ? lv.length + ' books at \u20B9500 each' : 'Custom orders need a minimum of 2 books';
    document.getElementById('book-buy').disabled = lv.length < 2;
  }
  const reset = () => { calc(); if (!wrap.hidden) { pay.hidden = true; form.hidden = false; } };
  boxes.forEach(b => b.addEventListener('change', reset));
  modes.forEach(m => m.addEventListener('change', reset));
  calc();
  const what = () => lv.length === 5 ? 'Full set of 5 levels' : 'Level ' + lv.join(', ');
  document.getElementById('book-buy').addEventListener('click', () => {
    wrap.hidden = false; form.hidden = false; pay.hidden = true;
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  form.addEventListener('input', e => { if (e.target.value.trim()) e.target.classList.remove('bad'); });
  form.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    for (const el of form.querySelectorAll('[required]')) {
      const bad = !el.value.trim() || (el.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(el.value.trim()));
      el.classList.toggle('bad', bad);
      if (bad) ok = false;
    }
    form.querySelector('.err').hidden = ok;
    if (!ok) return;
    const v = n => form.elements[n].value.trim();
    const name = v('first') + ' ' + v('last');
    const addr = [v('address'), v('address2'), v('city'), v('state') + ' ' + v('pin'), v('country')].filter(Boolean).join(', ');
    if (!form.elements.botcheck.checked) {
      rahSend('New book order: ' + name, {
        'Lead type': 'Book order', 'Books': 'Creative Writing: ' + what(), 'Amount': 'Rs ' + amt.toLocaleString('en-IN'),
        'Name': name, 'Email': v('email'), 'Phone': v('phone'),
        'Address': v('address'), 'Apartment, suite': v('address2') || '-',
        'City': v('city'), 'State': v('state'), 'PIN code': v('pin'), 'Country': v('country'),
        'Note': v('note') || '-', 'Payment': /^\s*(india|bharat|in)\s*$/i.test(v('country')) ? 'Pending: customer was shown the UPI payment step' : 'Abroad: send the customer the total with shipping'
      });
    }
    const lines = ['Hi RAH, I have paid Rs ' + amt.toLocaleString('en-IN') + ' for Creative Writing books: ' + what() + '.', 'Name: ' + name, 'Phone: ' + v('phone'), 'Email: ' + v('email'), 'Ship to: ' + addr, v('note') ? 'Note: ' + v('note') : '', 'Payment screenshot attached.'].filter(Boolean);
    const abroad = !/^\s*(india|bharat|in)\s*$/i.test(v('country'));
    pay.querySelectorAll('.book-in').forEach(x => { x.hidden = abroad; });
    pay.querySelector('.book-abroad').hidden = !abroad;
    document.querySelectorAll('.book-payopt').forEach(o => { o.hidden = abroad || +o.dataset.amt !== amt; });
    if (abroad) lines[0] = 'Hi RAH, I would like to order Creative Writing books: ' + what() + ' (Rs ' + amt.toLocaleString('en-IN') + ' plus shipping to ' + v('country') + ').';
    if (abroad) lines[lines.length - 1] = 'Please share the total with shipping.';
    document.getElementById('book-wa-abroad').href = 'https://wa.me/' + document.querySelector('.book-wa').href.split('wa.me/')[1].split('?')[0] + '?text=' + encodeURIComponent(lines.join('\n'));
    document.getElementById('book-amt').textContent = '\u20B9' + amt.toLocaleString('en-IN');
    document.getElementById('book-what').textContent = lv.length === 5 ? 'the full set' : (lv.length > 1 ? 'Levels ' : 'Level ') + lv.join(', ');
    document.querySelectorAll('.book-wa').forEach(wa => { wa.href = wa.href.split('?')[0] + '?text=' + encodeURIComponent(lines.join('\n')); });
    form.hidden = true; pay.hidden = false;
    pay.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  document.getElementById('book-back').addEventListener('click', () => { pay.hidden = true; form.hidden = false; });
})();
/* Digital worksheets (Christmas, Festival of India): details emailed to help@ -> UPI pay -> WhatsApp screenshot */
[['xmas', 'Christmas Handwriting Worksheets', 500], ['fest', 'Festival of India Handwriting Sheets', 500]].forEach(function ([id, product, price]) {
  const form = document.getElementById(id + '-form');
  if (!form) return;
  const wrap = document.getElementById(id + '-order-wrap'), pay = document.getElementById(id + '-pay');
  document.getElementById(id + '-buy').addEventListener('click', () => {
    wrap.hidden = false; form.hidden = false; pay.hidden = true;
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  form.addEventListener('input', e => { if (e.target.value.trim()) e.target.classList.remove('bad'); });
  form.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    for (const el of form.querySelectorAll('[required]')) {
      const bad = !el.value.trim() || (el.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(el.value.trim()));
      el.classList.toggle('bad', bad);
      if (bad) ok = false;
    }
    form.querySelector('.err').hidden = ok;
    if (!ok) return;
    const v = n => form.elements[n].value.trim();
    const abroad = !/^\s*(india|bharat|in)\s*$/i.test(v('country'));
    if (!form.elements.botcheck.checked) rahSend('New worksheet order: ' + v('name'), {
      'Lead type': 'Worksheet order', 'Product': product + ' (PDF)', 'Amount': 'Rs ' + price,
      'Name': v('name'), 'Email': v('email'), 'Phone': v('phone'), 'Country': v('country'),
      'Payment': abroad ? 'Abroad: send the customer another way to pay' : 'Pending: customer was shown the UPI payment step'
    });
    const lines = [abroad ? 'Hi RAH, I would like to buy the ' + product + ' (Rs ' + price + '). I am in ' + v('country') + '.' : 'Hi RAH, I have paid Rs ' + price + ' for the ' + product + '.',
      'Name: ' + v('name'), 'Phone: ' + v('phone'), 'Email: ' + v('email'), abroad ? 'How can I pay?' : 'Payment screenshot attached.'];
    pay.querySelector('.xmas-in').hidden = abroad;
    pay.querySelector('.xmas-abroad').hidden = !abroad;
    const wa = pay.querySelector('.xmas-wa');
    wa.href = wa.href.split('?')[0] + '?text=' + encodeURIComponent(lines.join('\n'));
    document.getElementById(id + '-wa-abroad').href = wa.href;
    form.hidden = true; pay.hidden = false;
    pay.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  document.getElementById(id + '-back').addEventListener('click', () => { pay.hidden = true; form.hidden = false; });
});
// counselling session booking: details -> email help@ -> UPI pay -> WhatsApp
{
  const form = document.getElementById('couns-form');
  if (form) {
    const pay = document.getElementById('couns-pay');
    const f = form.elements;
    document.querySelectorAll('a[data-sess]').forEach(a => a.addEventListener('click', () => { f.session.value = a.dataset.sess; pay.hidden = true; form.hidden = false; }));
    form.addEventListener('input', e => { if (e.target.classList) e.target.classList.remove('bad'); });
    form.addEventListener('submit', e => {
      e.preventDefault();
      let ok = true;
      for (const el of form.querySelectorAll('[required]')) { const bad = !el.value.trim(); el.classList.toggle('bad', bad); if (bad) ok = false; }
      form.querySelector('.err').hidden = ok;
      if (!ok) return;
      const v = n => f[n].value.trim();
      const sessName = f.session.options[f.session.selectedIndex].text;
      if (!f.botcheck.checked) rahSend('New counselling booking: ' + v('name'), {
        'Lead type': 'Counselling session',
        'Session': sessName,
        'Name': v('name'),
        'Phone': v('phone'),
        'Email': v('email') || 'not given',
        'Country and city': v('place'),
        "Child's age": v('age'),
        'Preferred times': v('when') || '-',
        'Support needed': v('concern')
      });
      const lines = ['Hi RAH, I would like to book: ' + sessName, 'Parent: ' + v('name'), 'Phone: ' + v('phone'), v('email') ? 'Email: ' + v('email') : '',
        'Location: ' + v('place'), "Child's age: " + v('age'), v('when') ? 'Preferred times: ' + v('when') : '', 'Payment screenshot attached.'].filter(Boolean);
      pay.querySelectorAll('.c-pay').forEach(d => { d.hidden = d.dataset.sess !== f.session.value; });
      const wa = pay.querySelector(`.c-pay[data-sess="${f.session.value}"] .c-wa`);
      if (wa) wa.href = wa.href.split('?')[0] + '?text=' + encodeURIComponent(lines.join('\n'));
      form.hidden = true; pay.hidden = false;
      pay.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    document.getElementById('couns-back').addEventListener('click', () => { pay.hidden = true; form.hidden = false; });
  }
}
// event booking: details -> email help@ (subject "Event requests") -> thank you + WhatsApp
{
  const form = document.getElementById('event-form');
  if (form) {
    const done = document.getElementById('event-done');
    const f = form.elements;
    const otherBox = form.querySelector('.ev-other');
    const isOther = () => f.etype.value.startsWith('Other');
    f.etype.addEventListener('change', () => { otherBox.hidden = !isOther(); f.other.required = isOther(); if (isOther()) f.other.focus(); });
    form.addEventListener('input', e => { if (e.target.classList) e.target.classList.remove('bad'); });
    form.addEventListener('submit', e => {
      e.preventDefault();
      let ok = true;
      for (const el of form.querySelectorAll('[required]')) {
        const bad = !el.value.trim() || (el.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(el.value.trim()));
        el.classList.toggle('bad', bad); if (bad) ok = false;
      }
      form.querySelector('.err').hidden = ok;
      if (!ok) return;
      const v = n => f[n].value.trim();
      const type = isOther() ? 'Other: ' + v('other') : v('etype');
      const details = {
        'Lead type': 'Event booking',
        'Name': v('name'),
        'Phone': v('phone'),
        'Email': v('email'),
        'Type of event': type,
        'Name of institute': v('institute') || 'not given',
        'Country': v('country'),
        'City': v('city'),
        'Address': v('address'),
        'Event size': v('size')
      };
      if (!f.botcheck.checked) rahSend('Event requests', details);
      const lines = ['Hi RAH, I would like to book an event.'].concat(Object.keys(details).slice(1).map(k => k + ': ' + details[k]));
      const wa = document.getElementById('event-wa');
      wa.href = wa.href.split('?')[0] + '?text=' + encodeURIComponent(lines.join('\n'));
      form.hidden = true; done.hidden = false;
      done.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    document.getElementById('event-back').addEventListener('click', () => { form.reset(); otherBox.hidden = true; f.other.required = false; done.hidden = true; form.hidden = false; });
  }
}

// ---------- app mode: pages opened from the parent app (/app/) look like the app ----------
if (document.documentElement.classList.contains('in-app')) {
  const page = location.pathname.split('/').pop() || 'index.html';
  const TITLES = { 'my-classes.html': 'My Classes', 'book-demo.html': 'Book a Class', 'resources.html': 'Resources', 'parent-corner.html': 'Parent Corner', 'programs.html': 'Our programs', 'books-events.html': 'Books and events', 'counselling.html': 'Counselling', 'terms.html': 'Terms for parents', 'refunds.html': 'Refund policy', 'privacy.html': 'Privacy', 'about.html': 'Our philosophy', 'careers.html': 'Careers' };
  const TAB = { 'my-classes.html': 'classes', 'resources.html': 'resources', 'parent-corner.html': 'resources', 'programs.html': 'resources', 'books-events.html': 'resources', 'counselling.html': 'resources' };
  const title = TITLES[page] || (page.startsWith('pc-') ? 'Parent Corner' : (document.title.split('|')[0].split(':')[0].trim() || 'Raise at Home'));
  const ico = d => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const bar = document.createElement('header');
  bar.className = 'app-bar';
  bar.innerHTML = `<button type="button" class="app-back" aria-label="Back">${ico('<path d="m15 18-6-6 6-6"/>')}</button><b>${title}</b><a class="app-home" href="app/#home" aria-label="App home">${ico('<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>')}</a>`;
  bar.querySelector('.app-back').onclick = () => { if (history.length > 1 && document.referrer.startsWith(location.origin)) history.back(); else location.href = 'app/#home'; };
  document.body.prepend(bar);
  const tabs = [['home', 'Home', '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>'], ['classes', 'Classes', '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>'], ['resources', 'Resources', '<path d="M12 7v14M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>'], ['profile', 'Profile', '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>']];
  const nav = document.createElement('nav');
  nav.className = 'app-tabs'; nav.setAttribute('aria-label', 'App');
  nav.innerHTML = tabs.map(([k, t, d]) => `<a href="app/#${k}"${TAB[page] === k ? ' class="on"' : ''}>${ico(d)}<span>${t}</span></a>`).join('');
  document.body.append(nav);
}
