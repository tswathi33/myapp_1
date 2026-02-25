# Traffiq - Smart Traffic Management System

Traffiq is a mini-project web app that demonstrates live traffic monitoring with signal-level congestion insights, waiting-time estimates, route suggestions, and an admin analytics view.

## Features

- Live traffic density updates per signal using Socket.IO.
- Interactive OpenStreetMap map (Leaflet) for signal monitoring.
- Signal-wise congestion tags (Low/Medium/High).
- Estimated waiting-time display.
- Alternative route suggestions.
- Admin login (JWT-based) and protected traffic summary endpoint.
- Traffic history visualization with Chart.js.

## Tech Stack

- Frontend: HTML, CSS, JavaScript, Leaflet, Chart.js
- Backend: Node.js, Express, Socket.IO
- Auth: JWT
- Data Source: Simulated real-time signal traffic data (replaceable with live APIs)

## Run Locally

```bash
npm install
npm start
```

Open http://localhost:3000

Admin credentials for demo:

- username: `admin`
- password: `admin123`

## API Endpoints

- `GET /api/health`
- `GET /api/signals`
- `GET /api/analytics/history`
- `POST /api/auth/login`
- `GET /api/admin/report` (requires Bearer token)

## Notes

This starter is intentionally API-ready. Replace `data/trafficData.js` with:

- Google Maps traffic feeds
- Open traffic datasets
- IoT/sensor ingestion pipelines

and persist snapshots in MongoDB for production use.
