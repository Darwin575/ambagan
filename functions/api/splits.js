/* ============================================================
SERVICE: API Create Split (Pages Function)
DOES: Save split JSON to D1, return short id
INPUTS: POST { data, editToken }
OUTPUTS: { id }
DOES NOT: Render, calculate
DEPENDENCIES: D1 binding DB
============================================================ */

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

export async function onRequestPost({ request, env }) {
  try {
    const { data, editToken } = await request.json();
    const json = JSON.stringify(data);
    if (!data || !Array.isArray(data.people) || data.people.length > 50 || json.length > 20000 || !editToken)
      return Response.json({ error: 'Invalid split' }, { status: 400 });
    const id = [...crypto.getRandomValues(new Uint8Array(6))]
      .map(b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');
    const now = Date.now();
    await env.DB.prepare(
      'INSERT INTO splits (id, data, edit_token_hash, created_at, expires_at) VALUES (?1, ?2, ?3, ?4, ?5)'
    ).bind(id, json, await sha256(editToken), now, now + 30 * 86400000).run();
    return Response.json({ id });
  } catch (err) {
    return Response.json({ error: 'Save failed' }, { status: 500 });
  }
}
