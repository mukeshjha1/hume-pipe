import pool from '../config/db.js';

function publicAssetUrl(req, imageUrl) {
  if (!imageUrl) return null;
  if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) return imageUrl;
  const base = `${req.protocol}://${req.get('host')}`;
  return `${base}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;
}

function mapProduct(req, row) {
  return { ...row, image_url: publicAssetUrl(req, row.image_url) };
}

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export async function listCategories(_req, res) {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM categories ORDER BY sort_order ASC, name ASC'
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load categories' });
  }
}

/** Customer catalogue — only active pipes with remaining stock */
export async function listProducts(req, res) {
  try {
    const { category, q, material } = req.query;
    let sql = `
      SELECT p.*, c.name AS category_name, c.slug AS category_slug
      FROM products p
      JOIN categories c ON c.id = p.category_id
      WHERE p.is_active = 1 AND p.stock > 0
    `;
    const params = {};

    if (category) {
      sql += ' AND c.slug = :category';
      params.category = category;
    }
    if (material) {
      sql += ' AND p.material = :material';
      params.material = material;
    }
    if (q) {
      sql += ' AND (p.name LIKE :q OR p.description LIKE :q OR p.material LIKE :q)';
      params.q = `%${q}%`;
    }

    sql += ' ORDER BY c.sort_order ASC, p.diameter_mm ASC, p.name ASC';

    const [rows] = await pool.execute(sql, params);
    res.json(rows.map((r) => mapProduct(req, r)));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load products' });
  }
}

export async function getProduct(req, res) {
  try {
    const [rows] = await pool.execute(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       JOIN categories c ON c.id = p.category_id
       WHERE (p.slug = :slug OR p.id = :id) AND p.is_active = 1 AND p.stock > 0
       LIMIT 1`,
      { slug: req.params.idOrSlug, id: Number(req.params.idOrSlug) || 0 }
    );
    if (!rows.length) return res.status(404).json({ error: 'Product not found or sold out' });
    res.json(mapProduct(req, rows[0]));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load product' });
  }
}

export async function adminListProducts(_req, res) {
  try {
    const [rows] = await pool.execute(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       JOIN categories c ON c.id = p.category_id
       ORDER BY p.updated_at DESC, p.id DESC`
    );
    res.json(rows.map((r) => mapProduct(_req, r)));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load products' });
  }
}

export async function adminUpsertProduct(req, res) {
  try {
    const p = req.body;
    const name = String(p.name || '').trim();
    if (!name || !p.category_id || p.price == null) {
      return res.status(400).json({ error: 'Name, category and price are required' });
    }

    const slug = p.slug?.trim() || slugify(name);
    let imageUrl = p.image_url || null;
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    }

    const payload = {
      category_id: Number(p.category_id),
      name,
      slug,
      material: p.material || 'PVC',
      diameter_mm: Number(p.diameter_mm || 0),
      length_m: Number(p.length_m || 6),
      wall_thickness_mm: p.wall_thickness_mm != null && p.wall_thickness_mm !== '' ? Number(p.wall_thickness_mm) : null,
      pressure_rating: p.pressure_rating || null,
      unit: p.unit || 'piece',
      price: Number(p.price),
      stock: Number(p.stock ?? 0),
      description: p.description || null,
      image_url: imageUrl,
      accent_color: p.accent_color || '#B87333',
      is_active: p.is_active === 0 || p.is_active === '0' || p.is_active === false ? 0 : 1,
    };

    if (p.id) {
      if (!imageUrl) {
        const [existing] = await pool.execute('SELECT image_url FROM products WHERE id = :id', {
          id: p.id,
        });
        payload.image_url = existing[0]?.image_url || null;
      }
      await pool.execute(
        `UPDATE products SET
          category_id=:category_id, name=:name, slug=:slug, material=:material,
          diameter_mm=:diameter_mm, length_m=:length_m, wall_thickness_mm=:wall_thickness_mm,
          pressure_rating=:pressure_rating, unit=:unit, price=:price, stock=:stock,
          description=:description, image_url=:image_url, accent_color=:accent_color,
          is_active=:is_active
         WHERE id=:id`,
        { ...payload, id: Number(p.id) }
      );
      return res.json({ id: Number(p.id), updated: true, image_url: publicAssetUrl(req, payload.image_url) });
    }

    const [result] = await pool.execute(
      `INSERT INTO products
        (category_id, name, slug, material, diameter_mm, length_m, wall_thickness_mm,
         pressure_rating, unit, price, stock, description, image_url, accent_color, is_active)
       VALUES
        (:category_id, :name, :slug, :material, :diameter_mm, :length_m, :wall_thickness_mm,
         :pressure_rating, :unit, :price, :stock, :description, :image_url, :accent_color, :is_active)`,
      payload
    );
    res.status(201).json({
      id: result.insertId,
      created: true,
      image_url: publicAssetUrl(req, payload.image_url),
    });
  } catch (err) {
    console.error(err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Slug already exists — use a unique name/slug' });
    }
    res.status(500).json({ error: 'Failed to save product' });
  }
}

export async function adminDeleteProduct(req, res) {
  try {
    const id = Number(req.params.id);
    const [ordered] = await pool.execute(
      'SELECT COUNT(*) AS c FROM order_items WHERE product_id = :id',
      { id }
    );

    if (ordered[0].c > 0) {
      // Keep history — soft delete & zero stock so it disappears from storefront
      await pool.execute('UPDATE products SET is_active = 0, stock = 0 WHERE id = :id', { id });
      return res.json({ deleted: true, soft: true, message: 'Pipe had orders — hidden from storefront' });
    }

    await pool.execute('DELETE FROM products WHERE id = :id', { id });
    res.json({ deleted: true, soft: false });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete product' });
  }
}
