const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const START_TIME = Date.now();

// ─── Endpoints ──────────────────────────────────────────────────────────────

// Always healthy
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    uptime: Math.floor((Date.now() - START_TIME) / 1000),
    timestamp: new Date().toISOString(),
  });
});

// Returns a list of items
app.get("/api/items", (req, res) => {
  res.json({
    items: [
      { id: 1, name: "Widget A", price: 9.99 },
      { id: 2, name: "Widget B", price: 19.99 },
      { id: 3, name: "Widget C", price: 29.99 },
    ],
    total: 3,
  });
});

// Echoes back the request body
app.post("/api/echo", (req, res) => {
  res.json({
    received: req.body,
    headers: req.headers,
    timestamp: new Date().toISOString(),
  });
});

// Slow response (2 seconds) — tests timeout monitoring
app.get("/api/slow", (req, res) => {
  const delay = parseInt(req.query.ms) || 2000;
  setTimeout(() => {
    res.json({ message: "slow response", delay_ms: delay });
  }, delay);
});

// Random failures — tests flapping/alert behavior
app.get("/api/random", (req, res) => {
  const failRate = parseFloat(req.query.fail_rate) || 0.3;
  if (Math.random() < failRate) {
    return res.status(500).json({ error: "Random failure", timestamp: new Date().toISOString() });
  }
  res.json({ message: "success", timestamp: new Date().toISOString() });
});

// Always fails with 500
app.get("/api/error", (req, res) => {
  res.status(500).json({ error: "Internal Server Error", code: "FORCED_ERROR" });
});

// Returns 404
app.get("/api/not-found", (req, res) => {
  res.status(404).json({ error: "Resource not found" });
});

// Returns 401 Unauthorized
app.get("/api/protected", (req, res) => {
  const key = req.headers["x-api-key"];
  if (key !== "test-secret-key") {
    return res.status(401).json({ error: "Unauthorized" });
  }
  res.json({ message: "Access granted", user: "test-user" });
});

// Custom status code
app.get("/api/status/:code", (req, res) => {
  const code = parseInt(req.params.code) || 200;
  if (code >= 400) {
    res.status(code).json({ status: code, message: `Returning HTTP ${code}` });
  } else {
    res.status(code).json({ status: code, message: `Returning HTTP ${code}` });
  }
});

// Endpoint with specific content to test keyword monitoring
app.get("/api/content", (req, res) => {
  res.json({
    service: "API Monitor Test",
    version: "1.0.0",
    environment: "production",
    healthy: true,
    message: "All systems operational",
  });
});

// Root — list all endpoints
app.get("/", (req, res) => {
  res.json({
    name: "API Monitor Test API",
    endpoints: [
      { method: "GET", path: "/api/health",         description: "Always healthy (200)" },
      { method: "GET", path: "/api/items",           description: "Returns JSON array (200)" },
      { method: "POST",path: "/api/echo",            description: "Echoes request body (200)" },
      { method: "GET", path: "/api/slow?ms=2000",    description: "Delayed response (200 after N ms)" },
      { method: "GET", path: "/api/random?fail_rate=0.3", description: "30% chance of 500 failure" },
      { method: "GET", path: "/api/error",           description: "Always fails (500)" },
      { method: "GET", path: "/api/not-found",       description: "Always 404" },
      { method: "GET", path: "/api/protected",       description: "Needs x-api-key: test-secret-key (401 otherwise)" },
      { method: "GET", path: "/api/status/:code",    description: "Returns any HTTP status code" },
      { method: "GET", path: "/api/content",         description: "JSON with keywords for content monitoring" },
    ],
  });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Test API running at http://localhost:${PORT}`);
  console.log(`Endpoints: http://localhost:${PORT}/`);
});
