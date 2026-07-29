USE humepipe;

INSERT INTO categories (name, slug, description, sort_order) VALUES
('NP2 Hume Pipes', 'np2', 'Non-pressure NP2 class spun concrete pipes for storm water and sewers.', 1),
('NP3 Hume Pipes', 'np3', 'Medium duty NP3 RCC Hume pipes for municipal drainage.', 2),
('NP4 Hume Pipes', 'np4', 'Heavy duty NP4 concrete pipes for deeper installs and higher loads.', 3);

INSERT INTO products (category_id, name, slug, material, diameter_mm, length_m, wall_thickness_mm, pressure_rating, unit, price, stock, description, image_url, accent_color) VALUES
(1, 'Hume Pipe NP2 300mm', 'hume-np2-300', 'RCC Hume', 300, 2.5, 30, 'NP2', 'piece', 1850.00, 120, 'Spun concrete Hume pipe for house connection and light drainage lines.', '/uploads/hume-300.png', '#7A7A72'),
(1, 'Hume Pipe NP2 450mm', 'hume-np2-450', 'RCC Hume', 450, 2.5, 35, 'NP2', 'piece', 3200.00, 90, 'Ideal NP2 RCC pipe for colony storm-water laterals.', '/uploads/hume-450.png', '#7A7A72'),
(1, 'Hume Collar Joint Pipe 300mm', 'hume-collar-300', 'RCC Hume', 300, 2.5, 32, 'NP2', 'piece', 2100.00, 100, 'Hume pipe with collar joint for faster site assembly.', '/uploads/hume-300.png', '#7A7A72'),
(2, 'Hume Pipe NP3 600mm', 'hume-np3-600', 'RCC Hume', 600, 2.5, 50, 'NP3', 'piece', 6800.00, 75, 'Medium-duty spun concrete pipe for main drains and culverts.', '/uploads/hume-600.png', '#6E6E66'),
(2, 'Hume Pipe NP3 750mm', 'hume-np3-750', 'RCC Hume', 750, 2.5, 58, 'NP3', 'piece', 9200.00, 55, 'NP3 class concrete Hume pipe commonly used on city drainage contracts.', '/uploads/hume-600.png', '#6E6E66'),
(2, 'Hume Pipe NP3 900mm', 'hume-np3-900', 'RCC Hume', 900, 2.5, 65, 'NP3', 'piece', 12500.00, 48, 'Large diameter NP3 Hume pipe for municipal trunk drains.', '/uploads/hume-900.png', '#6E6E66'),
(3, 'Hume Pipe NP4 1000mm', 'hume-np4-1000', 'RCC Hume', 1000, 2.5, 80, 'NP4', 'piece', 16800.00, 36, 'Heavy NP4 RCC Hume pipe for deeper trenches and traffic loads.', '/uploads/hume-pipe-main.png', '#5C5C54'),
(3, 'Hume Pipe NP4 1200mm', 'hume-np4-1200', 'RCC Hume', 1200, 2.5, 95, 'NP4', 'piece', 24500.00, 28, 'Extra-large spun concrete culvert pipe for highways and canal crossings.', '/uploads/hume-1200.png', '#5C5C54');
