const crypto = require('crypto');
const { isAuthed, kv } = require('./_lib');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).end(); }
  if (!isAuthed(req)) return res.status(401).json({ error: 'Belum login.' });
  const data = req.body && req.body.data;
  if (typeof data !== 'string' || data.length > 700000 || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(data))
    return res.status(400).json({ error: 'File gambar tidak valid atau terlalu besar.' });
  const id = crypto.randomBytes(8).toString('hex');
  try {
    await kv(['SET', 'img:' + id, data]);
    return res.status(200).json({ url: '/api/img?id=' + id });
  } catch (e) {
    return res.status(500).json({ error: e.message === 'NO_DB' ? 'Database belum dihubungkan. Lihat README.' : 'Gagal menyimpan foto.' });
  }
};
