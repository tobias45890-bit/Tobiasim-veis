const hostingOrigin = 'https://floating-sandybrown-swan-12.hostingersite.com';

function json(body, status = 200) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

async function submitLead(request, env) {
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin && origin !== hostingOrigin) return json({ ok: false }, 403);
  if (!env.LEADS_APPS_SCRIPT_URL || !env.TOKEN_INTEGRACION) return json({ ok: false }, 503);

  let lead;
  try {
    const body = await request.text();
    if (body.length > 6000) return json({ ok: false }, 413);
    const data = JSON.parse(body);
    lead = Object.fromEntries(
      Object.entries({ name: 80, whatsapp: 22, type: 80, zone: 160, budget: 80, time: 80, details: 1000 })
        .map(([key, limit]) => [key, typeof data?.[key] === 'string' ? data[key].trim().slice(0, limit) : ''])
    );
    if (data?.purpose === 'sale') lead.type = 'Venda: ' + lead.type.slice(0, 73);
  } catch {
    return json({ ok: false }, 400);
  }

  const phone = lead.whatsapp.replace(/\D/g, '');
  if (!lead.name || !lead.zone || !/^(?:55)?[1-9]\d{9,10}$/.test(phone)) {
    return json({ ok: false }, 400);
  }

  try {
    const upstream = await fetch(env.LEADS_APPS_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...lead, token: env.TOKEN_INTEGRACION }),
      signal: AbortSignal.timeout(12000)
    });
    if (upstream.ok && (await upstream.json()).ok === true) return json({ ok: true });
  } catch {
    return json({ ok: false }, 502);
  }
  return json({ ok: false }, 502);
}

async function leadResponse(request, env) {
  const fromHosting = request.headers.get('Origin') === hostingOrigin;
  const cors = fromHosting ? {
    'Access-Control-Allow-Origin': hostingOrigin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin'
  } : { 'Vary': 'Origin' };

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: fromHosting ? 204 : 403, headers: cors });
  }
  if (request.method !== 'POST') return new Response(null, { status: 405, headers: cors });
  const response = await submitLead(request, env);
  for (const [key, value] of Object.entries(cors)) response.headers.set(key, value);
  return response;
}

export default {
  fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (path === '/api/leads') return leadResponse(request, env);
    const asset = assets[path === '/' ? '/index.html' : path];
    if (!asset || !['GET', 'HEAD'].includes(request.method)) return new Response('Not found', { status: 404 });
    const body = asset.base64 ? Uint8Array.from(atob(asset.body), char => char.charCodeAt(0)) : asset.body;
    return new Response(request.method === 'HEAD' ? null : body, {
      headers: { 'Content-Type': asset.type }
    });
  }
};
