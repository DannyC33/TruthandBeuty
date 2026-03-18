require('dotenv').config({ path: require('path').resolve(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const app = express();
const PORT = process.env.PORT || 3001;
const DATA_FILE = path.join(__dirname, 'events.json');
const CLIENT_BUILD = path.join(__dirname, '../client/dist');
const JWT_SECRET = process.env.JWT_SECRET;

// Pre-hash the admin password on startup
const ADMIN_USERNAME = process.env.ADMIN_USERNAME;
const ADMIN_PASSWORD_HASH = bcrypt.hashSync(process.env.ADMIN_PASSWORD, 10);

app.use(cors());
app.use(express.json());

// --- Auth middleware ---
function requireAdmin(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const token = authHeader.split(' ')[1];
  try {
    jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

// --- Auth routes ---
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  if (username !== ADMIN_USERNAME || !bcrypt.compareSync(password, ADMIN_PASSWORD_HASH)) {
    return res.status(401).json({ error: 'Invalid username or password' });
  }
  const token = jwt.sign({ username }, JWT_SECRET, { expiresIn: '8h' });
  res.json({ token });
});

// --- Data helpers ---
const defaultEvents = [
  { id: 1, year: 1776, title: "American Declaration of Independence", description: "The thirteen American colonies declared independence from Britain, founding the United States of America.", category: "Politics" },
  { id: 2, year: 1789, title: "French Revolution Begins", description: "The French Revolution began with the storming of the Bastille, overthrowing the monarchy and reshaping France.", category: "Politics" },
  { id: 3, year: 1865, title: "End of the American Civil War", description: "The Civil War ended with the surrender of Confederate forces, preserving the Union and ending slavery.", category: "War" },
  { id: 4, year: 1903, title: "First Powered Flight", description: "The Wright Brothers achieved the first sustained, controlled, powered heavier-than-air flight at Kitty Hawk, NC.", category: "Science" },
  { id: 5, year: 1945, title: "End of World War II", description: "World War II ended with the surrender of Nazi Germany and Imperial Japan, reshaping global politics.", category: "War" },
  { id: 6, year: 1969, title: "Moon Landing", description: "Apollo 11 landed on the Moon. Neil Armstrong became the first human to walk on the lunar surface.", category: "Science" },
  { id: 7, year: 1989, title: "Fall of the Berlin Wall", description: "The Berlin Wall fell, symbolizing the end of the Cold War and the reunification of Germany.", category: "Politics" },
  { id: 8, year: 2001, title: "September 11 Attacks", description: "Terrorist attacks on the United States killed nearly 3,000 people and fundamentally changed global security policy.", category: "Politics" }
];

function readEvents() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(defaultEvents, null, 2));
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function writeEvents(events) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(events, null, 2));
}

// --- Public routes ---
app.get('/api/events', (req, res) => {
  const events = readEvents();
  res.json(events.sort((a, b) => a.year - b.year));
});

// --- Admin-only routes ---
app.post('/api/events', requireAdmin, (req, res) => {
  const events = readEvents();
  const newEvent = {
    id: Date.now(),
    year: req.body.year,
    title: req.body.title,
    description: req.body.description,
    category: req.body.category || 'General'
  };
  events.push(newEvent);
  writeEvents(events);
  res.status(201).json(newEvent);
});

app.put('/api/events/:id', requireAdmin, (req, res) => {
  const events = readEvents();
  const idx = events.findIndex(e => e.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Event not found' });
  events[idx] = { ...events[idx], ...req.body, id: events[idx].id };
  writeEvents(events);
  res.json(events[idx]);
});

app.delete('/api/events/:id', requireAdmin, (req, res) => {
  const events = readEvents();
  const filtered = events.filter(e => e.id !== parseInt(req.params.id));
  if (filtered.length === events.length) return res.status(404).json({ error: 'Event not found' });
  writeEvents(filtered);
  res.json({ success: true });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

// Serve React app in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(CLIENT_BUILD));
  app.get('*', (req, res) => {
    res.sendFile(path.join(CLIENT_BUILD, 'index.html'));
  });
}

app.listen(PORT, () => console.log(`Timeline server running on http://localhost:${PORT}`));
