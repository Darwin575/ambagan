/* ============================================================
SERVICE: API Service
DOES: Talk to Pages Functions + D1; short-link create/load/update
INPUTS: Split data, id, edit token
OUTPUTS: id / split data / ok; throws on failure so caller can fall back to long link
DOES NOT: Render, calculate, encode links
DEPENDENCIES: fetch
============================================================ */

export const newEditToken = () =>
  [...crypto.getRandomValues(new Uint8Array(16))]
    .map(b => b.toString(16).padStart(2, '0')).join('');

export async function createSplitApi(data, editToken) {
  const res = await fetch('/api/splits', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ data, editToken })
  });
  if (!res.ok) throw new Error('API unavailable');
  return (await res.json()).id;
}

export async function loadSplitApi(id) {
  const res = await fetch('/api/splits/' + encodeURIComponent(id));
  if (!res.ok) throw new Error('Not found');
  return res.json();
}

export async function updateSplitApi(id, data, editToken) {
  const res = await fetch('/api/splits/' + encodeURIComponent(id), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'x-edit-token': editToken },
    body: JSON.stringify({ data })
  });
  if (!res.ok) throw new Error('Update failed');
}

export const shortUrl = id => location.origin + location.pathname + '?s=' + id;
export const creatorUrl = (id, token) => shortUrl(id) + '#key=' + token;

// Payer self-report: mark self paid with ref no. No edit token needed,
// server only allows that one person's paid/ref fields to change.
export async function paySplitApi(id, index, refNo) {
  const res = await fetch('/api/splits/' + encodeURIComponent(id) + '/pay', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ index, refNo })
  });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Failed');
  return res.json();
}
