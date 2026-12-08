import { Router } from 'express';
import { login, me } from '../controllers/adminController.js';
import { requireAdmin } from '../middleware/auth.js';
import { loginRules, validate } from '../middleware/validate.js';

const router = Router();

router.post('/login', loginRules, validate, login);
router.get('/me', requireAdmin, me);

export default router;
