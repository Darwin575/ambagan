/* ============================================================
SERVICE: API Split Item (Pages Function)
DOES: GET split by id; PUT update only with creator edit token
INPUTS: /api/splits/:id, header x-edit-token for PUT
OUTPUTS: Split JSON / { ok }
DOES NOT: Render, calculate
DEPENDENCIES: D1 binding DB
============================================================ */

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

export async function onRequestGet({ params, env }) {
  const row = await env.DB.prepare(
    'SELECT data FROM splits WHERE id = ?1 AND expires_at > ?2'
  ).bind(params.id, Date.now()).first();
  if (!row) return Response.json({ error: 'Not found or expired' }, { status: 404 });
  return Response.json(JSON.parse(row.data));
}

export async function onRequestPut({ request, params, env }) {
  const token = request.headers.get('x-edit-token') || '';
  const row = await env.DB.prepare(
    'SELECT edit_token_hash FROM splits WHERE id = ?1 AND expires_at > ?2'
  ).bind(params.id, Date.now()).first();
  if (!row) return Response.json({ error: 'Not found or expired' }, { status: 404 });
  if (!token || await sha256(token) !== row.edit_token_hash)
    return Response.json({ error: 'Not the bill payer' }, { status: 403 });
  const { data } = await request.json();
  const json = JSON.stringify(data);
  if (!data || !Array.isArray(data.people) || json.length > 20000)
    return Response.json({ error: 'Invalid split' }, { status: 400 });
  await env.DB.prepare('UPDATE splits SET data = ?1 WHERE id = ?2')
    .bind(json, params.id).run();
  return Response.json({ ok: true });
}
