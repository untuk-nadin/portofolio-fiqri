(function () {
  const ok = (u) => /^(https:\/\/|mailto:|\/api\/img\?id=)/.test(u || '');
  function h(t, a, ...k) {
    const e = document.createElement(t);
    for (const x in a || {}) { const v = a[x]; if (v == null) continue; x === 'class' ? (e.className = v) : e.setAttribute(x, v); }
    k.flat(9).forEach((c) => { if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c)); });
    return e;
  }
  const okCv = (u) => /^\/api\/cv\?id=[a-f0-9]{16}$/.test(u || '');
  const L = (v) => (Array.isArray(v) ? v : []);
  window.normContent = function (d) {
    const o = Object.assign({ name: '', tagline: '', badge: '', status: '', location: '', photo: '', intro: '', about: '', goal: '', email: '', phone: '', cv: '', cvName: '' }, d || {});
    ['facts', 'education', 'achievements', 'activities', 'skills', 'gallery', 'links'].forEach((k) => (o[k] = L(o[k])));
    return o;
  };
  function lightbox(src, cap) {
    const lb = h('div', { class: 'lb' }, h('div', {}, h('img', { src, alt: cap || '' }), cap ? h('p', {}, cap) : null));
    const off = () => { lb.remove(); document.removeEventListener('keydown', key); };
    const key = (e) => e.key === 'Escape' && off();
    lb.addEventListener('click', off); document.addEventListener('keydown', key); document.body.append(lb);
  }
  window.renderSite = function (raw, r) {
    const d = normContent(raw);
    r.replaceChildren();
    document.title = (d.name || 'Portofolio') + ' — Portofolio';
    const words = d.name.trim().split(/\s+/).filter(Boolean);
    const first = words[0] || '', rest = words.slice(1).join(' ');
    const initials = words.slice(0, 2).map((w) => w[0]).join('').toUpperCase();
    const rv = (n) => { n.classList.add('rv'); return n; };

    const defs = [];
    if (d.about || d.goal) defs.push(['tentang', 'Tentang saya', 's-ivory', h('div', { class: 'ab' },
      h('div', {}, d.about.split(/\n\n+/).filter(Boolean).map((t) => h('p', {}, t))),
      d.goal ? h('div', { class: 'gl' }, h('small', {}, 'Cita-cita'), h('p', {}, d.goal)) : null)]);
    if (d.education.length) defs.push(['pendidikan', 'Riwayat pendidikan', 's-wine', h('ol', { class: 'tl' }, d.education.map((p) => h('li', {},
      h('span', { class: 'y' }, p.year), h('h3', {}, p.school), p.degree ? h('p', { class: 'd' }, p.degree) : null, p.desc ? h('p', { class: 'x' }, p.desc) : null)))]);
    if (d.achievements.length) defs.push(['prestasi', 'Prestasi', 's-sand', h('ul', { class: 'ag' }, d.achievements.map((p) => h('li', {},
      h('span', { class: 'y' }, p.year), h('h3', {}, p.title), p.desc ? h('p', {}, p.desc) : null)))]);
    if (d.activities.length) defs.push(['kegiatan', 'Organisasi & kegiatan', 's-ivory', h('ul', { class: 'ac' }, d.activities.map((p) => h('li', {},
      h('div', {}, h('h3', {}, p.title), p.role ? h('p', { class: 'r' }, p.role) : null, p.desc ? h('p', { class: 'x' }, p.desc) : null),
      h('span', { class: 'y' }, p.year))))]);
    if (d.skills.length) defs.push(['keahlian', 'Keahlian', 's-sand', h('p', { class: 'sk' }, d.skills.map((s) => h('span', {}, s)))]);
    if (d.gallery.length) defs.push(['galeri', 'Galeri', 's-ivory', h('div', { class: 'gg' }, d.gallery.filter((g) => ok(g.url)).map((g) => {
      const f = h('figure', {}, h('img', { src: g.url, alt: g.caption || 'Foto galeri', loading: 'lazy' }), g.caption ? h('figcaption', {}, g.caption) : null);
      f.addEventListener('click', () => lightbox(g.url, g.caption)); return f; }))]);

    const secs = defs.map(([id, label, cls, body], i) => h('section', { id, class: cls }, h('div', { class: 'wrap' },
      rv(h('div', { class: 'sh' }, h('span', { class: 'n' }, String(i + 1).padStart(2, '0')), h('h2', {}, label))), rv(body))));

    const digits = d.phone.replace(/\D/g, '').replace(/^0/, '62');
    const nav = defs.map(([id, label]) => [id, label.split(' ')[0] === 'Riwayat' ? 'Pendidikan' : label.split(' ')[0]]);
    r.append(
      h('nav', { class: 'nav' }, h('div', { class: 'in' }, h('a', { class: 'brand', href: '#atas' }, d.name),
        h('ul', {}, nav.concat([['kontak', 'Kontak']]).map(([id, l]) => h('li', {}, h('a', { href: '#' + id }, l)))))),
      h('header', { id: 'atas', class: 's-ivory' }, h('div', { class: 'wrap' },
        h('div', { class: 'hero' },
          h('div', {},
            d.badge ? h('p', { class: 'bdg' }, d.badge) : null,
            h('h1', {}, first, rest ? h('em', {}, rest) : null),
            d.tagline ? h('p', { class: 'tag' }, d.tagline) : null,
            d.intro ? h('p', { class: 'intro' }, d.intro) : null,
            d.status ? h('p', { class: 'st' }, d.status) : null,
            h('div', { class: 'cta' }, defs.length ? h('a', { class: 'b f', href: '#' + defs[0][0] }, 'Kenali saya') : null, h('a', { class: 'b', href: '#kontak' }, 'Hubungi saya'), okCv(d.cv) ? h('a', { class: 'b', href: d.cv, download: '' }, 'Unduh CV ↓') : null)),
          h('div', { class: 'pt' }, h('div', { class: 'fr' }, ok(d.photo) ? h('img', { src: d.photo, alt: 'Foto ' + d.name }) : h('div', { class: 'mo' }, initials)))),
        d.facts.length ? h('div', { class: 'facts' }, d.facts.map((f) => h('div', {}, h('b', {}, f.value), h('span', {}, f.label)))) : null)),
      ...secs,
      h('section', { id: 'kontak', class: 's-night ct' }, h('div', { class: 'wrap' },
        rv(h('div', {}, h('h2', {}, 'Mari berkenalan.'),
          d.email ? h('a', { class: 'm', href: 'mailto:' + d.email }, d.email) : null,
          digits ? h('p', { class: 'ph' }, 'WhatsApp: ', h('a', { href: 'https://wa.me/' + digits, target: '_blank', rel: 'noopener' }, d.phone)) : null,
          d.location ? h('p', { class: 'lc' }, d.location) : null,
          h('div', { class: 'lk' }, okCv(d.cv) ? h('a', { href: d.cv, download: '' }, 'Unduh CV (PDF) ↓') : null, d.links.filter((l) => ok(l.url)).map((l) => h('a', { href: l.url, target: '_blank', rel: 'noopener' }, l.label + ' ↗'))))),
        h('div', { class: 'ft' }, '© ' + new Date().getFullYear() + ' ' + d.name))));

    const items = r.querySelectorAll('.rv');
    if (!('IntersectionObserver' in window)) return items.forEach((n) => n.classList.add('in'));
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.1 });
    items.forEach((n) => io.observe(n));
  };
  window.h = h;
})();
