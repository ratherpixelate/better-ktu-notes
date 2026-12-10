import http from 'http';
import fs from 'fs';
import path from 'path';

const OUT_DIR = path.join(process.cwd(), 'out');
const BASE_PATH = '/better-ktu-notes';
const PORT = Number(process.env.PORT || 4173);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

if (!fs.existsSync(OUT_DIR)) {
  console.error('Missing ./out directory. Run `npm run build` before starting serve-export.');
  process.exit(1);
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  let relPath = urlPath;

  if (relPath === BASE_PATH || relPath.startsWith(`${BASE_PATH}/`)) {
    relPath = relPath.slice(BASE_PATH.length) || '/';
  } else if (relPath !== '/') {
    res.writeHead(404);
    res.end('Not Found');
    return;
  }

  const safeRel = path.normalize(decodeURIComponent(relPath)).replace(/^(\.\.(\/|\\|$))+/, '');
  let filePath = path.join(OUT_DIR, safeRel);

  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, 'index.html');
  } else if (!fs.existsSync(filePath) && fs.existsSync(`${filePath}.html`)) {
    filePath = `${filePath}.html`;
  }

  if (!filePath.startsWith(OUT_DIR) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    const notFoundPath = path.join(OUT_DIR, '404.html');
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(fs.existsSync(notFoundPath) ? fs.readFileSync(notFoundPath) : 'Not Found');
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
  });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Serving static export ./out at http://127.0.0.1:${PORT}${BASE_PATH}/`);
});
