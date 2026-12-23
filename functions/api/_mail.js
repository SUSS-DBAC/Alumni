// Official confirmation email to registrant, cc DBAC mailbox. Best-effort.
export async function sendConfirmation(env, r) {
  if (!env.RESEND_API_KEY || !r?.email) return;
  const name = r.name_zh || r.name_en || '';
  const text = `${name} 您好：

感谢您报名 SUSS DBAC 年度晚宴（2027 年 2 月 27 日，星期六，千禧楼 Qian Xi (Farrer Park) Restaurant，60 Tessensohn Road, Singapore 217664）。

报名金额：S$${r.amount_sgd}
付款状态：已付款

如需修改报名信息，请回复本邮件或联系 sussdba@gmail.com。

此邮件为系统自动发送。
SUSS DBA 校友与研究生社群（DBAC）
sussdba.org

---

Dear ${r.name_en || name},

Thank you for registering for the SUSS DBAC Annual D&D 2027 (Saturday, 27 February 2027, Qian Xi (Farrer Park) Restaurant, 60 Tessensohn Road, Singapore 217664).

Amount: S$${r.amount_sgd}
Payment status: Paid

To amend your registration, please reply to this email or contact sussdba@gmail.com.

This is an automated message.
SUSS DBA Alumni & Graduate Student Community (DBAC)
sussdba.org`;
  try {
    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'DBAC <noreply@sussdba.org>',
        to: [r.email],
        cc: ['sussdba@gmail.com'],
        reply_to: 'sussdba@gmail.com',
        subject: '报名确认 | SUSS DBAC Annual D&D 2027 Registration Confirmation',
        text,
      }),
    });
  } catch {}
}
