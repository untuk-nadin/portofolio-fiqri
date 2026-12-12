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
const img = (v) => { v = str(v, 500).trim(); return /^\/api\/img\?id=[a-f0-9]{16}$/.test(v) || /^https:\/\//.test(v) ? v : ''; };
const cvUrl = (v) => { v = str(v, 100).trim(); return /^\/api\/cv\?id=[a-f0-9]{16}$/.test(v) ? v : ''; };
const arr = (v, n) => (Array.isArray(v) ? v.slice(0, n).filter(x => x && typeof x === 'object') : []);

function clean(b) {
  if (!b || typeof b !== 'object') throw new Error('BAD_BODY');
  return {
    name: str(b.name, 80), tagline: str(b.tagline, 160), badge: str(b.badge, 80), status: str(b.status, 140),
    location: str(b.location, 80), photo: img(b.photo), intro: str(b.intro, 500), about: str(b.about, 4000),
    goal: str(b.goal, 400), cv: cvUrl(b.cv), cvName: str(b.cvName, 80), email: str(b.email, 120), phone: str(b.phone, 30),
    facts: arr(b.facts, 6).map(f => ({ value: str(f.value, 20), label: str(f.label, 40) })).filter(f => f.value || f.label),
    education: arr(b.education, 20).map(p => ({ school: str(p.school, 120), degree: str(p.degree, 140), year: str(p.year, 30), desc: str(p.desc, 500) })).filter(p => p.school),
    achievements: arr(b.achievements, 30).map(p => ({ title: str(p.title, 140), year: str(p.year, 30), desc: str(p.desc, 500) })).filter(p => p.title),
    activities: arr(b.activities, 30).map(p => ({ title: str(p.title, 120), role: str(p.role, 120), year: str(p.year, 30), desc: str(p.desc, 500) })).filter(p => p.title),
    skills: (Array.isArray(b.skills) ? b.skills : []).slice(0, 40).map(s => str(s, 60)).filter(Boolean),
    gallery: arr(b.gallery, 24).map(g => ({ url: img(g.url), caption: str(g.caption, 140) })).filter(g => g.url),
    links: arr(b.links, 12).map(l => ({ label: str(l.label, 40), url: https(l.url) })).filter(l => l.label && l.url),
  };
}

// Isi disimpan sebagai {v: versi, data}. Data lama (tanpa pembungkus) dianggap versi '0'.
async function load() {
  const raw = await kv(['GET', 'portfolio']);
  if (!raw) return null;
  const o = JSON.parse(raw);
  return o && o.data && o.v ? o : { v: '0', data: o };
}

module.exports = { makeToken, isAuthed, checkPassword, kv, clean, load };
