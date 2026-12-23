// GET /api/admin/registrations?token=... — list registrations (admin only).
export async function onRequestGet({ request, env }) {
  const token = new URL(request.url).searchParams.get('token') || '';
  if (!env.ADMIN_TOKEN || token !== env.ADMIN_TOKEN)
    return Response.json({ error: 'unauthorized' }, { status: 401 });
  const { results } = await env.DB.prepare(
    'SELECT * FROM registrations WHERE created_at >= '2026-12-23T12:38:00' ORDER BY created_at DESC LIMIT 500').all();
  return Response.json({ registrations: results });
}
