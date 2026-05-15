import 'dotenv/config';
import http from 'http';
import { Server } from 'socket.io';
import app from './app.js';
import { connectDb } from './config/db.js';
import { initializePlantRealtime, setSimulation } from './services/plantSimulator.js';

const PORT = process.env.PORT || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: CLIENT_ORIGIN,
    methods: ['GET', 'POST', 'PATCH'],
  },
});

initializePlantRealtime(io);
await connectDb();

if (process.env.REALTIME_SIMULATION !== 'false') {
  setSimulation(true);
}

server.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
  console.log(`Realtime simulation: ${process.env.REALTIME_SIMULATION === 'false' ? 'off' : 'on'}`);
});
