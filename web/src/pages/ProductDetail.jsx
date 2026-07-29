import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, formatINR, productImage } from '../api';
import { useCart } from '../cart';
import ImageZoom from '../components/ImageZoom';

export default function ProductDetail() {
  const { idOrSlug } = useParams();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const { add } = useCart();

  useEffect(() => {
    api
      .getProduct(idOrSlug)
      .then(setProduct)
      .catch((e) => setError(e.message));
  }, [idOrSlug]);

  if (error) {
    return (
      <section className="section shell">
        <div className="panel empty">
          <h2>Pipe unavailable</h2>
          <p>{error}</p>
          <Link className="btn" to="/catalog">
            Back to catalogue
          </Link>
        </div>
      </section>
    );
  }

  if (!product) return <div className="section shell meta">Loading pipe…</div>;

  return (
    <section className="section shell">
      <Link to="/catalog" className="meta">
        ← Catalogue
      </Link>
      <div className="product-detail" style={{ marginTop: '1.25rem' }}>
        <ImageZoom
          src={productImage(product)}
          alt={product.name}
          accent={product.accent_color}
        />
        <div>
          <div className="meta">{product.category_name}</div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 500, margin: '0.35rem 0 0.75rem', fontSize: 'clamp(1.8rem, 4vw, 2.8rem)' }}>
            {product.name}
          </h1>
          <p className="meta" style={{ fontSize: '1rem', lineHeight: 1.6 }}>
            {product.description}
          </p>
          <div className="spec-grid">
            <div>
              <small>Material</small>
              <strong>{product.material}</strong>
            </div>
            <div>
              <small>Diameter</small>
              <strong>Ø{Number(product.diameter_mm)} mm</strong>
            </div>
            <div>
              <small>Length</small>
              <strong>{Number(product.length_m)} m</strong>
            </div>
            <div>
              <small>Wall</small>
              <strong>{product.wall_thickness_mm ? `${product.wall_thickness_mm} mm` : '—'}</strong>
            </div>
            <div>
              <small>Rating</small>
              <strong>{product.pressure_rating || '—'}</strong>
            </div>
            <div>
              <small>Stock left</small>
              <strong>{product.stock}</strong>
            </div>
          </div>
          <div className="price" style={{ margin: '1.25rem 0', fontSize: '2rem' }}>
            {formatINR(product.price)}
            <span className="meta" style={{ marginLeft: 8, fontSize: '0.9rem' }}>
              / {product.unit}
            </span>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <div className="qty">
              <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))}>
                −
              </button>
              <span style={{ width: 40, textAlign: 'center' }}>{qty}</span>
              <button type="button" onClick={() => setQty((q) => Math.min(product.stock, q + 1))}>
                +
              </button>
            </div>
            <button
              className="btn"
              type="button"
              onClick={() => {
                add(product, qty);
                setToast('Added to cart');
                setTimeout(() => setToast(''), 1600);
              }}
            >
              Add to cart
            </button>
          </div>
        </div>
      </div>
      {toast ? <div className="toast">{toast}</div> : null}
    </section>
  );
}
