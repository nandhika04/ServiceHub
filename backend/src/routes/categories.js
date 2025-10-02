import express from 'express';
import { SERVICE_CATEGORIES } from '../constants/categories.js';

const router = express.Router();

router.get('/categories', (req, res) => {
  res.json({ categories: SERVICE_CATEGORIES });
});

export default router;