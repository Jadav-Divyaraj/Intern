import jwt from 'jsonwebtoken';
import { asyncHandler } from '../middleware/asyncHandler.js';

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword || !process.env.JWT_SECRET) {
    return res.status(500).json({ message: 'Admin credentials are not configured on the server' });
  }

  const emailMatches = String(email).toLowerCase() === String(adminEmail).toLowerCase();
  const passwordMatches = password === adminPassword;

  if (!emailMatches || !passwordMatches) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  const token = jwt.sign({ email: adminEmail, role: 'admin' }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });

  res.json({ token, email: adminEmail });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ email: req.admin.email, role: 'admin' });
});
