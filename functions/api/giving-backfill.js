// POST /api/giving-backfill — record Giving.sg transaction ID against a registration.
export async function onRequestPost({ request, env }) {
  if (!env.DB) return Response.json({ error: 'DB not configured' }, { status: 500 });
  let f = {}; try { f = await request.json(); } catch {}
  if (!f.email || !f.transactionId) return Response.json({ error: 'email and transactionId required' }, { status: 400 });
  const r = await env.DB.prepare(
    "UPDATE registrations SET payment_status='paid', payment_method='giving.sg', payment_id=?, paid_at=? WHERE email=? AND payment_status='pending'")
    .bind(String(f.transactionId).slice(0, 100), new Date().toISOString(), f.email).run();
  if (env.RESEND_API_KEY) {
    try { await fetch('https://api.resend.com/emails', { method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: 'DBAC <noreply@sussdba.org>', to: ['sussdba@gmail.com'],
        subject: `Giving.sg 交易号回填：${f.email}`,
        text: `邮箱：${f.email}\nGiving.sg 交易号：${f.transactionId}\n匹配报名记录：${r.meta?.changes ?? 0} 条` }) }); } catch {}
  }
  return Response.json({ ok: true, matched: r.meta?.changes ?? 0 });
}
