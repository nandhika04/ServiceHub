import jwt from 'jsonwebtoken';
import { ENV } from '../config/env.js';

export function authMiddleware(req, res, next) {
  // Prefer token from secure HttpOnly cookie
  const token = req.cookies?.access_token || null;

  // Fallback: support Authorization header for backward compatibility
  let headerToken = null;
  const authHeader = req.headers['authorization'] || '';
  if (authHeader.startsWith('Bearer ')) headerToken = authHeader.slice(7);

  const finalToken = token || headerToken;
  if (!finalToken) return res.status(401).json({ detail: 'Invalid token' });

  try {
    const payload = jwt.verify(finalToken, ENV.JWT_SECRET);
    req.user = { id: payload.sub };
    next();
  } catch (e) {
    return res.status(401).json({ detail: 'Invalid token' });
  }
}