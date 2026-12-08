import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import Product from './models/Product.js';

const samples = [
  {
    name: 'Wireless Headphones',
    category: 'Audio',
    price: 89.99,
    description: 'Over-ear noise cancelling headphones with 30h battery life.',
    image: '/images/headphones.jpg',
    stock: 12,
  },
  {
    name: 'Smart Watch Series 5',
    category: 'Wearables',
    price: 149.5,
    description: 'Fitness tracking, heart-rate monitor and always-on display.',
    image: '/images/smart-watch.jpg',
    stock: 8,
  },
  {
    name: 'Ceramic Coffee Grinder',
    category: 'Kitchen',
    price: 39.99,
    description: 'Manual burr grinder for a consistent, fresh grind every time.',
    image: '/images/coffee-grinder.jpg',
    stock: 20,
  },
  {
    name: 'Minimal Desk Lamp',
    category: 'Home',
    price: 24.99,
    description: 'Adjustable warm-white LED lamp with a matte finish.',
    image: '/images/desk-lamp.jpg',
    stock: 0,
  },
];

async function run() {
  await connectDB();
  await Product.deleteMany({});
  const created = await Product.insertMany(samples);
  console.log(`Seeded ${created.length} products.`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
