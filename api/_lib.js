const crypto = require('crypto');

const SECRET = () => process.env.SESSION_SECRET || '';
const sign = (v) => crypto.createHmac('sha256', SECRET()).update(v).digest('hex');

function makeToken() {
  const exp = String(Date.now() + 7 * 24 * 3600 * 1000);
  return exp + '.' + sign(exp);
}

function isAuthed(req) {
  if (SECRET().length < 16) return false;
  const m = /(?:^|;\s*)sid=([^;]+)/.exec(req.headers.cookie || '');
  if (!m) return false;
  const [exp, sig] = decodeURIComponent(m[1]).split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const a = Buffer.from(sig), b = Buffer.from(sign(exp));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function checkPassword(input) {
  const real = process.env.ADMIN_PASSWORD || '';
  if (real.length < 8 || typeof input !== 'string') return false;
  const h = (s) => crypto.createHash('sha256').update(s).digest();
  return crypto.timingSafeEqual(h(input), h(real));
}

async function kv(cmd) {
  const url = process.env.KV_REST_API_URL, token = process.env.KV_REST_API_TOKEN;
  if (!url || !token) throw new Error('NO_DB');
  const r = await fetch(url, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd),
  });
  if (!r.ok) throw new Error('DB_ERROR');
  return (await r.json()).result;
}

const str = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '');
const https = (v) => { v = str(v, 500).trim(); return /^https:\/\//.test(v) ? v : ''; };

function clean(b) {
  if (!b || typeof b !== 'object') throw new Error('BAD_BODY');
  return {
    name: str(b.name, 80), role: str(b.role, 120), location: str(b.location, 80),
    available: !!b.available, intro: str(b.intro, 400), about: str(b.about, 4000),
    email: str(b.email, 120),
    links: (Array.isArray(b.links) ? b.links : []).slice(0, 12).map(l => ({ label: str(l.label, 40), url: https(l.url) })).filter(l => l.label && l.url),
    skills: (Array.isArray(b.skills) ? b.skills : []).slice(0, 40).map(s => str(s, 60)).filter(Boolean),
    education: (Array.isArray(b.education) ? b.education : []).slice(0, 30).map(p => ({
      school: str(p.school, 120), degree: str(p.degree, 140), year: str(p.year, 30), desc: str(p.desc, 400),
    })).filter(p => p.school),
  };
}

module.exports = { makeToken, isAuthed, checkPassword, kv, clean };
