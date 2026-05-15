import cors from 'cors';
import express from 'express';
import alertRoutes from './routes/alertRoutes.js';
import plantRoutes from './routes/plantRoutes.js';

const app = express();

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'water-treatment-backend' });
});

app.use('/api/plant', plantRoutes);
app.use('/api/alerts', alertRoutes);

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ message: error.message || 'Server error' });
});

export default app;
