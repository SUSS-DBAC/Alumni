// POST /api/register — save Annual D&D 2027 registration to D1, notify by email,
// return Antom hosted checkout URL.
import { ANTOM_CLIENT_ID, ANTOM_GATEWAY, signContent, nowIso } from './antom/_antom.js';

const PRICES = { individual: 68, guest: 168, table: 8888 };

async function ensureTable(db) {
  await db.prepare(`CREATE TABLE IF NOT EXISTS registrations (
    id TEXT PRIMARY KEY, created_at TEXT, name_en TEXT, name_zh TEXT, cohort TEXT,
    identity TEXT, grad_year TEXT, email TEXT, mobile TEXT, ticket_type TEXT,
    guest_count INTEGER, guest_names TEXT, dietary TEXT, remarks TEXT,
    amount_sgd REAL, payment_status TEXT DEFAULT 'pending', payment_method TEXT,
    payment_id TEXT, paid_at TEXT)`).run();
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) return Response.json({ error: 'DB binding not configured' }, { status: 500 });
  if (!env.ANTOM_PRIVATE_KEY) return Response.json({ error: 'ANTOM_PRIVATE_KEY not configured' }, { status: 500 });
  let f = {};
  try { f = await request.json(); } catch {}
  const ticketType = ['individual', 'table', 'donate'].includes(f.ticketType) ? f.ticketType : 'individual';
  const guestCount = Math.min(Math.max(parseInt(f.guestCount) || 0, 0), 10);
  let amount = 0;
  if (ticketType === 'individual') amount = PRICES.individual + guestCount * PRICES.guest;
  else if (ticketType === 'table') amount = PRICES.table;
  else amount = Math.min(Math.max(Number(f.donateAmount) || 0, 1), 100000);
  if (!f.nameEn && !f.nameZh) return Response.json({ error: 'name required' }, { status: 400 });
  if (!f.email) return Response.json({ error: 'email required' }, { status: 400 });

  const id = crypto.randomUUID();
  await ensureTable(env.DB);
  await env.DB.prepare(`INSERT INTO registrations
    (id, created_at, name_en, name_zh, cohort, identity, grad_year, email, mobile,
     ticket_type, guest_count, guest_names, dietary, remarks, amount_sgd, payment_method)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
    .bind(id, nowIso(), f.nameEn || '', f.nameZh || '', f.cohort || '', f.identity || '',
      f.gradYear || '', f.email, f.mobile || '', ticketType, guestCount,
      f.guestNames || '', f.dietary || '', f.remarks || '', amount, f.paymentMethod === 'giving' ? 'giving.sg' : 'antom').run();

  // Email notification (best effort)
  if (env.RESEND_API_KEY) {
    try {
      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: 'DBAC <noreply@sussdba.org>',
          to: ['sussdba@gmail.com'],
          subject: `年会报名：${f.nameZh || f.nameEn} · S$${amount} · ${ticketType}`,
          text: `姓名：${f.nameZh || ''} ${f.nameEn || ''}\n班级：${f.cohort || ''}\n身份：${f.identity || ''}\n邮箱：${f.email}\n手机：${f.mobile || ''}\n票种：${ticketType}，嘉宾 ${guestCount} 位\n嘉宾姓名：${f.guestNames || ''}\n饮食：${f.dietary || ''}\n备注：${f.remarks || ''}\n金额：S$${amount}\n报名ID：${id}\n状态：待付款`,
        }),
      });
    } catch {}
  }

  if (f.paymentMethod === 'giving') {
    return Response.json({ registrationId: id, amountSgd: amount,
      checkoutUrl: 'https://www.giving.sg/donate/campaign/doctor-of-business-administration-community-dbac-activity-fund-2026' });
  }
  // Antom hosted checkout session
  const cents = String(Math.round(amount * 100));
  const origin = new URL(request.url).origin;
  const body = JSON.stringify({
    productCode: 'CASHIER_PAYMENT', productScene: 'CHECKOUT_PAYMENT',
    merchantRegion: 'SG', env: { terminalType: 'WEB' },
    paymentRequestId: id,
    paymentAmount: { currency: 'SGD', value: cents },
    paymentRedirectUrl: origin + '/events/annual-dnd-2027-register/?paid=1',
    paymentNotifyUrl: origin + '/api/antom/notify',
    order: {
      referenceOrderId: id,
      orderDescription: 'SUSS DBAC Annual D&D 2027',
      orderAmount: { currency: 'SGD', value: cents },
      buyer: { referenceBuyerId: id },
    },
  });
  const uri = '/ams/api/v1/payments/createPaymentSession';
  const requestTime = nowIso();
  const signature = await signContent(env.ANTOM_PRIVATE_KEY, `POST ${uri}\n${ANTOM_CLIENT_ID}.${requestTime}.${body}`);
  const resp = await fetch(ANTOM_GATEWAY + uri, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=UTF-8', 'client-id': ANTOM_CLIENT_ID,
      'request-time': requestTime, 'signature': `algorithm=RSA256, keyVersion=1, signature=${signature}` },
    body,
  });
  const data = await resp.json().catch(() => ({}));
  if (!data.normalUrl) return Response.json({ error: 'payment session failed', detail: data.result || data, registrationId: id }, { status: 502 });
  return Response.json({ registrationId: id, amountSgd: amount, checkoutUrl: data.normalUrl });
}
