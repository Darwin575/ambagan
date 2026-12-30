/* ============================================================
SERVICE: API Payer Self-Report (Pages Function)
DOES: Let a payer mark ONLY themselves paid, with ref no. as proof
INPUTS: POST /api/splits/:id/pay { index, refNo }
OUTPUTS: Updated split JSON
DOES NOT: Allow editing amounts/names/others, unchecking, deleting
DEPENDENCIES: D1 binding DB
============================================================ */

export async function onRequestPost({ request, params, env }) {
  const { index, refNo } = await request.json().catch(() => ({}));
  const cleanRef = String(refNo || '').trim().slice(0, 30);
  if (!Number.isInteger(index) || !cleanRef)
    return Response.json({ error: 'Ref no. is required to mark yourself paid' }, { status: 400 });

  const row = await env.DB.prepare(
    'SELECT data FROM splits WHERE id = ?1 AND expires_at > ?2'
  ).bind(params.id, Date.now()).first();
  if (!row) return Response.json({ error: 'Not found or expired' }, { status: 404 });

  const data = JSON.parse(row.data);
  const person = data.people[index];
  if (!person || person.isPayer)
    return Response.json({ error: 'Invalid person' }, { status: 400 });

  person.paid = true;
  person.refNo = cleanRef;
  person.paidAt = Date.now();

  await env.DB.prepare('UPDATE splits SET data = ?1 WHERE id = ?2')
    .bind(JSON.stringify(data), params.id).run();
  return Response.json(data);
}
