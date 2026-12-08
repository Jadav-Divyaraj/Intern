import { Router } from 'express';
import {
  listProducts,
  listCategories,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/productController.js';
import { requireAdmin } from '../middleware/auth.js';
import { productRules, validate } from '../middleware/validate.js';

const router = Router();

router.get('/', listProducts);
router.get('/categories', listCategories);
router.get('/:id', getProduct);
router.post('/', requireAdmin, productRules, validate, createProduct);
router.put('/:id', requireAdmin, productRules, validate, updateProduct);
router.delete('/:id', requireAdmin, deleteProduct);

export default router;
