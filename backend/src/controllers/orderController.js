import pool from '../config/db.js';
import { calculateOrderTotals } from '../services/pricing.js';
import { sendWhatsAppOrderAlert } from '../services/whatsapp.js';
import { sendOrderEmails } from '../services/email.js';

function nextOrderNumber() {
  const d = new Date();
  const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `HP-${stamp}-${rand}`;
}

export async function quoteOrder(req, res) {
  try {
    const { items } = req.body;
    if (!Array.isArray(items) || !items.length) {
      return res.status(400).json({ error: 'Add at least one pipe' });
    }

    const lineItems = [];
    for (const item of items) {
      const [rows] = await pool.execute(
        'SELECT * FROM products WHERE id = :id AND is_active = 1',
        { id: item.product_id }
      );
      if (!rows.length) {
        return res.status(400).json({ error: `Product ${item.product_id} not found` });
      }
      const product = rows[0];
      const quantity = Math.max(1, Number(item.quantity) || 1);
      const unitPrice = Number(product.price);
      lineItems.push({
        product_id: product.id,
        product_name: product.name,
        material: product.material,
        diameter_mm: Number(product.diameter_mm),
        length_m: Number(product.length_m),
        unit_price: unitPrice,
        quantity,
        line_total: Math.round(unitPrice * quantity * 100) / 100,
      });
    }

    const totals = calculateOrderTotals(lineItems);
    res.json({
      items: lineItems,
      ...totals,
      breakdown: {
        pipe_cost: totals.subtotal,
        shipping: totals.shippingCharge,
        gst_percent: totals.gstPercent,
        gst: totals.gstAmount,
        grand_total: totals.totalAmount,
        note:
          totals.shippingCharge === 0
            ? 'Free shipping applied (order above threshold)'
            : 'Flat freight charges applied',
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Quote failed' });
  }
}

export async function createOrder(req, res) {
  const conn = await pool.getConnection();
  try {
    const {
      customer_name,
      customer_phone,
      customer_email,
      customer_address,
      customer_city,
      customer_state,
      customer_pincode,
      notes,
      items,
    } = req.body;

    if (!customer_name || !customer_phone || !customer_address || !customer_city || !customer_state || !customer_pincode) {
      return res.status(400).json({ error: 'Customer name, phone, and full address are required' });
    }
    if (!Array.isArray(items) || !items.length) {
      return res.status(400).json({ error: 'Cart is empty' });
    }

    await conn.beginTransaction();

    const lineItems = [];
    for (const item of items) {
      const [rows] = await conn.execute(
        'SELECT * FROM products WHERE id = :id AND is_active = 1 FOR UPDATE',
        { id: item.product_id }
      );
      if (!rows.length) throw new Error(`Product ${item.product_id} not available`);
      const product = rows[0];
      const quantity = Math.max(1, Number(item.quantity) || 1);
      if (product.stock < quantity) {
        throw new Error(`Insufficient stock for ${product.name}`);
      }
      const unitPrice = Number(product.price);
      lineItems.push({
        product_id: product.id,
        product_name: product.name,
        material: product.material,
        diameter_mm: Number(product.diameter_mm),
        length_m: Number(product.length_m),
        unit_price: unitPrice,
        quantity,
        line_total: Math.round(unitPrice * quantity * 100) / 100,
      });
      await conn.execute('UPDATE products SET stock = stock - :q WHERE id = :id', {
        q: quantity,
        id: product.id,
      });
      await conn.execute(
        'UPDATE products SET is_active = 0 WHERE id = :id AND stock <= 0',
        { id: product.id }
      );
    }

    const totals = calculateOrderTotals(lineItems);
    const orderNumber = nextOrderNumber();

    const [orderResult] = await conn.execute(
      `INSERT INTO orders
        (order_number, customer_name, customer_phone, customer_email, customer_address,
         customer_city, customer_state, customer_pincode, notes, subtotal, shipping_charge,
         gst_percent, gst_amount, total_amount)
       VALUES
        (:order_number, :customer_name, :customer_phone, :customer_email, :customer_address,
         :customer_city, :customer_state, :customer_pincode, :notes, :subtotal, :shipping_charge,
         :gst_percent, :gst_amount, :total_amount)`,
      {
        order_number: orderNumber,
        customer_name,
        customer_phone,
        customer_email: customer_email || null,
        customer_address,
        customer_city,
        customer_state,
        customer_pincode,
        notes: notes || null,
        subtotal: totals.subtotal,
        shipping_charge: totals.shippingCharge,
        gst_percent: totals.gstPercent,
        gst_amount: totals.gstAmount,
        total_amount: totals.totalAmount,
      }
    );

    const orderId = orderResult.insertId;
    for (const li of lineItems) {
      await conn.execute(
        `INSERT INTO order_items
          (order_id, product_id, product_name, material, diameter_mm, length_m, unit_price, quantity, line_total)
         VALUES
          (:order_id, :product_id, :product_name, :material, :diameter_mm, :length_m, :unit_price, :quantity, :line_total)`,
        { order_id: orderId, ...li }
      );
    }

    await conn.commit();

    const order = {
      id: orderId,
      order_number: orderNumber,
      customer_name,
      customer_phone,
      customer_email: customer_email || null,
      customer_address,
      customer_city,
      customer_state,
      customer_pincode,
      subtotal: totals.subtotal,
      shipping_charge: totals.shippingCharge,
      gst_percent: totals.gstPercent,
      gst_amount: totals.gstAmount,
      total_amount: totals.totalAmount,
    };

    const [wa, mail] = await Promise.all([
      sendWhatsAppOrderAlert(order, lineItems),
      sendOrderEmails(order, lineItems),
    ]);

    await pool.execute(
      'UPDATE orders SET whatsapp_sent = :w, email_sent = :e WHERE id = :id',
      { w: wa.sent ? 1 : 0, e: mail.sent ? 1 : 0, id: orderId }
    );

    res.status(201).json({
      order,
      items: lineItems,
      breakdown: {
        pipe_cost: totals.subtotal,
        shipping: totals.shippingCharge,
        gst_percent: totals.gstPercent,
        gst: totals.gstAmount,
        grand_total: totals.totalAmount,
      },
      notifications: { whatsapp: wa, email: mail },
    });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(400).json({ error: err.message || 'Order failed' });
  } finally {
    conn.release();
  }
}

export async function listOrders(req, res) {
  try {
    const { status } = req.query;
    let sql = 'SELECT * FROM orders';
    const params = {};
    if (status) {
      sql += ' WHERE status = :status';
      params.status = status;
    }
    sql += ' ORDER BY created_at DESC';
    const [rows] = await pool.execute(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load orders' });
  }
}

export async function getOrder(req, res) {
  try {
    const [orders] = await pool.execute(
      'SELECT * FROM orders WHERE id = :id OR order_number = :num LIMIT 1',
      { id: Number(req.params.id) || 0, num: req.params.id }
    );
    if (!orders.length) return res.status(404).json({ error: 'Order not found' });

    const order = orders[0];
    const [items] = await pool.execute(
      'SELECT * FROM order_items WHERE order_id = :id',
      { id: order.id }
    );
    const [logs] = await pool.execute(
      'SELECT * FROM notification_logs WHERE order_id = :id ORDER BY created_at DESC',
      { id: order.id }
    );

    res.json({
      ...order,
      items,
      notifications: logs,
      breakdown: {
        pipe_cost: Number(order.subtotal),
        shipping: Number(order.shipping_charge),
        gst_percent: Number(order.gst_percent),
        gst: Number(order.gst_amount),
        grand_total: Number(order.total_amount),
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load order' });
  }
}

export async function updateOrderStatus(req, res) {
  try {
    const { status } = req.body;
    const allowed = ['pending', 'confirmed', 'dispatched', 'delivered', 'cancelled'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    await pool.execute('UPDATE orders SET status = :status WHERE id = :id', {
      status,
      id: req.params.id,
    });
    res.json({ updated: true, status });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update status' });
  }
}

export async function dashboardStats(_req, res) {
  try {
    const [[summary]] = await pool.query(`
      SELECT
        COUNT(*) AS total_orders,
        COALESCE(SUM(total_amount),0) AS revenue,
        COALESCE(SUM(subtotal),0) AS pipe_revenue,
        COALESCE(SUM(shipping_charge),0) AS shipping_collected,
        COALESCE(SUM(gst_amount),0) AS gst_collected,
        SUM(status = 'pending') AS pending_orders
      FROM orders
    `);
    const [recent] = await pool.query(
      'SELECT id, order_number, customer_name, total_amount, status, created_at FROM orders ORDER BY created_at DESC LIMIT 8'
    );
    const [topPipes] = await pool.query(`
      SELECT product_name, material, SUM(quantity) AS qty_sold, SUM(line_total) AS revenue
      FROM order_items
      GROUP BY product_name, material
      ORDER BY qty_sold DESC
      LIMIT 5
    `);
    res.json({ summary, recent, topPipes });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load dashboard' });
  }
}
