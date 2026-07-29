import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { login, me } from '../controllers/authController.js';
import {
  listCategories,
  listProducts,
  getProduct,
  adminListProducts,
  adminUpsertProduct,
  adminDeleteProduct,
} from '../controllers/productController.js';
import {
  quoteOrder,
  createOrder,
  listOrders,
  getOrder,
  updateOrderStatus,
  dashboardStats,
} from '../controllers/orderController.js';
import { requireAdmin } from '../middleware/auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.join(__dirname, '../../uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}-${safe}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Only image uploads allowed'));
    }
    cb(null, true);
  },
});

const router = Router();

router.get('/health', (_req, res) => res.json({ ok: true, service: 'humepipe-api' }));

router.post('/auth/login', login);
router.get('/auth/me', requireAdmin, me);

router.get('/categories', listCategories);
router.get('/products', listProducts);
router.get('/products/:idOrSlug', getProduct);

router.post('/orders/quote', quoteOrder);
router.post('/orders', createOrder);

router.get('/admin/dashboard', requireAdmin, dashboardStats);
router.get('/admin/orders', requireAdmin, listOrders);
router.get('/admin/orders/:id', requireAdmin, getOrder);
router.patch('/admin/orders/:id/status', requireAdmin, updateOrderStatus);

router.get('/admin/products', requireAdmin, adminListProducts);
router.post(
  '/admin/products',
  requireAdmin,
  (req, res, next) => {
    upload.single('image')(req, res, (err) => {
      if (err) return res.status(400).json({ error: err.message });
      next();
    });
  },
  adminUpsertProduct
);
router.put(
  '/admin/products/:id',
  requireAdmin,
  (req, res, next) => {
    upload.single('image')(req, res, (err) => {
      if (err) return res.status(400).json({ error: err.message });
      req.body.id = req.params.id;
      next();
    });
  },
  adminUpsertProduct
);
router.delete('/admin/products/:id', requireAdmin, adminDeleteProduct);

export default router;
