const { makeToken, isAuthed, checkPassword } = require('./_lib');
const cookie = (v, age) => `sid=${encodeURIComponent(v)}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${age}`;

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') return res.status(200).json({ ok: isAuthed(req) });
  if (req.method === 'POST') {
    if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 16)
      return res.status(500).json({ error: 'SESSION_SECRET belum diatur.' });
    if (!checkPassword(req.body && req.body.password)) {
      await new Promise(r => setTimeout(r, 800));
      return res.status(401).json({ error: 'Password salah.' });
    }
    res.setHeader('Set-Cookie', cookie(makeToken(), 7 * 24 * 3600));
    return res.status(200).json({ ok: true });
  }
  if (req.method === 'DELETE') {
    res.setHeader('Set-Cookie', cookie('', 0));
    return res.status(200).json({ ok: true });
  }
  res.status(405).end();
};
