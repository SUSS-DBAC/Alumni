import { ANTOM_CLIENT_ID, verifySignature, signContent, nowIso } from './_antom.js';
import { sendConfirmation } from '../_mail.js';

// POST /api/antom/notify — Antom async payment notification (production).
// Verifies signature, logs result, returns signed acknowledgement.
export async function onRequestPost({ request, env }) {
  const rawBody = await request.text();
  const uri = new URL(request.url).pathname;
  const clientId = request.headers.get('client-id') || ANTOM_CLIENT_ID;
  const requestTime = request.headers.get('request-time') || '';
  const signature = request.headers.get('signature') || '';
  const content = `POST ${uri}\n${clientId}.${requestTime}.${rawBody}`;
  let verified = false;
  try { verified = await verifySignature(content, signature); } catch {}
  console.log('antom notify verified=', verified, rawBody.slice(0, 500));
  if (verified && env.DB) {
    try {
      const n = JSON.parse(rawBody);
      const status = n.result?.resultStatus === 'S' ? 'paid' : 'failed';
      await env.DB.prepare('UPDATE registrations SET payment_status=?, payment_method=?, payment_id=?, paid_at=? WHERE id=?')
        .bind(status, n.paymentMethodType || '', n.paymentId || '', new Date().toISOString(), n.paymentRequestId || '').run();
      if (status === 'paid') {
        const r = await env.DB.prepare('SELECT * FROM registrations WHERE id=?').bind(n.paymentRequestId || '').first();
        if (r) await sendConfirmation(env, r);
      }
    } catch {}
  }
  const ackBody = JSON.stringify({ result: { resultCode: 'SUCCESS', resultStatus: 'S', resultMessage: 'success' } });
  const responseTime = nowIso();
  const headers = { 'Content-Type': 'application/json', 'client-id': ANTOM_CLIENT_ID, 'response-time': responseTime };
  if (env.ANTOM_PRIVATE_KEY) {
    const ackContent = `POST ${uri}\n${ANTOM_CLIENT_ID}.${responseTime}.${ackBody}`;
    const ackSig = await signContent(env.ANTOM_PRIVATE_KEY, ackContent);
    headers['signature'] = `algorithm=RSA256, keyVersion=1, signature=${ackSig}`;
  }
  return new Response(ackBody, { status: 200, headers });
}
