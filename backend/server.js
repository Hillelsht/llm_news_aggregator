import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { query } from './config/database.js';
import articleRoutes from './routes/articleRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import * as Category from './models/Category.js';
import { startScheduler, stopScheduler } from './services/schedulerService.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

app.get('/health', async (req, res) => {
  try {
    await query('SELECT 1');
    res.json({ status: 'ok', db: 'connected' });
  } catch (err) {
    res.status(500).json({ status: 'error', db: 'disconnected', message: err.message });
  }
});

app.use('/articles', articleRoutes);
app.use('/ai', aiRoutes);

app.get('/categories', async (req, res) => {
  const categories = await Category.findAll();
  res.json(categories);
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error', message: err.message });
});

const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  startScheduler();
});

process.on('SIGTERM', () => {
  stopScheduler();
  server.close(() => process.exit(0));
});
