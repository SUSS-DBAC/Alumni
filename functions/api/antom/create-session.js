import { ANTOM_CLIENT_ID, ANTOM_GATEWAY, signContent, nowIso } from './_antom.js';

// POST /api/antom/create-session  { amountSgd: number, description?: string }
// Sandbox only: creates an Antom Checkout Page payment session.
export async function onRequestPost({ request, env }) {
  if (!env.ANTOM_SANDBOX_PRIVATE_KEY) {
    return Response.json({ error: 'ANTOM_SANDBOX_PRIVATE_KEY secret not configured' }, { status: 500 });
  }
  let input = {};
  try { input = await request.json(); } catch {}
  const amountSgd = Math.min(Math.max(Number(input.amountSgd) || 68, 1), 10000);
  const cents = String(Math.round(amountSgd * 100));
  const id = crypto.randomUUID();
  const origin = new URL(request.url).origin;
  const body = JSON.stringify({
    productCode: 'CASHIER_PAYMENT',
    productScene: 'CHECKOUT_PAYMENT',
    merchantRegion: 'SG',
    env: { terminalType: 'WEB' },
    paymentRequestId: id,
    paymentAmount: { currency: 'SGD', value: cents },
    paymentRedirectUrl: origin + '/events/annual-dnd-2027-pay-test/?done=1',
    paymentNotifyUrl: origin + '/api/antom/notify',
    order: {
      referenceOrderId: id,
      orderDescription: input.description || 'SUSS DBAC Annual Dinner 2027 (sandbox test)',
      orderAmount: { currency: 'SGD', value: cents },
      buyer: { referenceBuyerId: 'dbac-test-buyer' },
    },
  });
  const uri = '/ams/sandbox/api/v1/payments/createPaymentSession';
  const requestTime = nowIso();
  const content = `POST ${uri}\n${ANTOM_CLIENT_ID}.${requestTime}.${body}`;
  const signature = await signContent(env.ANTOM_SANDBOX_PRIVATE_KEY, content);
  const resp = await fetch(ANTOM_GATEWAY + uri, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json; charset=UTF-8',
      'client-id': ANTOM_CLIENT_ID,
      'request-time': requestTime,
      'signature': `algorithm=RSA256, keyVersion=1, signature=${signature}`,
    },
    body,
  });
  const text = await resp.text();
  let data; try { data = JSON.parse(text); } catch { data = { raw: text }; }
  return Response.json({ httpStatus: resp.status, ...data }, { status: resp.ok ? 200 : 502 });
}
