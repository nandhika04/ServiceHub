import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { ENV } from './config/env.js';
import { connectMongo, closeMongo } from './db/mongo.js';
import authRoutes from './routes/auth.js';
import jobsRoutes from './routes/jobs.js';
import bidsRoutes from './routes/bids.js';
import providersRoutes from './routes/providers.js';
import categoriesRoutes from './routes/categories.js';

const app = express();

app.use(cors({ origin: ENV.CORS_ORIGINS, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.get('/', (req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobsRoutes);
app.use('/api/bids', bidsRoutes);
app.use('/api/providers', providersRoutes);
app.use('/api', categoriesRoutes);

let server;

async function start() {
  try {
    await connectMongo();
    server = app.listen(ENV.PORT, () => {
      console.log(`Server running on http://localhost:${ENV.PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server', err);
    process.exit(1);
  }
}

async function shutdown() {
  console.log('Shutting down...');
  if (server) server.close();
  await closeMongo();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

start();