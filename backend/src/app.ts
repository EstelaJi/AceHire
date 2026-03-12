import express from 'express';
import cors from 'cors';
import { Pool } from 'pg';
import { createQuestionRouter } from './routes/questions';

export function createApp(pool: Pool) {
  const app = express();
  app.use(cors());
  app.use(express.json());

  // API Routes
  app.use('/api/questions', createQuestionRouter(pool));

  // Health check
  app.get('/health', async (_req, res) => {
    try {
      await pool.query('SELECT 1');
      res.json({ status: 'ok' });
    } catch (err) {
      res.status(500).json({ status: 'error', detail: (err as Error).message });
    }
  });

  return app;
}
