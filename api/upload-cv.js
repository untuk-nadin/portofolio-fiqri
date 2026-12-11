const crypto = require('crypto');
const { isAuthed, kv } = require('./_lib');

// CV PDF diunggah per potongan (base64) karena batas ukuran request Redis.
const MAX_CHUNK = 450000, MAX_PARTS = 8;

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).end(); }
  if (!isAuthed(req)) return res.status(401).json({ error: 'Belum login.' });
  const { id, index, total, chunk, name } = req.body || {};
  const bad = (m) => res.status(400).json({ error: m });
  if (!Number.isInteger(index) || !Number.isInteger(total) || total < 1 || total > MAX_PARTS || index < 0 || index >= total)
    return bad('Data unggahan tidak valid atau file terlalu besar.');
  if (typeof chunk !== 'string' || !chunk.length || chunk.length > MAX_CHUNK || !/^[A-Za-z0-9+/=]+$/.test(chunk))
    return bad('Potongan file tidak valid.');
  let cid = id;
  if (index === 0) {
    if (!chunk.startsWith('JVBERi0')) return bad('File harus berformat PDF.');
    cid = crypto.randomBytes(8).toString('hex');
  } else if (!/^[a-f0-9]{16}$/.test(String(id))) return bad('ID unggahan tidak valid.');
  try {
    await kv(['SET', `cv:${cid}:${index}`, chunk]);
    if (index === total - 1) {
      let fn = String(name || 'CV.pdf').replace(/[^\w.\- ]+/g, '').trim().slice(0, 60) || 'CV.pdf';
      if (!/\.pdf$/i.test(fn)) fn += '.pdf';
      await kv(['SET', `cv:${cid}:meta`, JSON.stringify({ n: total, name: fn })]);
    }
    return res.status(200).json({ id: cid, url: '/api/cv?id=' + cid });
  } catch (e) {
    return res.status(500).json({ error: e.message === 'NO_DB' ? 'Database belum dihubungkan. Lihat README.' : 'Gagal menyimpan CV.' });
  }
};
