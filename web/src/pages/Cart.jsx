import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { api, formatINR, productImage } from '../api';
import { useCart } from '../cart';

export default function Cart() {
  const { items, setQty, remove } = useCart();
  const [quote, setQuote] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!items.length) {
      setQuote(null);
      return;
    }
    api
      .quote(items.map((i) => ({ product_id: i.product_id, quantity: i.quantity })))
      .then(setQuote)
      .catch((e) => setError(e.message));
  }, [items]);

  if (!items.length) {
    return (
      <section className="section shell">
        <div className="empty panel">
          <h2>Your cart is empty</h2>
          <p>Pick pipes from the catalogue to build an order.</p>
          <Link className="btn" to="/catalog" style={{ marginTop: '1rem' }}>
            Browse catalogue
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="section shell">
      <div className="section-head">
        <div>
          <h2>Cart</h2>
          <p>Live quote with pipe cost, freight and GST before you confirm.</p>
        </div>
      </div>
      {error ? <p style={{ color: '#d0887a' }}>{error}</p> : null}
      <div className="cart-layout">
        <div className="panel">
          {items.map((item) => {
            const img = productImage(item);
            return (
              <div className="line" key={item.product_id}>
                {img ? (
                  <img src={img} alt={item.name} className="cart-thumb" />
                ) : (
                  <div
                    className="pipe-preview line-thumb"
                    style={{ '--pipe-color': item.accent_color || '#7A7A72' }}
                  />
                )}
                <div>
                  <strong>
                    <Link to={`/product/${item.product_id}`}>{item.name}</Link>
                  </strong>
                  <div className="meta">
                    {item.material} · Ø{item.diameter_mm}mm · {formatINR(item.price)} / unit
                  </div>
                  <div className="qty" style={{ marginTop: '0.5rem' }}>
                    <button type="button" onClick={() => setQty(item.product_id, item.quantity - 1)}>
                      −
                    </button>
                    <span style={{ width: 36, textAlign: 'center' }}>{item.quantity}</span>
                    <button type="button" onClick={() => setQty(item.product_id, item.quantity + 1)}>
                      +
                    </button>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="price" style={{ fontSize: '1.1rem' }}>
                    {formatINR(item.price * item.quantity)}
                  </div>
                  <button
                    type="button"
                    className="btn ghost"
                    style={{ marginTop: '0.5rem', padding: '0.35rem 0.6rem' }}
                    onClick={() => remove(item.product_id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <aside className="panel">
          <h3 style={{ marginTop: 0, fontFamily: 'var(--font-display)' }}>Cost breakdown</h3>
          {quote ? (
            <div className="totals">
              <div>
                <span>Pipe cost</span>
                <span>{formatINR(quote.breakdown.pipe_cost)}</span>
              </div>
              <div>
                <span>Shipping / freight</span>
                <span>{formatINR(quote.breakdown.shipping)}</span>
              </div>
              <div>
                <span>GST ({quote.breakdown.gst_percent}%)</span>
                <span>{formatINR(quote.breakdown.gst)}</span>
              </div>
              <div className="grand">
                <span>Grand total</span>
                <strong>{formatINR(quote.breakdown.grand_total)}</strong>
              </div>
              <p className="meta">{quote.breakdown.note}</p>
            </div>
          ) : (
            <p className="meta">Calculating…</p>
          )}
          <Link className="btn" to="/checkout" style={{ width: '100%', marginTop: '1.25rem' }}>
            Proceed to order
          </Link>
        </aside>
      </div>
    </section>
  );
}
