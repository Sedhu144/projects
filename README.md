# Smart Water Treatment Plant Monitoring

Fullstack hackathon dashboard for real-time water treatment monitoring, alert prioritization, and emergency notifications.

## Project Structure

```text
src/
  components/        React dashboard UI
  context/           Shared HMI state for the app
  data/              Frontend fallback plant defaults
  services/          API and Socket.IO client connection
server/
  config/            MongoDB connection
  data/              Backend plant defaults
  models/            MongoDB models
  routes/            Express API routes
  services/          Simulator and real-time plant state
```

## Setup

```bash
npm install
copy .env.example .env
```

MongoDB is optional for the demo. If `MONGODB_URI` is missing or MongoDB is offline, the backend runs with in-memory data.

## Run

Terminal 1:

```bash
npm run server
```

Terminal 2:

```bash
npm run client
```

Open `http://localhost:5173`.

## API

- `GET /api/health`
- `GET /api/plant/state`
- `POST /api/plant/simulation` with `{ "enabled": true }`
- `POST /api/alerts`
- `PATCH /api/alerts/:alarmId/resolve`

Socket.IO event:

- `plant:state` streams the latest stages, golden metrics, alarms, history, and simulation mode.

Realtime simulation starts automatically when the backend starts. Set `REALTIME_SIMULATION=false` in `.env` if you want to disable automatic live data.
