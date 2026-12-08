import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import Product from './models/Product.js';

const samples = [
  {
    name: 'Wireless Headphones',
    price: 89.99,
    description: 'Over-ear noise cancelling headphones with 30h battery life.',
    image: 'https://picsum.photos/seed/headphones/600/450',
    stock: 12,
  },
  {
    name: 'Smart Watch Series 5',
    price: 149.5,
    description: 'Fitness tracking, heart-rate monitor and always-on display.',
    image: 'https://picsum.photos/seed/watch/600/450',
    stock: 8,
  },
  {
    name: 'Ceramic Coffee Grinder',
    price: 39.99,
    description: 'Manual burr grinder for a consistent, fresh grind every time.',
    image: 'https://picsum.photos/seed/grinder/600/450',
    stock: 20,
  },
  {
    name: 'Minimal Desk Lamp',
    price: 24.99,
    description: 'Adjustable warm-white LED lamp with a matte finish.',
    image: 'https://picsum.photos/seed/lamp/600/450',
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
