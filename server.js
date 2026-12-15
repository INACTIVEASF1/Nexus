import { createServer } from 'node:http';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import express from 'express';
import createBareServer from '@tomphttp/bare-server-node';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), 'public');
const app = express();
const bare = createBareServer('/bare/');

const countFile = path.join(root, '..', 'visitors.txt');
let visitors = 0;
try { visitors = Number(readFileSync(countFile, 'utf8')) || 0; } catch {}
app.get('/api/visitors', (req, res) => res.json({ count: visitors }));
app.post('/api/visitors', (req, res) => {
  visitors += 1;
  try { writeFileSync(countFile, String(visitors)); } catch (e) { console.error(e.message); }
  res.json({ count: visitors });
});

app.get(['/games', '/games/'], (req, res) => res.sendFile(path.join(root, 'games.html')));
app.use(express.static(root, { extensions: ['html'] }));
app.use((req, res) => res.status(404).sendFile(path.join(root, '404.html')));

const server = createServer((req, res) =>
  bare.shouldRoute(req) ? bare.routeRequest(req, res) : app(req, res));
server.on('upgrade', (req, socket, head) =>
  bare.shouldRoute(req) ? bare.routeUpgrade(req, socket, head) : socket.end());

const port = process.env.PORT || 8080;
server.listen(port, () => console.log(`Nexus is running at http://localhost:${port}`));
