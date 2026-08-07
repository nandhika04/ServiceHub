import express from 'express';
import { getDb } from '../db/mongo.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { ENV } from '../config/env.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

function createAccessToken(sub) {
  // 7 days expiry to match Python impl
  const exp = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7;
  return jwt.sign({ sub, exp }, ENV.JWT_SECRET);
}

function cookieOptions() {
  const isProd = ENV.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd, // must be true on HTTPS
    sameSite: isProd ? 'none' : 'lax',
    domain: ENV.COOKIE_DOMAIN || undefined,
    path: '/',
    maxAge: 1000 * 60 * 60 * 24 * 7 // 7 days in milliseconds
  };
}

router.post('/register', async (req, res) => {
  try {
    const db = getDb();
    const { email, name, user_type, city = 'Coimbatore', password, mobile_number, address } = req.body;

    if (!email || !name || !user_type || !password)
      return res.status(400).json({ detail: 'Missing required fields' });

    if (!['customer', 'provider'].includes(user_type))
      return res.status(400).json({ detail: 'Invalid user type' });

    const existing = await db.collection('users').findOne({ email });
    if (existing) return res.status(400).json({ detail: 'Email already registered' });

    const id = uuidv4();
    const password_hash = await bcrypt.hash(password, 10);

    const userDoc = {
      id,
      email,
      name,
      user_type,
      city,
      mobile_number: mobile_number || null,
      address: address || null,
      password_hash,
      created_at: new Date()
    };

    await db.collection('users').insertOne(userDoc);

    const token = createAccessToken(id);
    const user = { id, email, name, user_type, city, mobile_number, address, created_at: userDoc.created_at };

    // Set HttpOnly cookie
    res.cookie('access_token', token, cookieOptions());

    return res.json({ user });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ detail: 'Server error' });
  }
});

router.put("/profile", authMiddleware, async (req, res) => {
  try {
    const db = getDb();

    const { name, city, mobile_number, address } = req.body;

    await db.collection("users").updateOne(
      { id: req.user.id },
      {
        $set: {
          name,
          city,
          mobile_number,
          address
        }
      }
    );

    const updatedUser = await db.collection("users").findOne({
      id: req.user.id
    });

    return res.json({
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        name: updatedUser.name,
        city: updatedUser.city,
        mobile_number: updatedUser.mobile_number,
        address: updatedUser.address,
        user_type: updatedUser.user_type,
        created_at: updatedUser.created_at
      }
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      detail: "Server Error"
    });
  }
});

router.post('/login', async (req, res) => {
  try {
    const db = getDb();
    const { email, password } = req.body;

    const user = await db.collection('users').findOne({ email });
    if (!user) return res.status(401).json({ detail: 'Invalid email or password' });

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ detail: 'Invalid email or password' });

    const token = createAccessToken(user.id);
    const userResp = {
      id: user.id,
      email: user.email,
      name: user.name,
      user_type: user.user_type,
      city: user.city,
      mobile_number: user.mobile_number,
      address: user.address,
      created_at: user.created_at
    };

    // Set HttpOnly cookie
    res.cookie('access_token', token, cookieOptions());

    return res.json({ user: userResp });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ detail: 'Server error' });
  }
});

router.post('/logout', (req, res) => {
  // Clear the cookie
  res.clearCookie('access_token', {
    httpOnly: true,
    secure: ENV.NODE_ENV === 'production',
    sameSite: ENV.NODE_ENV === 'production' ? 'none' : 'lax',
    domain: ENV.COOKIE_DOMAIN || undefined,
    path: '/'
  });
  return res.json({ message: 'Logged out' });
});

router.get('/me', authMiddleware, async (req, res) => {
  try {
    const db = getDb();
    const current = await db.collection('users').findOne({ id: req.user.id });
    if (!current) return res.status(401).json({ detail: 'User not found' });

    const userResp = {
      id: current.id,
      email: current.email,
      name: current.name,
      user_type: current.user_type,
      city: current.city,
      mobile_number: current.mobile_number,
      address: current.address,
      created_at: current.created_at
    };

    return res.json(userResp);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ detail: 'Server error' });
  }
});

export default router;