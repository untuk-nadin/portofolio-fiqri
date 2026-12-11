(function () {
  const root = document.getElementById('admin');
  const api = (m, p, b) => fetch(p, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined, credentials: 'same-origin' });
  const btn = (t, fn, c) => { const b = h('button', { class: 'bt' + (c ? ' ' + c : ''), type: 'button' }, t); b.addEventListener('click', fn); return b; };

  function b64(buf) {
    const u = new Uint8Array(buf); let s = '';
    for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
    return btoa(s);
  }

  async function shrink(file, max) {
    let bmp;
    try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch (e) { bmp = await createImageBitmap(file); }
    const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(bmp, 0, 0, c.width, c.height);
    let q = 0.86, u;
    do { u = c.toDataURL('image/jpeg', q); q -= 0.07; } while (u.length > 480000 && q > 0.3);
    if (u.length > 480000) throw new Error('Foto terlalu besar, coba foto lain.');
    return u;
  }

  function login() {
    const pw = h('input', { type: 'password', autocomplete: 'current-password' }), msg = h('p', { class: 'hint msg' });
    const go = async () => {
      msg.textContent = 'Memeriksa…';
      const r = await api('POST', '/api/auth', { password: pw.value });
      if (r.ok) return start();
      msg.textContent = ((await r.json().catch(() => ({}))).error) || 'Gagal masuk.';
    };
    pw.addEventListener('keydown', (e) => e.key === 'Enter' && go());
    root.replaceChildren(h('div', { class: 'login' }, h('h1', {}, 'Panel admin'), h('label', { class: 'f' }, h('span', {}, 'Password'), pw), btn('Masuk', go, 'pri'), msg));
    pw.focus();
  }

  async function start() {
    const a = await api('GET', '/api/auth').then((r) => r.json()).catch(() => ({}));
    if (!a.ok) return login();
    const d = await api('GET', '/api/content').then((r) => r.json());
    editor(normContent(d));
  }

  function editor(draft) {
    const TABS = [['profil', 'Profil'], ['tentang', 'Tentang'], ['pendidikan', 'Pendidikan'], ['prestasi', 'Prestasi'], ['kegiatan', 'Kegiatan'], ['keahlian', 'Keahlian'], ['galeri', 'Galeri'], ['cv', 'CV'], ['kontak', 'Kontak']];
    let tab = 'profil', dirty = false;
    const note = h('p', {}, 'Belum ada perubahan.'), msg = h('p', { class: 'msg' });
    const touch = () => { dirty = true; note.textContent = 'Ada perubahan yang belum disimpan.'; msg.textContent = ''; };
    window.addEventListener('beforeunload', (e) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });

    const F = (label, get, set, o = {}) => {
      const el = o.ta ? h('textarea', { rows: o.rows || 4, placeholder: o.ph || '' }) : h('input', { type: 'text', placeholder: o.ph || '' });
      el.value = get() || ''; el.addEventListener('input', () => { set(el.value); touch(); });
      return h('label', { class: 'f' }, h('span', {}, label), el, o.hint ? h('small', {}, o.hint) : null);
    };
    const IMG = (label, get, set, max) => {
      const pv = h('div', { class: 'pv' }), st = h('small', {});
      const show = () => pv.replaceChildren(get() ? h('img', { src: get(), alt: '' }) : h('span', {}, 'Belum ada foto'));
      const file = h('input', { type: 'file', accept: 'image/*', hidden: '' });
      file.addEventListener('change', async () => {
        const f = file.files[0]; if (!f) return;
        st.textContent = 'Memproses dan mengunggah…';
        try {
          const r = await api('POST', '/api/upload', { data: await shrink(f, max) });
          const j = await r.json(); if (!r.ok) throw new Error(j.error || 'Gagal mengunggah.');
          set(j.url); touch(); show(); st.textContent = 'Terunggah. Klik "Simpan semua" untuk menerapkan.';
        } catch (e) { st.textContent = 'Gagal: ' + e.message; }
        file.value = '';
      });
      show();
      return h('div', { class: 'f' }, h('span', {}, label), pv, btn(get() ? 'Ganti foto' : 'Pilih foto', () => file.click()), btn('Hapus', () => { set(''); touch(); show(); }), file, st);
    };
    const mv = (a, i, j) => { if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; touch(); build(); };
    const LIST = (arr, fields, blank, addLabel, title) => {
      const wrap = h('div', {});
      arr.forEach((it, i) => wrap.append(h('div', { class: 'card' },
        h('div', { class: 'ch' }, h('b', {}, title(it) || '(belum diisi)'), h('span', {},
          btn('↑', () => mv(arr, i, i - 1)), btn('↓', () => mv(arr, i, i + 1)),
          btn('Hapus', () => { if (confirm('Hapus item ini?')) { arr.splice(i, 1); touch(); build(); } }))),
        fields.map((f) => f.img ? IMG(f.label, () => it[f.k], (v) => (it[f.k] = v), f.max || 1400) : F(f.label, () => it[f.k], (v) => (it[f.k] = v), f)))));
      wrap.append(btn('+ ' + addLabel, () => { arr.push({ ...blank }); touch(); build(); }, 'pri'));
      return wrap;
    };
    const T = (t, s) => [h('h3', {}, t), s ? h('p', { class: 'hint' }, s) : null];

    const PANES = {
      profil: () => [
        IMG('Foto profil (rasio 4:5 paling pas)', () => draft.photo, (v) => (draft.photo = v), 1000),
        F('Nama lengkap', () => draft.name, (v) => (draft.name = v)),
        F('Keterangan singkat', () => draft.tagline, (v) => (draft.tagline = v), { ph: 'Lulusan SMA Negeri 1 …, jurusan IPA' }),
        F('Label kecil di atas nama', () => draft.badge, (v) => (draft.badge = v), { ph: 'Portofolio · Angkatan 2026' }),
        F('Kalimat pembuka', () => draft.intro, (v) => (draft.intro = v), { ta: 1, rows: 3 }),
        F('Status (kosongkan untuk menyembunyikan)', () => draft.status, (v) => (draft.status = v), { ph: 'Terbuka untuk beasiswa, magang, dan kerja paruh waktu' }),
        ...T('Angka sorotan', 'Maksimal 6, mis. rata-rata rapor, jumlah penghargaan.'),
        LIST(draft.facts, [{ k: 'value', label: 'Angka / nilai' }, { k: 'label', label: 'Keterangan' }], { value: '', label: '' }, 'Angka', (i) => i.value + ' ' + i.label)],
      tentang: () => [
        F('Tentang saya', () => draft.about, (v) => (draft.about = v), { ta: 1, rows: 9, hint: 'Pisahkan paragraf dengan satu baris kosong.' }),
        F('Cita-cita', () => draft.goal, (v) => (draft.goal = v), { ta: 1, rows: 3 })],
      pendidikan: () => [...T('Riwayat pendidikan', 'Urutkan dari yang terbaru di atas.'),
        LIST(draft.education, [{ k: 'school', label: 'Nama sekolah / lembaga' }, { k: 'degree', label: 'Jurusan atau keterangan' }, { k: 'year', label: 'Tahun', ph: '2023 – 2026' }, { k: 'desc', label: 'Cerita singkat (opsional)', ta: 1 }], { school: '', degree: '', year: '', desc: '' }, 'Pendidikan', (i) => i.school)],
      prestasi: () => [...T('Prestasi & penghargaan'),
        LIST(draft.achievements, [{ k: 'title', label: 'Nama prestasi' }, { k: 'year', label: 'Tahun' }, { k: 'desc', label: 'Keterangan', ta: 1 }], { title: '', year: '', desc: '' }, 'Prestasi', (i) => i.title)],
      kegiatan: () => [...T('Organisasi & kegiatan'),
        LIST(draft.activities, [{ k: 'title', label: 'Nama organisasi / kegiatan' }, { k: 'role', label: 'Peran / jabatan' }, { k: 'year', label: 'Tahun' }, { k: 'desc', label: 'Keterangan', ta: 1 }], { title: '', role: '', year: '', desc: '' }, 'Kegiatan', (i) => i.title)],
      keahlian: () => [F('Keahlian (satu per baris)', () => draft.skills.join('\n'), (v) => (draft.skills = v.split('\n').map((s) => s.trim()).filter(Boolean)), { ta: 1, rows: 10 })],
      galeri: () => [...T('Galeri foto', 'Foto dikompres otomatis di perangkatmu sebelum diunggah. Bagian galeri tersembunyi jika kosong.'),
        LIST(draft.gallery, [{ k: 'url', label: 'Foto', img: 1, max: 1400 }, { k: 'caption', label: 'Keterangan (opsional)' }], { url: '', caption: '' }, 'Foto', (i) => i.caption || (i.url ? 'Foto' : ''))],
      cv: () => {
        const st = h('p', { class: 'hint' }), file = h('input', { type: 'file', accept: 'application/pdf,.pdf', hidden: '' });
        const show = () => st.replaceChildren(draft.cv
          ? h('span', {}, 'CV terpasang: ', h('b', {}, draft.cvName || 'CV.pdf'), ' — ', h('a', { href: draft.cv, target: '_blank' }, 'tes unduh'))
          : 'Belum ada CV. Tombol unduh disembunyikan di situs.');
        show();
        file.addEventListener('change', async () => {
          const f = file.files[0]; file.value = ''; if (!f) return;
          if (f.type !== 'application/pdf' && !/\.pdf$/i.test(f.name)) { st.textContent = 'File harus berformat PDF.'; return; }
          if (f.size > 2700000) { st.textContent = 'Ukuran maksimal sekitar 2,5 MB. Kecilkan PDF-nya dulu.'; return; }
          try {
            const data = b64(await f.arrayBuffer()), parts = [];
            for (let i = 0; i < data.length; i += 450000) parts.push(data.slice(i, i + 450000));
            let id, url;
            for (let i = 0; i < parts.length; i++) {
              st.textContent = 'Mengunggah ' + (i + 1) + '/' + parts.length + '…';
              const r = await api('POST', '/api/upload-cv', { id, index: i, total: parts.length, chunk: parts[i], name: f.name });
              const j = await r.json(); if (!r.ok) throw new Error(j.error || 'Gagal mengunggah.');
              id = j.id; url = j.url;
            }
            draft.cv = url; draft.cvName = f.name; touch(); show(); st.append(' Terunggah. Klik "Simpan semua" untuk menerapkan.');
          } catch (e) { st.textContent = 'Gagal: ' + e.message; }
        });
        return [...T('Berkas CV', 'Unggah file PDF (maksimal sekitar 2,5 MB). Pengunjung mengunduhnya lewat tombol "Unduh CV" di halaman utama.'),
          st, btn(draft.cv ? 'Ganti CV' : 'Pilih file PDF', () => file.click()), btn('Hapus CV', () => { draft.cv = ''; draft.cvName = ''; touch(); show(); }), file];
      },
      kontak: () => [
        F('Email', () => draft.email, (v) => (draft.email = v)),
        F('Nomor WhatsApp', () => draft.phone, (v) => (draft.phone = v), { ph: '0812 3456 7890' }),
        F('Kota / lokasi', () => draft.location, (v) => (draft.location = v)),
        ...T('Tautan media sosial', 'Hanya alamat yang diawali https://'),
        LIST(draft.links, [{ k: 'label', label: 'Nama (mis. Instagram)' }, { k: 'url', label: 'Alamat https://' }], { label: '', url: 'https://' }, 'Tautan', (i) => i.label)],
    };

    async function save() {
      msg.textContent = 'Menyimpan…';
      const r = await api('PUT', '/api/content', draft);
      if (r.ok) { dirty = false; note.textContent = 'Semua perubahan tersimpan.'; msg.textContent = 'Tersimpan. Situs sudah diperbarui.'; return; }
      msg.textContent = (await r.json().catch(() => ({}))).error || 'Gagal menyimpan.';
      if (r.status === 401) login();
    }

    function build() {
      const y = window.scrollY;
      root.replaceChildren(
        h('div', { class: 'top' }, h('h1', {}, 'Panel admin'), h('div', {},
          h('a', { class: 'bt', href: '/', target: '_blank', style: 'margin:0 8px 0 0' }, 'Lihat situs ↗'),
          btn('Keluar', async () => { await api('DELETE', '/api/auth'); dirty = false; login(); }))),
        h('nav', { class: 'tabs' }, TABS.map(([k, l]) => btn(l, () => { tab = k; build(); window.scrollTo(0, 0); }, k === tab ? 'on' : ''))),
        h('div', {}, PANES[tab]()),
        h('div', { class: 'bar' }, btn('Simpan semua', save, 'pri'), note, msg));
      window.scrollTo(0, y);
    }
    build();
  }
  start();
})();
