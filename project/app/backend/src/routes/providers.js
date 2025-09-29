import express from 'express';
import { getDb } from '../db/mongo.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

router.post('/profile', authMiddleware, async (req, res) => {
  try {
    const db = getDb();
    const user = await db.collection('users').findOne({ id: req.user.id });
    if (!user) return res.status(401).json({ detail: 'User not found' });
    if (user.user_type !== 'provider')
      return res.status(403).json({ detail: 'Only providers can create profiles' });

    const existing = await db.collection('provider_profiles').findOne({ user_id: user.id });
    if (existing) return res.status(400).json({ detail: 'Profile already exists. Use PUT to update.' });

    const { services, hourly_rate, bio, skills = [] } = req.body;

    const profile = {
      user_id: user.id,
      services,
      hourly_rate,
      bio,
      skills,
      rating: 0.0,
      completed_jobs: 0,
      created_at: new Date()
    };

    await db.collection('provider_profiles').insertOne(profile);
    return res.json({ message: 'Profile created successfully' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ detail: 'Server error' });
  }
});

router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const db = getDb();
    const user = await db.collection('users').findOne({ id: req.user.id });
    if (!user) return res.status(401).json({ detail: 'User not found' });
    if (user.user_type !== 'provider')
      return res.status(403).json({ detail: 'Only providers can view their profile' });

    const profile = await db.collection('provider_profiles').findOne({ user_id: user.id });
    if (!profile) return res.status(404).json({ detail: 'Profile not found' });

    return res.json(profile);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ detail: 'Server error' });
  }
});

export default router;