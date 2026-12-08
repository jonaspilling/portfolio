// Kleiner Webserver für die lokale Vorschau: node tools/serve.mjs <ordner> <port>
// Die eingebetteten Demos laden Daten per fetch und als Module, das geht nicht per Doppelklick (file://).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const [, , rootArg = '.', port = '8080'] = process.argv;
const root = path.resolve(rootArg);
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.geojson': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4',
  '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.ico': 'image/x-icon',
};

http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  const file = path.join(root, p);
  // nur Dateien innerhalb des Ordners ausliefern
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404); res.end('404'); return;
  }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
}).listen(+port, '127.0.0.1', () => console.log(`Portfolio läuft auf http://127.0.0.1:${port}/ (Strg+C beendet)`));
