/**
 * Serves the static export in out/ the way GitHub Pages does: under /Portfolio/,
 * with folder URLs resolving to index.html, gzip or brotli compression, and 404.html.
 * Used by `npm start`, the Playwright tests and the Lighthouse audit.
 */
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createBrotliCompress, createGzip } from 'node:zlib';

const ROOT = resolve('out');
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '/Portfolio';
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};
const COMPRESSIBLE = new Set(['.html', '.css', '.js', '.json', '.txt', '.xml', '.svg']);

async function findFile(urlPath) {
  const relative = normalize(decodeURIComponent(urlPath)).replace(/^(\.\.[/\\])+/, '');
  const candidates = [join(ROOT, relative), join(ROOT, relative, 'index.html')];
  for (const file of candidates) {
    if (!file.startsWith(ROOT)) continue;
    const info = await stat(file).catch(() => null);
    if (info?.isFile()) return file;
  }
  return null;
}

function send(req, res, file, status = 200) {
  const ext = extname(file);
  const headers = { 'Content-Type': TYPES[ext] ?? 'application/octet-stream' };
  // Hashed build assets never change; pages are revalidated, like a CDN would.
  headers['Cache-Control'] = file.includes('/_next/static/')
    ? 'public, max-age=31536000, immutable'
    : 'public, max-age=0, must-revalidate';
  const accepts = String(req.headers['accept-encoding'] ?? '');
  let stream = createReadStream(file);
  if (COMPRESSIBLE.has(ext) && accepts.includes('br')) {
    headers['Content-Encoding'] = 'br';
    stream = stream.pipe(createBrotliCompress());
  } else if (COMPRESSIBLE.has(ext) && accepts.includes('gzip')) {
    headers['Content-Encoding'] = 'gzip';
    stream = stream.pipe(createGzip());
  }
  headers.Vary = 'Accept-Encoding';
  res.writeHead(status, headers);
  stream.pipe(res);
}

export function startServer(port = Number(process.env.PORT ?? 4173)) {
  const server = createServer((req, res) => {
    const url = new URL(req.url ?? '/', 'http://localhost');
    if (url.pathname === '/' && BASE !== '') {
      res.writeHead(302, { Location: `${BASE}/` });
      res.end();
      return;
    }
    if (!url.pathname.startsWith(`${BASE}/`) && url.pathname !== BASE) {
      res.writeHead(404).end('Not found');
      return;
    }
    const path = url.pathname.slice(BASE.length) || '/';
    findFile(path)
      .then(async (file) => {
        if (file) return send(req, res, file);
        const notFound = await findFile('/404.html');
        if (notFound) return send(req, res, notFound, 404);
        res.writeHead(404).end('Not found');
      })
      .catch((error) => {
        console.error(error);
        res.writeHead(500).end('Server error');
      });
  });
  return new Promise((resolvePromise) => {
    server.listen(port, () => resolvePromise(server));
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const server = await startServer();
  const { port } = server.address();
  console.log(`Serving out/ at http://localhost:${port}${BASE}/`);
}
