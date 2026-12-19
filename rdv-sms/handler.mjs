const limit = 4096;
async function payload(req) {
  const rd = req.body?.getReader();
  if (!rd) throw Error();
  const data = new Uint8Array(limit);
  let length = 0;
  try {
    for (;;) {
      const { done, value } = await rd.read();
      if (done) break;
      if (length + value.length > limit) { await rd.cancel(); throw RangeError(); }
      data.set(value, length);
      length += value.length;
    }
  } finally { rd.releaseLock(); }
  return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(data.subarray(0, length)));
}

export const handler = ({ origin, throttle, verify, reserve, send }) => async req => {
  const headers = { 'Cache-Control': 'no-store', Vary: 'Origin' };
  const reply = (status, code) => Response.json({ code }, { status, headers });
  if (new URL(req.url).pathname !== '/api/rdv') return reply(404, 'not_found');
  if (req.headers.get('Origin') !== origin) return reply(403, 'origin');
  headers['Access-Control-Allow-Origin'] = origin;
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: {
    ...headers, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type',
  } });
  if (req.method !== 'POST') return reply(405, 'method');
  if (req.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    return reply(415, 'content_type');
  }
  try {
    const ip = req.headers.get('CF-Connecting-IP');
    if (!ip || !(await throttle(ip))) return reply(429, 'rate_limited');
  } catch { return reply(503, 'unavailable'); }
  let p;
  try { p = await payload(req); }
  catch (e) { return reply(e instanceof RangeError ? 413 : 400, 'invalid_body'); }
  if (!p || typeof p !== 'object' || Array.isArray(p) ||
      Object.keys(p).some(k => !['nom','telephone','periode','consentement','token','id'].includes(k))) {
    return reply(422, 'validation');
  }
  const name = typeof p.nom === 'string' ? p.nom.trim().normalize('NFC') : '';
  const tel = typeof p.telephone === 'string' ? p.telephone.replace(/[ .-]/g, '') : '';
  if (name.length > 45 || !/^\p{L}[\p{L}\p{M} '’.-]*$/u.test(name) ||
      !/^(?:0|\+33)[1-9]\d{8}$/.test(tel) || !['indifferent','matin','apres-midi'].includes(p.periode) ||
      p.consentement !== true || typeof p.token !== 'string' || !p.token || p.token.length > 2048 ||
      typeof p.id !== 'string' || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(p.id)) {
    return reply(422, 'validation');
  }
  try {
    if (!(await verify(p.token, new URL(origin).hostname))) return reply(403, 'verification');
    const result = await reserve(p.id);
    if (result === 'duplicate') return reply(409, 'duplicate');
    if (result === 'quota') return reply(429, 'rate_limited');
    if (result !== 'reserved') return reply(503, 'unavailable');
    const number = tel.startsWith('0') ? '+33' + tel.slice(1) : tel;
    const ascii = name.normalize('NFD').replace(/\p{M}/gu, '').replace(/’/g, "'")
      .replace(/Œ/g, 'OE').replace(/œ/g, 'oe').replace(/[^a-zA-Z .'-]/g, '').slice(0, 45).trim();
    await send({ id: p.id, message: 'RDV salon : ' + (ascii || 'nom non translittere') + ', ' + number + ', ' + p.periode + '.' });
    return reply(202, 'accepted');
  } catch { return reply(503, 'unavailable'); } // Pas de nouvel envoi automatique après un échec ambigu.
};

export function reserveDaily(storage, id, day, max = 12) {
  return storage.transaction(async tx => {
    let record = await tx.get('daily');
    if (record?.day !== day) record = { day, ids: [] };
    if (record.ids.includes(id)) return 'duplicate';
    if (record.ids.length >= max) return 'quota';
    await tx.put('daily', { day, ids: [...record.ids,id] });
    return 'reserved';
  });
}
