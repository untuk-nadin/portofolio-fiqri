(function () {
  const ok = (u) => /^(https:\/\/|mailto:|\/api\/img\?id=)/.test(u || '');
  const okCv = (u) => /^\/api\/cv\?id=[a-f0-9]{16}$/.test(u || '');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const reduce = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const L = (v) => (Array.isArray(v) ? v : []);
  function h(t, a, ...k) {
    const e = document.createElement(t);
    for (const x in a || {}) { const v = a[x]; if (v == null) continue; x === 'class' ? (e.className = v) : e.setAttribute(x, v); }
    k.flat(9).forEach((c) => { if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c)); });
    return e;
  }
  window.normContent = function (d) {
    const o = Object.assign({ name: '', tagline: '', badge: '', status: '', location: '', photo: '', intro: '', about: '', goal: '', email: '', phone: '', cv: '', cvName: '' }, d || {});
    ['facts', 'education', 'achievements', 'activities', 'skills', 'gallery', 'links'].forEach((k) => (o[k] = L(o[k])));
    return o;
  };
  const rv = (n, i) => { n.classList.add('rv'); if (i) n.setAttribute('style', '--d:' + Math.min(i, 8) * 0.09 + 's'); return n; };
  const fi = (n, d) => { n.classList.add('fi'); n.setAttribute('style', '--d:' + d + 's'); return n; };

  function lightbox(list, start) {
    let i = start;
    const img = h('img', { alt: '' }), cap = h('p', {});
    const nb = (c, lbl, d) => { const b = h('button', { class: 'lbn ' + c, type: 'button', 'aria-label': lbl }, d > 0 ? '›' : '‹'); b.addEventListener('click', (e) => { e.stopPropagation(); go(d); }); return b; };
    const lb = h('div', { class: 'lb' }, h('div', {}, img, cap), list.length > 1 ? nb('p', 'Sebelumnya', -1) : null, list.length > 1 ? nb('n', 'Berikutnya', 1) : null);
    const show = () => { img.src = list[i].url; img.alt = list[i].caption || ''; cap.textContent = list[i].caption || ''; };
    const go = (d) => { i = (i + d + list.length) % list.length; show(); };
    const off = () => { lb.remove(); document.removeEventListener('keydown', key); };
    const key = (e) => { if (e.key === 'Escape') off(); else if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1); };
    lb.addEventListener('click', off); document.addEventListener('keydown', key); show(); document.body.append(lb);
  }

  function countUp(el) {
    const m = /^(\D*)(\d+(?:[.,]\d+)?)(\D*)$/.exec(el.dataset.v || '');
    if (!m || reduce()) return;
    const num = parseFloat(m[2].replace(',', '.')), dec = (m[2].split(/[.,]/)[1] || '').length, comma = m[2].includes(',');
    const t0 = performance.now();
    (function f(n) {
      const p = Math.min(1, (n - t0) / 1300), e = 1 - Math.pow(1 - p, 3);
      let s = (num * e).toFixed(dec); if (comma) s = s.replace('.', ',');
      el.textContent = m[1] + s + m[3];
      if (p < 1) requestAnimationFrame(f);
    })(t0);
  }

  function ring(text) {
    let t = String(text || '').toUpperCase().slice(0, 30), s = t + ' · ';
    while (s.length < 26) s += t + ' · ';
    const w = document.createElement('div'); w.className = 'rb';
    w.innerHTML = '<svg viewBox="0 0 120 120" aria-hidden="true"><defs><path id="rg" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0"/></defs><circle cx="60" cy="60" r="58"/><text><textPath href="#rg" textLength="284" lengthAdjust="spacing">' + esc(s) + '</textPath></text></svg>';
    return w;
  }

  function marquee(items, cls) {
    const reps = Math.ceil(10 / items.length);
    const seq = () => Array.from({ length: reps }, () => items).flat().map((s) => h('span', {}, s));
    return h('div', { class: 'mq ' + cls }, h('div', { class: 'mt' }, h('div', { class: 'mh' }, seq()), h('div', { class: 'mh dup', 'aria-hidden': 'true' }, seq())));
  }

  function bindScroll(r) {
    if (window._pfScroll) { window.removeEventListener('scroll', window._pfScroll); window.removeEventListener('resize', window._pfScroll); }
    const bar = r.querySelector('.prog'), links = [...r.querySelectorAll('.nav ul a')];
    const secs = links.map((a) => document.getElementById(a.getAttribute('href').slice(1))), tls = [...r.querySelectorAll('.tl')];
    let tick = false;
    const run = () => {
      tick = false;
      const hgt = document.documentElement.scrollHeight - innerHeight;
      if (bar) bar.style.transform = 'scaleX(' + (hgt > 0 ? Math.min(1, scrollY / hgt) : 0) + ')';
      let cur = -1; secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= 140) cur = i; });
      links.forEach((a, i) => a.classList.toggle('on', i === cur));
      tls.forEach((t) => { const b = t.getBoundingClientRect(); t.style.setProperty('--p', Math.max(0, Math.min(1, (innerHeight * 0.6 - b.top) / b.height))); });
    };
    window._pfScroll = () => { if (!tick) { tick = true; requestAnimationFrame(run); } };
    window.addEventListener('scroll', window._pfScroll, { passive: true });
    window.addEventListener('resize', window._pfScroll);
    run();
  }

  window.renderSite = function (raw, r) {
    const d = normContent(raw);
    r.replaceChildren();
    document.title = (d.name || 'Portofolio') + ' — Portofolio';
    const words = d.name.trim().split(/\s+/).filter(Boolean);
    const first = words[0] || '', rest = words.slice(1).join(' ');
    const initials = words.slice(0, 2).map((w) => w[0]).join('').toUpperCase();
    const gal = d.gallery.filter((g) => ok(g.url));

    const defs = [];
    if (d.about || d.goal) defs.push(['tentang', 'Tentang saya', 's-ivory', h('div', { class: 'ab' },
      rv(h('div', {}, d.about.split(/\n\n+/).filter(Boolean).map((t) => h('p', {}, t)))),
      d.goal ? rv(h('div', { class: 'gl' }, h('small', {}, 'Cita-cita'), h('p', {}, d.goal)), 2) : null)]);
    if (d.education.length) defs.push(['pendidikan', 'Riwayat pendidikan', 's-wine', h('ol', { class: 'tl' }, d.education.map((p, i) => rv(h('li', {},
      h('span', { class: 'y' }, p.year), h('h3', {}, p.school), p.degree ? h('p', { class: 'd' }, p.degree) : null, p.desc ? h('p', { class: 'x' }, p.desc) : null), i)))]);
    if (d.achievements.length) defs.push(['prestasi', 'Prestasi', 's-sand', h('ul', { class: 'ag' }, d.achievements.map((p, i) => rv(h('li', {},
      h('span', { class: 'y' }, p.year), h('h3', {}, p.title), p.desc ? h('p', {}, p.desc) : null), i)))]);
    if (d.activities.length) defs.push(['kegiatan', 'Organisasi & kegiatan', 's-ivory', h('ul', { class: 'ac' }, d.activities.map((p, i) => rv(h('li', {},
      h('div', {}, h('h3', {}, p.title), p.role ? h('p', { class: 'r' }, p.role) : null, p.desc ? h('p', { class: 'x' }, p.desc) : null),
      h('span', { class: 'y' }, p.year)), i)))]);
    if (d.skills.length) defs.push(['keahlian', 'Keahlian', 's-sand', h('div', { class: 'mqs' }, marquee(d.skills, 'a'), marquee(d.skills.slice().reverse(), 'b')), true]);
    if (gal.length) defs.push(['galeri', 'Galeri', 's-ivory', h('div', { class: 'gg' }, gal.map((g, i) => {
      const f = rv(h('figure', {}, h('img', { src: g.url, alt: g.caption || 'Foto galeri', loading: 'lazy' }), g.caption ? h('figcaption', {}, g.caption) : null), i % 4);
      f.addEventListener('click', () => lightbox(gal, i)); return f; }))]);

    const secs = defs.map(([id, label, cls, body, bleed], i) => {
      const head = rv(h('div', { class: 'sh' }, h('span', { class: 'n' }, String(i + 1).padStart(2, '0')), h('h2', {}, label)));
      return h('section', { id, class: cls + (bleed ? ' bl' : '') }, bleed ? [h('div', { class: 'wrap' }, head), body] : h('div', { class: 'wrap' }, head, body));
    });

    const digits = d.phone.replace(/\D/g, '').replace(/^0/, '62');
    const nav = defs.map(([id, label]) => [id, label === 'Riwayat pendidikan' ? 'Pendidikan' : label.split(' ')[0]]).concat([['kontak', 'Kontak']]);
    const tg = h('button', { class: 'tg', type: 'button', 'aria-label': 'Ganti tema terang atau gelap' }, '◐');
    tg.addEventListener('click', () => {
      const el = document.documentElement, cur = el.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'), nx = cur === 'dark' ? 'light' : 'dark';
      el.dataset.theme = nx; try { localStorage.setItem('pf_theme', nx); } catch (e) {}
    });
    const cy = h('span', { class: 'cy' }, d.skills[0] || '');

    const hero = h('div', { class: 'hero' },
      h('div', {},
        d.badge ? fi(h('p', { class: 'bdg' }, d.badge), 0) : null,
        h('h1', {}, h('span', { class: 'ln' }, h('span', { style: '--d:.15s' }, first)), rest ? h('em', { class: 'ln' }, h('span', { style: '--d:.3s' }, rest)) : null),
        d.tagline ? fi(h('p', { class: 'tag' }, d.tagline), 0.55) : null,
        d.intro ? fi(h('p', { class: 'intro' }, d.intro), 0.65) : null,
        d.skills.length ? fi(h('p', { class: 'now' }, h('small', {}, 'Sedang mengasah'), cy), 0.75) : null,
        d.status ? fi(h('p', { class: 'st' }, d.status), 0.85) : null,
        fi(h('div', { class: 'cta' }, defs.length ? h('a', { class: 'b f', href: '#' + defs[0][0] }, 'Kenali saya') : null, h('a', { class: 'b', href: '#kontak' }, 'Hubungi saya'),
          okCv(d.cv) ? h('a', { class: 'b', href: d.cv, download: '' }, 'Unduh CV ↓') : null), 0.95)),
      fi(h('div', { class: 'pw' }, h('div', { class: 'pt' }, h('div', { class: 'fr' }, ok(d.photo) ? h('img', { src: d.photo, alt: 'Foto ' + d.name }) : h('div', { class: 'mo' }, initials)), d.badge ? ring(d.badge) : null)), 0.35));

    r.append(
      h('nav', { class: 'nav' }, h('div', { class: 'in' }, h('a', { class: 'brand', href: '#atas' }, d.name),
        h('ul', {}, nav.map(([id, l]) => h('li', {}, h('a', { href: '#' + id }, l)))), tg), h('div', { class: 'prog' })),
      h('header', { id: 'atas', class: 's-ivory' }, h('div', { class: 'wrap' }, hero,
        d.facts.length ? h('div', { class: 'facts' }, d.facts.map((f, i) => rv(h('div', {}, h('b', { 'data-v': f.value }, f.value), h('span', {}, f.label)), i + 1))) : null)),
      ...secs,
      h('section', { id: 'kontak', class: 's-night ct' }, h('div', { class: 'wrap' },
        rv(h('div', {}, h('h2', {}, 'Mari berkenalan.'),
          d.email ? h('a', { class: 'm', href: 'mailto:' + d.email }, d.email) : null,
          digits ? h('p', { class: 'ph' }, 'WhatsApp: ', h('a', { href: 'https://wa.me/' + digits, target: '_blank', rel: 'noopener' }, d.phone)) : null,
          d.location ? h('p', { class: 'lc' }, d.location) : null,
          h('div', { class: 'lk' }, okCv(d.cv) ? h('a', { href: d.cv, download: '' }, 'Unduh CV (PDF) ↓') : null,
            d.links.filter((l) => ok(l.url)).map((l) => h('a', { href: l.url, target: '_blank', rel: 'noopener' }, l.label + ' ↗'))))),
        h('div', { class: 'ft' }, h('span', {}, '© ' + new Date().getFullYear() + ' ' + d.name), h('a', { href: '#atas' }, 'Kembali ke atas ↑')))));

    // gerak
    const items = r.querySelectorAll('.rv');
    const fire = (el) => { el.classList.add('in'); el.querySelectorAll('[data-v]').forEach(countUp); };
    if (!('IntersectionObserver' in window)) items.forEach(fire);
    else {
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { fire(e.target); io.unobserve(e.target); } }), { threshold: 0.12 });
      items.forEach((n) => io.observe(n));
    }
    bindScroll(r);
    clearInterval(window._pfCy);
    if (d.skills.length > 1 && !reduce()) {
      let k = 0;
      window._pfCy = setInterval(() => { cy.classList.add('out'); setTimeout(() => { k = (k + 1) % d.skills.length; cy.textContent = d.skills[k]; cy.classList.remove('out'); }, 380); }, 2600);
    }
    const he = r.querySelector('.hero');
    if (he && !reduce() && window.matchMedia('(hover: hover)').matches) he.addEventListener('pointermove', (e) => {
      const b = he.getBoundingClientRect();
      he.style.setProperty('--mx', ((e.clientX - b.left) / b.width - 0.5).toFixed(3)); he.style.setProperty('--my', ((e.clientY - b.top) / b.height - 0.5).toFixed(3));
    });
  };
  window.h = h;
})();
