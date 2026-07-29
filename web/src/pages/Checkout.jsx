import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, formatINR } from '../api';
import { useCart } from '../cart';

const empty = {
  customer_name: '',
  customer_phone: '',
  customer_email: '',
  customer_address: '',
  customer_city: '',
  customer_state: '',
  customer_pincode: '',
  notes: '',
};

export default function Checkout() {
  const { items, clear } = useCart();
  const [form, setForm] = useState(empty);
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!items.length && !done) navigate('/catalog');
  }, [items, done, navigate]);

  useEffect(() => {
    if (!items.length) return;
    api
      .quote(items.map((i) => ({ product_id: i.product_id, quantity: i.quantity })))
      .then(setQuote)
      .catch(() => {});
  }, [items]);

  function setField(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const result = await api.createOrder({
        ...form,
        items: items.map((i) => ({ product_id: i.product_id, quantity: i.quantity })),
      });
      clear();
      setDone(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <section className="section shell">
        <div className="panel" style={{ maxWidth: 720, margin: '0 auto' }}>
          <div className="success-banner">
            <strong>Order placed — {done.order.order_number}</strong>
            <div className="meta" style={{ marginTop: 6 }}>
              WhatsApp: {done.notifications.whatsapp.mode} · Email: {done.notifications.email.mode}
              {done.notifications.whatsapp.mode === 'mock'
                ? ' (check backend console; set NOTIFY_MODE=live for real sends)'
                : ''}
            </div>
          </div>
          <h2 style={{ fontFamily: 'var(--font-display)', marginTop: 0 }}>Thank you, {done.order.customer_name}</h2>
          <div className="totals">
            <div>
              <span>Pipe cost</span>
              <span>{formatINR(done.breakdown.pipe_cost)}</span>
            </div>
            <div>
              <span>Shipping</span>
              <span>{formatINR(done.breakdown.shipping)}</span>
            </div>
            <div>
              <span>GST</span>
              <span>{formatINR(done.breakdown.gst)}</span>
            </div>
            <div className="grand">
              <span>Total</span>
              <strong>{formatINR(done.breakdown.grand_total)}</strong>
            </div>
          </div>
          <Link className="btn" to="/catalog" style={{ marginTop: '1.25rem' }}>
            Order more pipes
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="section shell">
      <div className="section-head">
        <div>
          <h2>Place order</h2>
          <p>We notify your team on WhatsApp and email as soon as the order is saved.</p>
        </div>
      </div>
      <form className="checkout-layout" onSubmit={submit}>
        <div className="panel form-grid">
          <label>
            Full name
            <input required value={form.customer_name} onChange={(e) => setField('customer_name', e.target.value)} />
          </label>
          <label>
            Phone (WhatsApp)
            <input required value={form.customer_phone} onChange={(e) => setField('customer_phone', e.target.value)} />
          </label>
          <label className="full">
            Email (optional)
            <input
              type="email"
              value={form.customer_email}
              onChange={(e) => setField('customer_email', e.target.value)}
            />
          </label>
          <label className="full">
            Delivery address
            <textarea
              required
              rows={3}
              value={form.customer_address}
              onChange={(e) => setField('customer_address', e.target.value)}
            />
          </label>
          <label>
            City
            <input required value={form.customer_city} onChange={(e) => setField('customer_city', e.target.value)} />
          </label>
          <label>
            State
            <input required value={form.customer_state} onChange={(e) => setField('customer_state', e.target.value)} />
          </label>
          <label>
            Pincode
            <input required value={form.customer_pincode} onChange={(e) => setField('customer_pincode', e.target.value)} />
          </label>
          <label className="full">
            Notes
            <textarea rows={2} value={form.notes} onChange={(e) => setField('notes', e.target.value)} />
          </label>
          {error ? <p style={{ gridColumn: '1/-1', color: '#d0887a' }}>{error}</p> : null}
          <button className="btn full" disabled={loading} style={{ gridColumn: '1/-1' }}>
            {loading ? 'Placing order…' : 'Confirm order'}
          </button>
        </div>

        <aside className="panel">
          <h3 style={{ marginTop: 0, fontFamily: 'var(--font-display)' }}>Summary</h3>
          {items.map((i) => (
            <div key={i.product_id} className="meta" style={{ marginBottom: '0.55rem' }}>
              {i.name} × {i.quantity}
            </div>
          ))}
          {quote ? (
            <div className="totals" style={{ marginTop: '1rem' }}>
              <div>
                <span>Pipes</span>
                <span>{formatINR(quote.breakdown.pipe_cost)}</span>
              </div>
              <div>
                <span>Freight</span>
                <span>{formatINR(quote.breakdown.shipping)}</span>
              </div>
              <div>
                <span>GST</span>
                <span>{formatINR(quote.breakdown.gst)}</span>
              </div>
              <div className="grand">
                <span>Total</span>
                <strong>{formatINR(quote.breakdown.grand_total)}</strong>
              </div>
            </div>
          ) : null}
        </aside>
      </form>
    </section>
  );
}
