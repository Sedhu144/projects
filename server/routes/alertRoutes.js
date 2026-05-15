import express from 'express';
import { resolveAlarm, triggerAlarm } from '../services/plantSimulator.js';

const router = express.Router();

router.post('/', async (req, res, next) => {
  try {
    const alarm = await triggerAlarm(req.body);
    res.status(201).json(alarm);
  } catch (error) {
    next(error);
  }
});

router.patch('/:alarmId/resolve', async (req, res, next) => {
  try {
    const state = await resolveAlarm(req.params.alarmId);
    res.json(state);
  } catch (error) {
    next(error);
  }
});

export default router;
