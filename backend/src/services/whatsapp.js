import twilio from 'twilio';
import pool from '../config/db.js';
import { formatMoney } from './pricing.js';

function buildWhatsAppBody(order, items) {
  const lines = items
    .map(
      (i) =>
        `• ${i.product_name} × ${i.quantity} = ${formatMoney(i.line_total)}`
    )
    .join('\n');

  return (
    `*HumePipe — New Order*\n` +
    `Order: *${order.order_number}*\n` +
    `Customer: ${order.customer_name}\n` +
    `Phone: ${order.customer_phone}\n` +
    `City: ${order.customer_city}, ${order.customer_pincode}\n\n` +
    `*Items*\n${lines}\n\n` +
    `Pipe subtotal: ${formatMoney(order.subtotal)}\n` +
    `Shipping: ${formatMoney(order.shipping_charge)}\n` +
    `GST (${order.gst_percent}%): ${formatMoney(order.gst_amount)}\n` +
    `*Total: ${formatMoney(order.total_amount)}*`
  );
}

async function logNotification(orderId, channel, recipient, status, payload) {
  await pool.execute(
    `INSERT INTO notification_logs (order_id, channel, recipient, status, payload)
     VALUES (:orderId, :channel, :recipient, :status, :payload)`,
    { orderId, channel, recipient, status, payload }
  );
}

export async function sendWhatsAppOrderAlert(order, items) {
  const body = buildWhatsAppBody(order, items);
  const mode = process.env.NOTIFY_MODE || 'mock';
  const adminTo = process.env.ADMIN_WHATSAPP || 'whatsapp:+919999999999';
  const customerPhone = order.customer_phone.replace(/\s+/g, '');
  const customerTo = customerPhone.startsWith('whatsapp:')
    ? customerPhone
    : `whatsapp:+91${customerPhone.replace(/^(\+91|91)/, '').replace(/\D/g, '')}`;

  if (mode !== 'live') {
    console.log('\n[MOCK WhatsApp → Admin]\n', body);
    console.log('[MOCK WhatsApp → Customer]', customerTo);
    await logNotification(order.id, 'whatsapp', adminTo, 'mock', body);
    await logNotification(order.id, 'whatsapp', customerTo, 'mock', body);
    return { sent: true, mode: 'mock' };
  }

  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_WHATSAPP_FROM;

  if (!sid || !token || !from) {
    await logNotification(order.id, 'whatsapp', adminTo, 'failed', 'Missing Twilio config');
    return { sent: false, mode: 'live', error: 'Missing Twilio config' };
  }

  try {
    const client = twilio(sid, token);
    const customerMsg =
      `Thank you ${order.customer_name}!\n` +
      `Your HumePipe order *${order.order_number}* is confirmed.\n` +
      `Total: ${formatMoney(order.total_amount)}\n` +
      `We will contact you shortly for delivery.`;

    await client.messages.create({ from, to: adminTo, body });
    await client.messages.create({ from, to: customerTo, body: customerMsg });
    await logNotification(order.id, 'whatsapp', adminTo, 'sent', body);
    await logNotification(order.id, 'whatsapp', customerTo, 'sent', customerMsg);
    return { sent: true, mode: 'live' };
  } catch (err) {
    console.error('WhatsApp send failed:', err.message);
    await logNotification(order.id, 'whatsapp', adminTo, 'failed', err.message);
    return { sent: false, mode: 'live', error: err.message };
  }
}
