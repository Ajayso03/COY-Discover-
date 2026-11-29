import cors from 'cors';
import express from 'express';
import { createDiscoverRouter } from './routes/discover.js';

export function createApp(db) {
  const app = express();

  app.use(cors());
  app.use(express.json());

  const discoverRouter = createDiscoverRouter(db);
  app.use('/', discoverRouter);
  app.use('/api', discoverRouter);

  app.use((err, _req, res, _next) => {
    if (err?.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Invalid JSON request body', code: 'INVALID_JSON' });
    }
    console.error('Unhandled server error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}
