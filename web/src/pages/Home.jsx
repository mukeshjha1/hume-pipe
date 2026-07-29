import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { api, formatINR, productImage } from '../api';
import { useCart } from '../cart';

export default function Home() {
  const [products, setProducts] = useState([]);
  const { add } = useCart();
  const [toast, setToast] = useState('');

  useEffect(() => {
    api
      .getProducts()
      .then((rows) => setProducts(rows.slice(0, 6)))
      .catch(() => {});
  }, []);

  return (
    <>
      <section className="hero shell">
        <div className="hero-visual" aria-hidden>
          <div className="pipe-field" />
          <div className="pipe-orbit">
            <div className="pipe-ring" />
          </div>
        </div>
        <div className="hero-copy">
          <div className="brand" style={{ marginBottom: '1rem', fontSize: '2rem' }}>
            HUME<span>PIPE</span>
          </div>
          <h1>Pipes chosen with certainty.</h1>
          <p>
            Real RCC Hume pipes — NP2, NP3, NP4 concrete sections. Zoom the yard photos, pick the
            diameter, and order with full cost breakdown.
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Link className="btn" to="/catalog">
              Explore pipes
            </Link>
            <Link className="btn ghost" to="/cart">
              View cart
            </Link>
          </div>
        </div>
      </section>

      <section className="section shell">
        <div className="section-head">
          <div>
            <h2>Featured stock</h2>
            <p>In-stock sizes only — sold-out pipes are removed automatically after orders.</p>
          </div>
          <Link to="/catalog" className="btn ghost">
            Full catalogue
          </Link>
        </div>
        <div className="product-grid">
          {products.map((p, i) => (
            <article key={p.id} className="product" style={{ animationDelay: `${i * 0.06}s` }}>
              <Link to={`/product/${p.slug}`}>
                {productImage(p) ? (
                  <img src={productImage(p)} alt={p.name} className="product-photo" />
                ) : (
                  <div className="pipe-preview" style={{ '--pipe-color': p.accent_color }} />
                )}
              </Link>
              <h3>
                <Link to={`/product/${p.slug}`}>{p.name}</Link>
              </h3>
              <div className="meta">
                {p.material} · Ø{Number(p.diameter_mm)}mm · {Number(p.length_m)}m ·{' '}
                {p.pressure_rating || '—'}
              </div>
              <div className="price-row">
                <div className="price">{formatINR(p.price)}</div>
                <button
                  className="btn"
                  type="button"
                  onClick={() => {
                    add(p);
                    setToast(`${p.name} added`);
                    setTimeout(() => setToast(''), 1800);
                  }}
                >
                  Add
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
      {toast ? <div className="toast">{toast}</div> : null}
    </>
  );
}
