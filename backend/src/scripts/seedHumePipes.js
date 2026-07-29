import pool from '../config/db.js';

/**
 * Replace catalogue with RCC / Hume concrete pipes + local yard photos.
 */
async function run() {
  await pool.execute('SET FOREIGN_KEY_CHECKS = 0');
  await pool.execute('TRUNCATE TABLE order_items');
  await pool.execute('TRUNCATE TABLE notification_logs');
  await pool.execute('TRUNCATE TABLE orders');
  await pool.execute('TRUNCATE TABLE products');
  await pool.execute('TRUNCATE TABLE categories');
  await pool.execute('SET FOREIGN_KEY_CHECKS = 1');

  await pool.execute(`
    INSERT INTO categories (name, slug, description, sort_order) VALUES
    ('NP2 Hume Pipes', 'np2', 'Non-pressure NP2 class spun concrete pipes for storm water and sewers.', 1),
    ('NP3 Hume Pipes', 'np3', 'Medium duty NP3 RCC Hume pipes for municipal drainage.', 2),
    ('NP4 Hume Pipes', 'np4', 'Heavy duty NP4 concrete pipes for deeper installs and higher loads.', 3)
  `);

  const pipes = [
    {
      category_id: 1,
      name: 'Hume Pipe NP2 300mm',
      slug: 'hume-np2-300',
      material: 'RCC Hume',
      diameter_mm: 300,
      length_m: 2.5,
      wall_thickness_mm: 30,
      pressure_rating: 'NP2',
      unit: 'piece',
      price: 1850,
      stock: 120,
      description: 'Spun concrete Hume pipe for house connection and light drainage lines.',
      image_url: '/uploads/hume-300.png',
      accent_color: '#7A7A72',
    },
    {
      category_id: 1,
      name: 'Hume Pipe NP2 450mm',
      slug: 'hume-np2-450',
      material: 'RCC Hume',
      diameter_mm: 450,
      length_m: 2.5,
      wall_thickness_mm: 35,
      pressure_rating: 'NP2',
      unit: 'piece',
      price: 3200,
      stock: 90,
      description: 'Ideal NP2 RCC pipe for colony storm-water laterals.',
      image_url: '/uploads/hume-450.png',
      accent_color: '#7A7A72',
    },
    {
      category_id: 2,
      name: 'Hume Pipe NP3 600mm',
      slug: 'hume-np3-600',
      material: 'RCC Hume',
      diameter_mm: 600,
      length_m: 2.5,
      wall_thickness_mm: 50,
      pressure_rating: 'NP3',
      unit: 'piece',
      price: 6800,
      stock: 75,
      description: 'Medium-duty spun concrete pipe for main drains and culverts.',
      image_url: '/uploads/hume-600.png',
      accent_color: '#6E6E66',
    },
    {
      category_id: 2,
      name: 'Hume Pipe NP3 900mm',
      slug: 'hume-np3-900',
      material: 'RCC Hume',
      diameter_mm: 900,
      length_m: 2.5,
      wall_thickness_mm: 65,
      pressure_rating: 'NP3',
      unit: 'piece',
      price: 12500,
      stock: 48,
      description: 'Large diameter NP3 Hume pipe for municipal trunk drains.',
      image_url: '/uploads/hume-900.png',
      accent_color: '#6E6E66',
    },
    {
      category_id: 3,
      name: 'Hume Pipe NP4 1000mm',
      slug: 'hume-np4-1000',
      material: 'RCC Hume',
      diameter_mm: 1000,
      length_m: 2.5,
      wall_thickness_mm: 80,
      pressure_rating: 'NP4',
      unit: 'piece',
      price: 16800,
      stock: 36,
      description: 'Heavy NP4 RCC Hume pipe for deeper trenches and traffic loads.',
      image_url: '/uploads/hume-pipe-main.png',
      accent_color: '#5C5C54',
    },
    {
      category_id: 3,
      name: 'Hume Pipe NP4 1200mm',
      slug: 'hume-np4-1200',
      material: 'RCC Hume',
      diameter_mm: 1200,
      length_m: 2.5,
      wall_thickness_mm: 95,
      pressure_rating: 'NP4',
      unit: 'piece',
      price: 24500,
      stock: 28,
      description: 'Extra-large spun concrete culvert pipe for highways and canal crossings.',
      image_url: '/uploads/hume-1200.png',
      accent_color: '#5C5C54',
    },
    {
      category_id: 2,
      name: 'Hume Pipe NP3 750mm',
      slug: 'hume-np3-750',
      material: 'RCC Hume',
      diameter_mm: 750,
      length_m: 2.5,
      wall_thickness_mm: 58,
      pressure_rating: 'NP3',
      unit: 'piece',
      price: 9200,
      stock: 55,
      description: 'NP3 class concrete Hume pipe commonly used on city drainage contracts.',
      image_url: '/uploads/hume-600.png',
      accent_color: '#6E6E66',
    },
    {
      category_id: 1,
      name: 'Hume Collar Joint Pipe 300mm',
      slug: 'hume-collar-300',
      material: 'RCC Hume',
      diameter_mm: 300,
      length_m: 2.5,
      wall_thickness_mm: 32,
      pressure_rating: 'NP2',
      unit: 'piece',
      price: 2100,
      stock: 100,
      description: 'Hume pipe with collar joint for faster site assembly.',
      image_url: '/uploads/hume-300.png',
      accent_color: '#7A7A72',
    },
  ];

  for (const p of pipes) {
    await pool.execute(
      `INSERT INTO products
        (category_id, name, slug, material, diameter_mm, length_m, wall_thickness_mm,
         pressure_rating, unit, price, stock, description, image_url, accent_color, is_active)
       VALUES
        (:category_id, :name, :slug, :material, :diameter_mm, :length_m, :wall_thickness_mm,
         :pressure_rating, :unit, :price, :stock, :description, :image_url, :accent_color, 1)`,
      p
    );
  }

  console.log(`Seeded ${pipes.length} RCC Hume pipes with yard photos`);
  process.exit(0);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
