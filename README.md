# Test API

A simple test API for use with the API Monitor SaaS app.

## Run locally

```bash
npm install
npm run dev   # starts on http://localhost:4000
```

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Always returns 200 — use for a basic uptime monitor |
| GET | `/api/items` | Returns JSON array |
| POST | `/api/echo` | Echoes back the request body |
| GET | `/api/slow?ms=2000` | Responds after N milliseconds — tests slow response alerts |
| GET | `/api/random?fail_rate=0.3` | Randomly fails (30% by default) — tests flapping alerts |
| GET | `/api/error` | Always returns 500 — tests down alerts |
| GET | `/api/not-found` | Always returns 404 |
| GET | `/api/protected` | Returns 401 unless header `x-api-key: test-secret-key` is present |
| GET | `/api/status/:code` | Returns any HTTP status code (e.g. `/api/status/503`) |
| GET | `/api/content` | Returns JSON with keywords — test content/keyword monitoring |

## Suggested monitors to add in the app

1. **Health Check** → `GET /api/health` — expect 200, interval 60s
2. **Slow Response** → `GET /api/slow?ms=3000` — expect 200, timeout 5s (will show high latency)
3. **Flapping Service** → `GET /api/random` — will trigger up/down alerts
4. **Always Down** → `GET /api/error` — will immediately create an incident
5. **Auth Check** → `GET /api/protected` with header `x-api-key: test-secret-key` — expect 200
6. **Content Monitor** → `GET /api/content` — keyword check for "operational"
