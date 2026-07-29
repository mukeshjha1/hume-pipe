import nodemailer from 'nodemailer';
import pool from '../config/db.js';
import { formatMoney } from './pricing.js';

function buildEmailHtml(order, items) {
  const rows = items
    .map(
      (i) => `
      <tr>
        <td style="padding:10px;border-bottom:1px solid #e8e4dc;">${i.product_name}</td>
        <td style="padding:10px;border-bottom:1px solid #e8e4dc;">${i.material} · Ø${i.diameter_mm}mm · ${i.length_m}m</td>
        <td style="padding:10px;border-bottom:1px solid #e8e4dc;text-align:right;">${i.quantity}</td>
        <td style="padding:10px;border-bottom:1px solid #e8e4dc;text-align:right;">${formatMoney(i.unit_price)}</td>
        <td style="padding:10px;border-bottom:1px solid #e8e4dc;text-align:right;">${formatMoney(i.line_total)}</td>
      </tr>`
    )
    .join('');

  return `
  <div style="font-family:Georgia,serif;background:#1a1f1c;padding:32px;color:#f4efe6;">
    <div style="max-width:640px;margin:0 auto;background:#243028;border-radius:4px;overflow:hidden;">
      <div style="padding:28px 32px;border-bottom:3px solid #c4a574;">
        <div style="font-size:28px;letter-spacing:0.08em;color:#c4a574;">HUMEpipe</div>
        <div style="margin-top:8px;opacity:0.8;">Order confirmed — ${order.order_number}</div>
      </div>
      <div style="padding:28px 32px;">
        <p><strong>${order.customer_name}</strong><br/>
        ${order.customer_phone}${order.customer_email ? `<br/>${order.customer_email}` : ''}<br/>
        ${order.customer_address}<br/>
        ${order.customer_city}, ${order.customer_state} — ${order.customer_pincode}</p>
        <table style="width:100%;border-collapse:collapse;margin-top:20px;font-size:14px;">
          <thead>
            <tr style="background:#1a1f1c;">
              <th style="padding:10px;text-align:left;">Pipe</th>
              <th style="padding:10px;text-align:left;">Spec</th>
              <th style="padding:10px;text-align:right;">Qty</th>
              <th style="padding:10px;text-align:right;">Rate</th>
              <th style="padding:10px;text-align:right;">Amount</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
        <div style="margin-top:24px;padding-top:16px;border-top:1px solid #3a4540;text-align:right;line-height:1.8;">
          <div>Pipe cost: <strong>${formatMoney(order.subtotal)}</strong></div>
          <div>Shipping / freight: <strong>${formatMoney(order.shipping_charge)}</strong></div>
          <div>GST (${order.gst_percent}%): <strong>${formatMoney(order.gst_amount)}</strong></div>
          <div style="font-size:20px;color:#c4a574;margin-top:8px;">Total: ${formatMoney(order.total_amount)}</div>
        </div>
      </div>
    </div>
  </div>`;
}

async function logNotification(orderId, channel, recipient, status, payload) {
  await pool.execute(
    `INSERT INTO notification_logs (order_id, channel, recipient, status, payload)
     VALUES (:orderId, :channel, :recipient, :status, :payload)`,
    { orderId, channel, recipient, status, payload: String(payload).slice(0, 5000) }
  );
}

export async function sendOrderEmails(order, items) {
  const html = buildEmailHtml(order, items);
  const subject = `HumePipe Order ${order.order_number} — ${formatMoney(order.total_amount)}`;
  const mode = process.env.NOTIFY_MODE || 'mock';
  const adminEmail = process.env.ADMIN_NOTIFY_EMAIL || process.env.ADMIN_EMAIL;
  const customerEmail = order.customer_email;

  if (mode !== 'live') {
    console.log('\n[MOCK Email]', subject);
    console.log('To admin:', adminEmail, '| customer:', customerEmail || '(none)');
    await logNotification(order.id, 'email', adminEmail, 'mock', subject);
    if (customerEmail) {
      await logNotification(order.id, 'email', customerEmail, 'mock', subject);
    }
    return { sent: true, mode: 'mock' };
  }

  const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, MAIL_FROM } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    await logNotification(order.id, 'email', adminEmail, 'failed', 'Missing SMTP config');
    return { sent: false, mode: 'live', error: 'Missing SMTP config' };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT || 587),
      secure: SMTP_SECURE === 'true',
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    });

    await transporter.sendMail({
      from: MAIL_FROM || SMTP_USER,
      to: adminEmail,
      subject: `[Admin] ${subject}`,
      html,
    });

    if (customerEmail) {
      await transporter.sendMail({
        from: MAIL_FROM || SMTP_USER,
        to: customerEmail,
        subject,
        html,
      });
      await logNotification(order.id, 'email', customerEmail, 'sent', subject);
    }

    await logNotification(order.id, 'email', adminEmail, 'sent', subject);
    return { sent: true, mode: 'live' };
  } catch (err) {
    console.error('Email send failed:', err.message);
    await logNotification(order.id, 'email', adminEmail, 'failed', err.message);
    return { sent: false, mode: 'live', error: err.message };
  }
}
