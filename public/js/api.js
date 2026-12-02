// js/api.js - one helper for every request, so errors are handled in one place
async function apiFull(url, method = 'GET', body = null) {
  let res;
  try {
    res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  } catch (e) { throw new Error('Cannot reach the server. Is it running?'); }
  let out;
  try { out = await res.json(); } catch (e) { throw new Error('Unexpected server response'); }
  if (!out.success) { const err = new Error(out.message || 'Request failed'); err.field = out.field; throw err; }
  return out;
}
async function api(url, method = 'GET', body = null) { return (await apiFull(url, method, body)).data; }
