(function () {
  const root = document.getElementById('admin');
  const api = (m, p, b) => fetch(p, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined, credentials: 'same-origin' });
  const B = (t, fn, c) => h('button', { class: 'bt' + (c ? ' ' + c : ''), type: 'button' }, t);
  const btn = (t, fn, c) => { const b = B(t, fn, c); b.addEventListener('click', fn); return b; };

  function login() {
    const pw = h('input', { type: 'password', autocomplete: 'current-password' }), msg = h('p', { class: 'msg' });
    const go = async () => {
      msg.textContent = 'Memeriksa…';
      const r = await api('POST', '/api/auth', { password: pw.value });
      if (r.ok) return start();
      msg.textContent = ((await r.json().catch(() => ({}))).error) || 'Gagal masuk.';
    };
    pw.addEventListener('keydown', (e) => e.key === 'Enter' && go());
    root.replaceChildren(h('h1', {}, 'Admin'), h('label', {}, 'Password', pw), btn('Masuk', go, 'pri'), msg);
    pw.focus();
  }

  async function start() {
    const a = await api('GET', '/api/auth').then((r) => r.json()).catch(() => ({}));
    if (!a.ok) return login();
    const d = await api('GET', '/api/content').then((r) => r.json());
    editor(d);
  }

  function editor(draft) {
    draft.education = draft.education || []; delete draft.projects;
    const msg = h('p', { class: 'msg' });
    const F = (label, get, set, ta) => {
      const el = ta ? h('textarea', { rows: 4 }) : h('input', { type: 'text' });
      el.value = get(); el.addEventListener('input', () => set(el.value));
      return h('label', {}, label, el);
    };
    const mv = (arr, i, j) => { if (j < 0 || j >= arr.length) return; [arr[i], arr[j]] = [arr[j], arr[i]]; build(); };
    async function save() {
      msg.textContent = 'Menyimpan…';
      const r = await api('PUT', '/api/content', draft);
      msg.textContent = r.ok ? 'Tersimpan. Situs sudah diperbarui.' : ((await r.json().catch(() => ({}))).error || 'Gagal menyimpan.');
      if (r.status === 401) login();
    }
    function build() {
      const y = window.scrollY;
      root.replaceChildren(
        h('div', { class: 'head' }, h('h1', {}, 'Edit isi'), h('div', {},
          h('a', { class: 'bt', href: '/', target: '_blank' }, 'Lihat situs ↗'),
          btn('Keluar', async () => { await api('DELETE', '/api/auth'); login(); }))),
        h('h3', {}, 'Profil'),
        F('Nama', () => draft.name, (v) => (draft.name = v)),
        F('Peran', () => draft.role, (v) => (draft.role = v)),
        F('Lokasi', () => draft.location, (v) => (draft.location = v)),
        F('Kalimat pembuka', () => draft.intro, (v) => (draft.intro = v), 1),
        (() => { const c = h('input', { type: 'checkbox' }); c.checked = !!draft.available; c.addEventListener('change', () => (draft.available = c.checked)); return h('label', {}, c, ' Menerima proyek baru'); })(),
        h('h3', {}, 'Tentang'),
        F('Teks (paragraf dipisah baris kosong)', () => draft.about, (v) => (draft.about = v), 1),
        F('Keahlian (satu per baris)', () => draft.skills.join('\n'), (v) => (draft.skills = v.split('\n').map((s) => s.trim()).filter(Boolean)), 1),
        h('h3', {}, 'Riwayat pendidikan'),
        draft.education.map((p, i) => h('div', { class: 'card' },
          F('Institusi', () => p.school, (v) => (p.school = v)),
          F('Jurusan / gelar', () => p.degree, (v) => (p.degree = v)),
          F('Tahun (mis. 2014 – 2018)', () => p.year, (v) => (p.year = v)),
          F('Keterangan (opsional)', () => p.desc, (v) => (p.desc = v), 1),
          btn('↑', () => mv(draft.education, i, i - 1)), btn('↓', () => mv(draft.education, i, i + 1)),
          btn('Hapus', () => { draft.education.splice(i, 1); build(); }))),
        btn('+ Pendidikan', () => { draft.education.push({ school: '', degree: '', year: '', desc: '' }); build(); }),
        h('h3', {}, 'Kontak'),
        F('Email', () => draft.email, (v) => (draft.email = v)),
        draft.links.map((l, i) => h('div', { class: 'card' }, F('Nama tautan', () => l.label, (v) => (l.label = v)), F('URL https://', () => l.url, (v) => (l.url = v)),
          btn('Hapus', () => { draft.links.splice(i, 1); build(); }))),
        btn('+ Tautan', () => { draft.links.push({ label: '', url: 'https://' }); build(); }),
        h('div', { class: 'bar' }, btn('Simpan', save, 'pri'), msg));
      window.scrollTo(0, y);
    }
    build();
  }
  start();
})();
