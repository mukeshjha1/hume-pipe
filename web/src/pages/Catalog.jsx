import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, formatINR, productImage } from '../api';
import { useCart } from '../cart';

export default function Catalog() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [cat, setCat] = useState('');
  const [q, setQ] = useState('');
  const [toast, setToast] = useState('');
  const { add } = useCart();

  useEffect(() => {
    api.getCategories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    const params = {};
    if (cat) params.category = cat;
    if (q.trim()) params.q = q.trim();
    api.getProducts(params).then(setProducts).catch(() => setProducts([]));
  }, [cat, q]);

  const materials = useMemo(() => [...new Set(products.map((p) => p.material))], [products]);

  return (
    <section className="section shell">
      <div className="section-head">
        <div>
          <h2>Pipe catalogue</h2>
          <p>Tap a pipe to zoom the photo, compare specs, then add what your site needs.</p>
        </div>
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <input
          placeholder="Search by name, material…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          style={{ maxWidth: 420 }}
        />
      </div>

      <div className="filters">
        <button type="button" className={`chip ${!cat ? 'active' : ''}`} onClick={() => setCat('')}>
          All
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`chip ${cat === c.slug ? 'active' : ''}`}
            onClick={() => setCat(c.slug)}
          >
            {c.name}
          </button>
        ))}
      </div>

      {materials.length ? (
        <p className="meta" style={{ marginBottom: '1rem' }}>
          Showing {products.length} in-stock pipes · materials: {materials.join(', ')}
        </p>
      ) : null}

      <div className="product-grid">
        {products.map((p, i) => (
          <article key={p.id} className="product" style={{ animationDelay: `${i * 0.04}s` }}>
            <Link to={`/product/${p.slug}`}>
              {productImage(p) ? (
                <img src={productImage(p)} alt={p.name} className="product-photo" />
              ) : (
                <div className="pipe-preview" style={{ '--pipe-color': p.accent_color }} />
              )}
            </Link>
            <div className="meta">{p.category_name}</div>
            <h3>
              <Link to={`/product/${p.slug}`}>{p.name}</Link>
            </h3>
            <div className="meta">
              Ø{Number(p.diameter_mm)}mm · wall {p.wall_thickness_mm || '—'}mm · {Number(p.length_m)}m /{' '}
              {p.unit}
              <br />
              Rating: {p.pressure_rating || '—'} · Stock: {p.stock}
            </div>
            <p className="meta">{p.description}</p>
            <div className="price-row">
              <div className="price">{formatINR(p.price)}</div>
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                <Link className="btn ghost" to={`/product/${p.slug}`} style={{ padding: '0.65rem 0.85rem' }}>
                  Zoom
                </Link>
                <button
                  className="btn"
                  type="button"
                  onClick={() => {
                    add(p);
                    setToast('Added to cart');
                    setTimeout(() => setToast(''), 1500);
                  }}
                >
                  Add
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
      {!products.length ? (
        <div className="empty">No in-stock pipes match this filter. Admin se naye pipes add karein.</div>
      ) : null}
      {toast ? <div className="toast">{toast}</div> : null}
    </section>
  );
}
