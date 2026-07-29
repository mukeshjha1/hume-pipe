import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, formatINR, productImage } from '../api';

const blank = {
  name: '',
  slug: '',
  category_id: '',
  material: 'PVC',
  diameter_mm: '20',
  length_m: '6',
  wall_thickness_mm: '',
  pressure_rating: '',
  unit: 'piece',
  price: '',
  stock: '100',
  description: '',
  image_url: '',
  accent_color: '#B87333',
  is_active: '1',
};

export function AdminProducts() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(blank);
  const [editId, setEditId] = useState(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [saving, setSaving] = useState(false);

  function load() {
    Promise.all([api.adminProducts(), api.getCategories()])
      .then(([list, cats]) => {
        setProducts(list);
        setCategories(cats);
        if (!form.category_id && cats[0]) {
          setForm((f) => ({ ...f, category_id: String(cats[0].id) }));
        }
      })
      .catch(() => navigate('/admin/login'));
  }

  useEffect(() => {
    if (!localStorage.getItem('humepipe_admin_token')) {
      navigate('/admin/login');
      return;
    }
    load();
  }, [navigate]);

  const previewSrc = useMemo(() => {
    if (preview) return preview;
    if (form.image_url) return form.image_url.startsWith('http') ? form.image_url : form.image_url;
    return '';
  }, [preview, form.image_url]);

  function setField(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function startEdit(p) {
    setEditId(p.id);
    setFile(null);
    setPreview('');
    setForm({
      name: p.name,
      slug: p.slug,
      category_id: String(p.category_id),
      material: p.material,
      diameter_mm: String(p.diameter_mm),
      length_m: String(p.length_m),
      wall_thickness_mm: p.wall_thickness_mm != null ? String(p.wall_thickness_mm) : '',
      pressure_rating: p.pressure_rating || '',
      unit: p.unit,
      price: String(p.price),
      stock: String(p.stock),
      description: p.description || '',
      image_url: productImage(p) || '',
      accent_color: p.accent_color || '#B87333',
      is_active: String(p.is_active ? 1 : 0),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetForm() {
    setEditId(null);
    setFile(null);
    setPreview('');
    setForm({
      ...blank,
      category_id: categories[0] ? String(categories[0].id) : '',
    });
  }

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMsg('');
    try {
      await api.saveProduct(
        {
          ...form,
          image_url: file ? undefined : form.image_url?.startsWith('http') ? form.image_url : undefined,
        },
        file,
        editId
      );
      setMsg(editId ? 'Pipe updated — storefront will refresh' : 'Pipe added to catalogue');
      resetForm();
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(id, name) {
    if (!window.confirm(`Delete "${name}"? If it was ordered earlier, it will be hidden instead.`)) return;
    try {
      const res = await api.deleteProduct(id);
      setMsg(res.soft ? 'Pipe hidden (had order history)' : 'Pipe deleted');
      if (editId === id) resetForm();
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="admin-shell">
      <div className="shell" style={{ paddingBottom: '3rem' }}>
        <div className="admin-top">
          <div>
            <div className="brand">
              HUME<span>PIPE</span>
            </div>
            <div className="meta">Manage catalogue — add, edit, delete pipes</div>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Link className="btn ghost" to="/admin">
              Orders
            </Link>
            <Link className="btn ghost" to="/catalog">
              View storefront
            </Link>
          </div>
        </div>

        {msg ? <div className="success-banner">{msg}</div> : null}
        {error ? <p style={{ color: '#d0887a' }}>{error}</p> : null}

        <div className="admin-layout">
          <form className="panel form-grid" onSubmit={submit}>
            <h3 style={{ gridColumn: '1/-1', margin: 0, fontFamily: 'var(--font-display)' }}>
              {editId ? `Edit pipe #${editId}` : 'Add new pipe'}
            </h3>
            <label>
              Name
              <input required value={form.name} onChange={(e) => setField('name', e.target.value)} />
            </label>
            <label>
              Category
              <select
                required
                value={form.category_id}
                onChange={(e) => setField('category_id', e.target.value)}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Material
              <input required value={form.material} onChange={(e) => setField('material', e.target.value)} />
            </label>
            <label>
              Diameter (mm)
              <input
                required
                type="number"
                step="0.01"
                value={form.diameter_mm}
                onChange={(e) => setField('diameter_mm', e.target.value)}
              />
            </label>
            <label>
              Length (m)
              <input
                required
                type="number"
                step="0.01"
                value={form.length_m}
                onChange={(e) => setField('length_m', e.target.value)}
              />
            </label>
            <label>
              Wall (mm)
              <input
                type="number"
                step="0.01"
                value={form.wall_thickness_mm}
                onChange={(e) => setField('wall_thickness_mm', e.target.value)}
              />
            </label>
            <label>
              Pressure rating
              <input value={form.pressure_rating} onChange={(e) => setField('pressure_rating', e.target.value)} />
            </label>
            <label>
              Unit
              <input value={form.unit} onChange={(e) => setField('unit', e.target.value)} />
            </label>
            <label>
              Price (₹)
              <input
                required
                type="number"
                step="0.01"
                value={form.price}
                onChange={(e) => setField('price', e.target.value)}
              />
            </label>
            <label>
              Stock
              <input
                required
                type="number"
                value={form.stock}
                onChange={(e) => setField('stock', e.target.value)}
              />
            </label>
            <label>
              Visible
              <select value={form.is_active} onChange={(e) => setField('is_active', e.target.value)}>
                <option value="1">Yes (active)</option>
                <option value="0">No (hidden)</option>
              </select>
            </label>
            <label>
              Accent colour
              <input type="color" value={form.accent_color} onChange={(e) => setField('accent_color', e.target.value)} />
            </label>
            <label className="full">
              Image URL (or upload below)
              <input
                value={form.image_url}
                onChange={(e) => setField('image_url', e.target.value)}
                placeholder="https://..."
              />
            </label>
            <label className="full">
              Upload pipe image
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  setFile(f || null);
                  setPreview(f ? URL.createObjectURL(f) : '');
                }}
              />
            </label>
            {previewSrc ? (
              <div className="full">
                <img src={previewSrc} alt="Preview" className="admin-thumb-lg" />
              </div>
            ) : null}
            <label className="full">
              Description
              <textarea rows={3} value={form.description} onChange={(e) => setField('description', e.target.value)} />
            </label>
            <div className="full" style={{ display: 'flex', gap: '0.75rem' }}>
              <button className="btn" disabled={saving}>
                {saving ? 'Saving…' : editId ? 'Update pipe' : 'Add pipe'}
              </button>
              {editId ? (
                <button className="btn ghost" type="button" onClick={resetForm}>
                  Cancel edit
                </button>
              ) : null}
            </div>
          </form>

          <div className="panel">
            <h3 style={{ marginTop: 0, fontFamily: 'var(--font-display)' }}>
              All pipes ({products.length})
            </h3>
            <p className="meta">Stock 0 / inactive pipes stay hidden on the customer site.</p>
            <div className="admin-product-list">
              {products.map((p) => (
                <div key={p.id} className="admin-product-row">
                  <img
                    src={productImage(p) || ''}
                    alt=""
                    className="admin-thumb"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                  <div style={{ flex: 1 }}>
                    <strong>{p.name}</strong>
                    <div className="meta">
                      {p.category_name} · stock {p.stock} · {formatINR(p.price)}
                      {!p.is_active || p.stock <= 0 ? ' · HIDDEN from storefront' : ''}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <button type="button" className="btn ghost" style={{ padding: '0.4rem 0.7rem' }} onClick={() => startEdit(p)}>
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn ghost"
                      style={{ padding: '0.4rem 0.7rem', color: '#d0887a' }}
                      onClick={() => remove(p.id, p.name)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
