import express from 'express';
import { getPlantState, setSimulation } from '../services/plantSimulator.js';

const router = express.Router();

router.get('/state', (_req, res) => {
  res.json(getPlantState());
});

router.post('/simulation', (req, res) => {
  res.json(setSimulation(req.body.enabled));
});

export default router;
