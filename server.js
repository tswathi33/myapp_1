const express = require('express');
const http = require('http');
const path = require('path');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const { Server } = require('socket.io');
const { generateSnapshot, getHistory } = require('./data/trafficData');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*'
  }
});

const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'traffiq-dev-secret';

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

let currentSnapshot = generateSnapshot();

function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Missing access token' });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    return next();
  } catch (error) {
    return res.status(403).json({ message: 'Invalid or expired token' });
  }
}

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'Traffiq API' });
});

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;

  if (username !== 'admin' || password !== 'admin123') {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const token = jwt.sign({ role: 'admin', username }, JWT_SECRET, { expiresIn: '2h' });
  return res.json({ token });
});

app.get('/api/signals', (req, res) => {
  res.json(currentSnapshot);
});

app.get('/api/analytics/history', (req, res) => {
  res.json(getHistory());
});

app.get('/api/admin/report', authenticateToken, (req, res) => {
  const signals = currentSnapshot.signals;
  const levelCounts = signals.reduce(
    (acc, signal) => {
      acc[signal.level] += 1;
      return acc;
    },
    { Low: 0, Medium: 0, High: 0 }
  );

  res.json({
    generatedAt: new Date().toISOString(),
    summary: {
      totalSignals: signals.length,
      averageDensity: currentSnapshot.avgDensity,
      levelCounts
    }
  });
});

io.on('connection', (socket) => {
  socket.emit('traffic:update', currentSnapshot);
});

setInterval(() => {
  currentSnapshot = generateSnapshot();
  io.emit('traffic:update', currentSnapshot);
}, 5000);

server.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Traffiq server running on http://localhost:${PORT}`);
});
