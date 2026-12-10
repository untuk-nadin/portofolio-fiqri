(function () {
  const ok = (u) => /^(https:\/\/|mailto:)/.test(u || '');
  function h(t, a, ...k) {
    const e = document.createElement(t);
    for (const x in a || {}) { const v = a[x]; if (v == null) continue; x === 'class' ? (e.className = v) : e.setAttribute(x, v); }
    k.flat(9).forEach((c) => { if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c))});
    return e;
  }
  window.renderSite = function (d, r) {
    r.replaceChildren();
    document.title = d.name + ' — Portofolio';
    const edu = (d.education || []).map((p) => h('li', {},
      h('span', { class: 'yr' }, p.year),
      h('div', {},
        h('h3', { class: 'sc' }, p.school),
        p.degree ? h('p', { class: 'dg' }, p.degree) : null,
        p.desc ? h('p', { class: 'pd' }, p.desc) : null)));
    r.append(
      h('header', { class: 'top' }, h('span', {}, d.name), h('span', {}, 'Portofolio')),
      h('main', {},
        h('div', { class: 'hero' },
          h('h1', {}, d.name, h('span', { class: 'dot' }, '.')),
          h('div', { class: 'low' },
            h('span', { class: 'stk' + (d.available ? '' : ' off') }, d.available ? 'Menerima proyek baru' : 'Sedang penuh'),
            h('div', {}, h('p', { class: 'intro' }, d.intro), h('p', { class: 'meta' }, d.role + ' / ' + d.location)))),
        h('section', { class: 'two m1' }, h('h2', {}, 'Tentang'), h('div', {}, d.about.split(/\n\n+/).map((t) => h('p', {}, t)))),
        h('section', { class: 'm3' }, h('h2', {}, 'Riwayat pendidikan', h('small', {}, String(edu.length).padStart(2, '0'))), h('ol', { class: 'elist' }, edu)),
        h('section', { class: 'two m2' }, h('h2', {}, 'Keahlian'), h('div', { class: 'sk' }, d.skills.map((s) => h('span', {}, s)))),
        h('section', { class: 'ct m2' }, h('h2', {}, 'Kontak'), h('a', { class: 'mail', href: 'mailto:' + d.email }, d.email),
          h('div', { class: 'lk' }, d.links.filter((l) => ok(l.url)).map((l) => h('a', { href: l.url, target: '_blank', rel: 'noopener' }, l.label + ' ↗'))))),
      h('footer', {}, '© ' + new Date().getFullYear() + ' ' + d.name));
  };
  window.h = h;
})();
