{
  const form = document.getElementById('demo-form');
  if (form) {
    const pay = document.getElementById('demo-pay');
    const area = form.querySelector('.area');
    const sel = form.elements.program;
    // pre-select a program from the link, e.g. book-demo.html#storytelling
    const k = location.hash.slice(1);
    if (k) for (const o of sel.options) if (o.dataset.k === k) sel.value = o.value;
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
      // email a copy of the enquiry (Formspree), so no lead is lost if WhatsApp isn't sent
      const ep = form.dataset.endpoint;
      if (ep && !f._gotcha.value) {
        const data = { _subject: 'Demo enquiry: ' + f.name.value.trim() };
        for (const n of ['name', 'phone', 'email', 'place', 'age', 'program', 'mode', 'area', 'note']) data[n] = f[n].value.trim();
        if (data.email) data._replyto = data.email;
        fetch(ep, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) }).catch(() => {});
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
