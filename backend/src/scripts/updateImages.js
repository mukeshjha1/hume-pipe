import pool from '../config/db.js';

const images = {
  'pvc-20mm': 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=1200&q=80',
  'pvc-25mm': 'https://images.unsplash.com/photo-1621905251918-48416bd8575a?auto=format&fit=crop&w=1200&q=80',
  'pvc-75mm-drain': 'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=1200&q=80',
  'pvc-110mm-sewer': 'https://images.unsplash.com/photo-1581094271901-8022df4466f9?auto=format&fit=crop&w=1200&q=80',
  'cpvc-20mm': 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?auto=format&fit=crop&w=1200&q=80',
  'cpvc-25mm': 'https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=1200&q=80',
  'cpvc-32mm': 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1200&q=80',
  'gi-15mm': 'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=1200&q=80',
  'gi-25mm': 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=1200&q=80',
  'gi-40mm': 'https://images.unsplash.com/photo-1581092918586-9b21dba2334e?auto=format&fit=crop&w=1200&q=80',
  'hdpe-32mm': 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=1200&q=80',
  'hdpe-63mm': 'https://images.unsplash.com/photo-1581092335397-9583eb92d232?auto=format&fit=crop&w=1200&q=80',
  'hdpe-90mm': 'https://images.unsplash.com/photo-1581094279944-6db796acf398?auto=format&fit=crop&w=1200&q=80',
  'copper-15mm': 'https://images.unsplash.com/photo-1615529182904-2a8d589ebbd0?auto=format&fit=crop&w=1200&q=80',
  'copper-22mm': 'https://images.unsplash.com/photo-1563298723-dcfebaa392e3?auto=format&fit=crop&w=1200&q=80',
};

async function run() {
  for (const [slug, image_url] of Object.entries(images)) {
    await pool.execute('UPDATE products SET image_url = :image_url WHERE slug = :slug', {
      slug,
      image_url,
    });
  }
  console.log('Product images updated');
  process.exit(0);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
