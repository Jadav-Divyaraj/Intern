import Product from '../models/Product.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const listProducts = asyncHandler(async (req, res) => {
  const { search, category } = req.query;
  const filter = {};

  if (typeof search === 'string' && search.trim()) {
    const safe = escapeRegex(search.trim());
    filter.$or = [
      { name: { $regex: safe, $options: 'i' } },
      { description: { $regex: safe, $options: 'i' } },
    ];
  }

  if (typeof category === 'string' && category.trim() && category.trim() !== 'All') {
    filter.category = { $regex: `^${escapeRegex(category.trim())}$`, $options: 'i' };
  }

  const products = await Product.find(filter).sort({ createdAt: -1 });
  res.json(products);
});

export const listCategories = asyncHandler(async (req, res) => {
  const categories = await Product.distinct('category');
  res.json(categories.filter(Boolean).sort((a, b) => a.localeCompare(b)));
});

export const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }
  res.json(product);
});

export const createProduct = asyncHandler(async (req, res) => {
  const { name, category = 'Uncategorized', price, description = '', image = '', stock = 0 } = req.body;
  const product = await Product.create({ name, category, price, description, image, stock });
  res.status(201).json(product);
});

export const updateProduct = asyncHandler(async (req, res) => {
  const { name, category, price, description, image, stock } = req.body;
  const product = await Product.findById(req.params.id);
  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }

  if (name !== undefined) product.name = name;
  if (category !== undefined) product.category = category || 'Uncategorized';
  if (price !== undefined) product.price = price;
  if (description !== undefined) product.description = description;
  if (image !== undefined) product.image = image;
  if (stock !== undefined) product.stock = stock;

  const updated = await product.save();
  res.json(updated);
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }
  res.json({ message: 'Product deleted', id: product._id });
});
