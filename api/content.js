const { isAuthed, kv, clean, load } = require('./_lib');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'GET') {
    try {
      const cur = await load();
      res.setHeader('X-Source', cur ? 'db' : 'default');
      res.setHeader('X-Version', cur ? cur.v : '');
      return res.status(200).json(cur ? cur.data : require('../content.json'));
    } catch (e) {
      if (e.message === 'NO_DB') {
        res.setHeader('X-Source', 'nodb'); res.setHeader('X-Version', '');
        return res.status(200).json(require('../content.json'));
      }
      // Database error: JANGAN tampilkan isi bawaan sebagai pengganti, supaya admin tidak menimpa data asli.
      return res.status(503).json({ error: 'Database sedang tidak bisa dibaca. Coba lagi sebentar.' });
    }
  }

  if (req.method === 'PUT') {
    if (!isAuthed(req)) return res.status(401).json({ error: 'Belum login.' });
    try {
      const cur = await load();
      const curV = cur ? cur.v : '';
      if (curV !== String(req.headers['if-match'] || ''))
        return res.status(409).json({ error: 'Isi di server sudah berubah dari tab atau perangkat lain, jadi penyimpanan dibatalkan agar tidak menimpa. Muat ulang halaman ini. Perubahanmu tersimpan sebagai draf dan bisa dimuat kembali.' });
      const data = clean(req.body), v = String(Date.now());
      if (cur) {
        await kv(['LPUSH', 'portfolio:history', JSON.stringify({ t: Number(cur.v) || 0, data: cur.data })]);
        await kv(['LTRIM', 'portfolio:history', '0', '9']);
      }
      await kv(['SET', 'portfolio', JSON.stringify({ v, data })]);
      return res.status(200).json({ ok: true, version: v });
    } catch (e) {
      const msg = e.message === 'NO_DB' ? 'Database belum dihubungkan. Lihat README.' : 'Gagal menyimpan. Coba lagi.';
      return res.status(500).json({ error: msg });
    }
  }
  res.setHeader('Allow', 'GET, PUT');
  res.status(405).end();
};
