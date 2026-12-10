const { isAuthed, kv, clean } = require('./_lib');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') {
    let data = null;
    try { const raw = await kv(['GET', 'portfolio']); if (raw) data = JSON.parse(raw); } catch (e) {}
    return res.status(200).json(data || require('../content.json'));
  }
  if (req.method === 'PUT') {
    if (!isAuthed(req)) return res.status(401).json({ error: 'Belum login.' });
    try {
      await kv(['SET', 'portfolio', JSON.stringify(clean(req.body))]);
      return res.status(200).json({ ok: true });
    } catch (e) {
      const msg = e.message === 'NO_DB' ? 'Database belum dihubungkan. Lihat README.' : 'Gagal menyimpan.';
      return res.status(500).json({ error: msg });
    }
  }
  res.setHeader('Allow', 'GET, PUT');
  res.status(405).end();
};
