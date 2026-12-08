import { body, validationResult } from 'express-validator';

export function validate(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    return res.status(400).json({
      message: 'Validation failed',
      errors: result.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  return next();
}

export const loginRules = [
  body('email').isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('password').isString().notEmpty().withMessage('Password is required'),
];

export const productRules = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 120 }),
  body('category').optional().isString().isLength({ max: 60 }).withMessage('Category cannot exceed 60 characters'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a number >= 0').toFloat(),
  body('stock').optional().isInt({ min: 0 }).withMessage('Stock must be an integer >= 0').toInt(),
  body('description').optional().isString().isLength({ max: 2000 }),
  body('image')
    .optional({ checkFalsy: true })
    .isURL({ require_protocol: true })
    .withMessage('Image must be a valid URL'),
];
