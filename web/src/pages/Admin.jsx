import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, formatINR } from '../api';

export function AdminLogin() {
  const [email, setEmail] = useState('admin@humepipe.com');
  const [password, setPassword] = useState('Admin@123');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault();
    try {
      const data = await api.login(email, password);
      localStorage.setItem('humepipe_admin_token', data.token);
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="admin-shell">
      <form className="panel login-box shell" onSubmit={submit}>
        <div className="brand" style={{ marginBottom: '0.5rem' }}>
          HUME<span>PIPE</span>
        </div>
        <h2 style={{ fontFamily: 'var(--font-display)', marginTop: 0 }}>Admin access</h2>
        <p className="meta">Orders, cost breakdowns, WhatsApp & email delivery logs.</p>
        <label style={{ marginTop: '1rem' }}>
          Email
          <input value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label style={{ marginTop: '0.75rem' }}>
          Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error ? <p style={{ color: '#d0887a' }}>{error}</p> : null}
        <button className="btn" style={{ width: '100%', marginTop: '1rem' }}>
          Sign in
        </button>
      </form>
    </div>
  );
}

export function AdminDashboard() {
  const [data, setData] = useState(null);
  const [orders, setOrders] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (!localStorage.getItem('humepipe_admin_token')) {
      navigate('/admin/login');
      return;
    }
    Promise.all([api.dashboard(), api.orders()])
      .then(([dash, list]) => {
        setData(dash);
        setOrders(list);
      })
      .catch(() => navigate('/admin/login'));
  }, [navigate]);

  if (!data) return <div className="section shell meta">Loading admin…</div>;

  const s = data.summary;

  return (
    <div className="admin-shell">
      <div className="shell" style={{ paddingBottom: '3rem' }}>
        <div className="admin-top">
          <div>
            <div className="brand">
              HUME<span>PIPE</span>
            </div>
            <div className="meta">Order operations</div>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Link className="btn" to="/admin/products">
              Manage pipes
            </Link>
            <Link className="btn ghost" to="/">
              Storefront
            </Link>
            <button
              className="btn ghost"
              type="button"
              onClick={() => {
                localStorage.removeItem('humepipe_admin_token');
                navigate('/admin/login');
              }}
            >
              Log out
            </button>
          </div>
        </div>

        <div className="stat-grid">
          <div className="stat">
            <small>Orders</small>
            <strong>{s.total_orders}</strong>
          </div>
          <div className="stat">
            <small>Revenue</small>
            <strong>{formatINR(s.revenue)}</strong>
          </div>
          <div className="stat">
            <small>Pipe cost billed</small>
            <strong>{formatINR(s.pipe_revenue)}</strong>
          </div>
          <div className="stat">
            <small>Freight collected</small>
            <strong>{formatINR(s.shipping_collected)}</strong>
          </div>
          <div className="stat">
            <small>GST collected</small>
            <strong>{formatINR(s.gst_collected)}</strong>
          </div>
          <div className="stat">
            <small>Pending</small>
            <strong>{s.pending_orders}</strong>
          </div>
        </div>

        <div className="admin-layout">
          <div className="panel">
            <h3 style={{ marginTop: 0, fontFamily: 'var(--font-display)' }}>All orders</h3>
            <table>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/admin/orders/${o.id}`)}>
                    <td>{o.order_number}</td>
                    <td>
                      {o.customer_name}
                      <div className="meta">{o.customer_city}</div>
                    </td>
                    <td>{formatINR(o.total_amount)}</td>
                    <td>
                      <span className={`status ${o.status}`}>{o.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!orders.length ? <div className="empty">No orders yet</div> : null}
          </div>

          <div className="panel">
            <h3 style={{ marginTop: 0, fontFamily: 'var(--font-display)' }}>Top pipes</h3>
            {data.topPipes?.length ? (
              data.topPipes.map((p) => (
                <div key={p.product_name} style={{ marginBottom: '0.85rem' }}>
                  <strong>{p.product_name}</strong>
                  <div className="meta">
                    {p.material} · sold {p.qty_sold} · {formatINR(p.revenue)}
                  </div>
                </div>
              ))
            ) : (
              <p className="meta">Sales will appear after the first order.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminOrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const navigate = useNavigate();

  function load() {
    api.order(id).then(setOrder).catch(() => navigate('/admin'));
  }

  useEffect(() => {
    if (!localStorage.getItem('humepipe_admin_token')) {
      navigate('/admin/login');
      return;
    }
    load();
  }, [id]);

  async function setStatus(status) {
    await api.updateStatus(id, status);
    load();
  }

  if (!order) return <div className="section shell meta">Loading…</div>;

  return (
    <div className="admin-shell">
      <div className="shell section">
        <Link to="/admin" className="meta">
          ← Back to dashboard
        </Link>
        <div className="section-head" style={{ marginTop: '1rem' }}>
          <div>
            <h2>{order.order_number}</h2>
            <p>
              {order.customer_name} · {order.customer_phone}
              {order.customer_email ? ` · ${order.customer_email}` : ''}
            </p>
          </div>
          <span className={`status ${order.status}`}>{order.status}</span>
        </div>

        <div className="admin-layout">
          <div className="panel">
            <h3 style={{ marginTop: 0, fontFamily: 'var(--font-display)' }}>Ordered pipes</h3>
            <table>
              <thead>
                <tr>
                  <th>Pipe</th>
                  <th>Spec</th>
                  <th>Qty</th>
                  <th>Rate</th>
                  <th>Line</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((i) => (
                  <tr key={i.id}>
                    <td>{i.product_name}</td>
                    <td>
                      {i.material} Ø{i.diameter_mm}mm · {i.length_m}m
                    </td>
                    <td>{i.quantity}</td>
                    <td>{formatINR(i.unit_price)}</td>
                    <td>{formatINR(i.line_total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="totals" style={{ marginTop: '1.25rem' }}>
              <div>
                <span>Pipe cost</span>
                <span>{formatINR(order.breakdown.pipe_cost)}</span>
              </div>
              <div>
                <span>Shipping / freight</span>
                <span>{formatINR(order.breakdown.shipping)}</span>
              </div>
              <div>
                <span>GST ({order.breakdown.gst_percent}%)</span>
                <span>{formatINR(order.breakdown.gst)}</span>
              </div>
              <div className="grand">
                <span>Customer total</span>
                <strong>{formatINR(order.breakdown.grand_total)}</strong>
              </div>
            </div>
          </div>

          <div>
            <div className="panel" style={{ marginBottom: '1rem' }}>
              <h3 style={{ marginTop: 0, fontFamily: 'var(--font-display)' }}>Delivery</h3>
              <p className="meta">
                {order.customer_address}
                <br />
                {order.customer_city}, {order.customer_state} — {order.customer_pincode}
              </p>
              {order.notes ? <p className="meta">Notes: {order.notes}</p> : null}
              <label style={{ marginTop: '1rem' }}>
                Update status
                <select value={order.status} onChange={(e) => setStatus(e.target.value)}>
                  {['pending', 'confirmed', 'dispatched', 'delivered', 'cancelled'].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="panel">
              <h3 style={{ marginTop: 0, fontFamily: 'var(--font-display)' }}>Notifications</h3>
              {order.notifications?.map((n) => (
                <div key={n.id} style={{ marginBottom: '0.75rem' }}>
                  <strong>
                    {n.channel} · {n.status}
                  </strong>
                  <div className="meta">
                    {n.recipient}
                    <br />
                    {String(n.payload || '').slice(0, 120)}
                  </div>
                </div>
              ))}
              {!order.notifications?.length ? <p className="meta">No logs</p> : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
