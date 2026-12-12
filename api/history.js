const { isAuthed, kv } = require('./_lib');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') return res.status(405).end();
  if (!isAuthed(req)) return res.status(401).json({ error: 'Belum login.' });
  try {
    const rows = (await kv(['LRANGE', 'portfolio:history', '0', '9'])) || [];
    const items = rows.map((r) => { try { const o = JSON.parse(r); return { t: o.t, name: o.data && o.data.name, data: o.data }; } catch (e) { return null; } }).filter(Boolean);
    return res.status(200).json({ items });
  } catch (e) {
    return res.status(500).json({ error: 'Gagal memuat riwayat.' });
  }
};
