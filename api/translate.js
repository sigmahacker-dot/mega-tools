/* ToolNest own API: translation (upstreams: Google Translate gtx, MyMemory — both free & keyless) */
const cache = new Map();

function chunkText(text, size) {
  const chunks = [];
  let rest = text;
  while (rest.length > size) {
    let cut = Math.max(rest.lastIndexOf('. ', size), rest.lastIndexOf(' ', size));
    if (cut < size * 0.4) cut = size;
    chunks.push(rest.slice(0, cut + 1).trim());
    rest = rest.slice(cut + 1).trim();
  }
  if (rest) chunks.push(rest);
  return chunks;
}

async function viaGoogle(q, sl, tl) {
  const body = new URLSearchParams({ q });
  const r = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sl}&tl=${tl}&dt=t`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
    signal: AbortSignal.timeout(12000),
  });
  if (!r.ok) throw new Error('google upstream ' + r.status);
  const j = await r.json();
  if (!Array.isArray(j) || !Array.isArray(j[0])) throw new Error('google bad response');
  return j[0].map(s => (s && s[0]) || '').join('');
}

async function viaMyMemory(q, sl, tl) {
  const parts = [];
  for (const c of chunkText(q, 420)) {
    const r = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(c)}&langpair=${sl}|${tl}`, {
      signal: AbortSignal.timeout(12000),
    });
    if (!r.ok) throw new Error('mymemory upstream ' + r.status);
    const j = await r.json();
    const t = j && j.responseData && j.responseData.translatedText;
    if (!t || /MYMEMORY WARNING|QUERY LENGTH LIMIT|INVALID/i.test(t)) throw new Error('mymemory unavailable');
    parts.push(t);
  }
  return parts.join(' ');
}

export default async function handler(req, res) {
  try {
    const src = req.method === 'POST' ? (req.body || {}) : (req.query || {});
    const q = String(src.q || '').slice(0, 3000).trim();
    const sl = String(src.sl || 'en').toLowerCase().replace(/[^a-z]/g, '').slice(0, 2) || 'en';
    const tl = String(src.tl || 'ur').toLowerCase().replace(/[^a-z]/g, '').slice(0, 2) || 'ur';
    if (!q) { res.status(400).json({ error: 'No text provided.' }); return; }
    const key = sl + '>' + tl + ':' + q;
    if (cache.has(key)) { res.status(200).json(cache.get(key)); return; }
    let out = null, engine = null, lastErr = null;
    for (const c of chunkText(q, 1400)) {
      try {
        const t = await viaGoogle(c, sl, tl);
        out = (out || '') + (out ? ' ' : '') + t; engine = 'google';
      } catch (e) { lastErr = e; out = null; break; }
    }
    if (out == null) {
      out = await viaMyMemory(q, sl, tl);
      engine = 'mymemory';
    }
    const data = { text: out, engine };
    if (cache.size > 500) cache.clear();
    cache.set(key, data);
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.status(200).json(data);
  } catch (e) {
    res.status(502).json({ error: 'Translation service is unavailable right now. Please try again in a moment.' });
  }
}
