import Product from '../models/Product.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

export const listProducts = asyncHandler(async (req, res) => {
  const products = await Product.find().sort({ createdAt: -1 });
  res.json(products);
});

export const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }
  res.json(product);
});

export const createProduct = asyncHandler(async (req, res) => {
  const { name, price, description = '', image = '', stock = 0 } = req.body;
  const product = await Product.create({ name, price, description, image, stock });
  res.status(201).json(product);
});

export const updateProduct = asyncHandler(async (req, res) => {
  const { name, price, description, image, stock } = req.body;
  const product = await Product.findById(req.params.id);
  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }

  if (name !== undefined) product.name = name;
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
