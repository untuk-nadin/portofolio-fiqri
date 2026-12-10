const { kv } = require('./_lib');

module.exports = async (req, res) => {
  const id = String((req.query && req.query.id) || '');
  if (!/^[a-f0-9]{16}$/.test(id)) return res.status(400).end();
  let raw;
  try { raw = await kv(['GET', 'img:' + id]); } catch (e) { return res.status(500).end(); }
  const m = raw && /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/.exec(raw);
  if (!m) return res.status(404).end();
  res.setHeader('Content-Type', m[1]);
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.status(200).send(Buffer.from(m[2], 'base64'));
};
