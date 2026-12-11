const { kv } = require('./_lib');

module.exports = async (req, res) => {
  const id = String((req.query && req.query.id) || '');
  if (!/^[a-f0-9]{16}$/.test(id)) return res.status(400).end();
  try {
    const metaRaw = await kv(['GET', `cv:${id}:meta`]);
    if (!metaRaw) return res.status(404).end();
    const meta = JSON.parse(metaRaw);
    const keys = Array.from({ length: meta.n }, (_, i) => `cv:${id}:${i}`);
    const parts = await kv(['MGET', ...keys]);
    if (!Array.isArray(parts) || parts.some((p) => !p)) return res.status(404).end();
    const buf = Buffer.from(parts.join(''), 'base64');
    if (buf.slice(0, 5).toString() !== '%PDF-') return res.status(404).end();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${String(meta.name).replace(/[^\w.\- ]/g, '')}"`);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    return res.status(200).send(buf);
  } catch (e) {
    return res.status(500).end();
  }
};
