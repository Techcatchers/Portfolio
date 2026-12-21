/**
 * Serves the static export in out/ the way GitHub Pages does: under /Portfolio/, with
 * folder URLs resolving to index.html, compression, and 404.html. Used by `npm start`,
 * the Playwright tests and the Lighthouse audit.
 *
 * Every file is read and compressed once, at start-up, and then served from memory, as a
 * CDN serves it. Compressing on each request competed with Chrome for the CI runner's
 * two cores and inflated Lighthouse's Total Blocking Time.
 */
import { readdir, readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, relative, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { brotliCompressSync, constants, gzipSync } from 'node:zlib';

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

async function listFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((entry) => {
      const path = join(dir, entry.name);
      return entry.isDirectory() ? listFiles(path) : [path];
    }),
  );
  return nested.flat();
}

/** Every file in out/, keyed by its URL path, with its compressed forms. */
async function loadSite() {
  const site = new Map();
  for (const file of await listFiles(ROOT)) {
    const body = await readFile(file);
    const ext = extname(file);
    const compressible = COMPRESSIBLE.has(ext);
    site.set(`/${relative(ROOT, file).split(sep).join('/')}`, {
      type: TYPES[ext] ?? 'application/octet-stream',
      immutable: file.includes(`${sep}_next${sep}static${sep}`),
      body,
      br: compressible
        ? brotliCompressSync(body, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } })
        : null,
      gzip: compressible ? gzipSync(body, { level: 9 }) : null,
    });
  }
  return site;
}

function lookup(site, path) {
  const clean = decodeURIComponent(path);
  return site.get(clean) ?? site.get(`${clean.replace(/\/$/, '')}/index.html`) ?? null;
}

function send(req, res, entry, status = 200) {
  const accepts = String(req.headers['accept-encoding'] ?? '');
  const headers = {
    'Content-Type': entry.type,
    // Hashed build assets never change; pages are revalidated, like a CDN would.
    'Cache-Control': entry.immutable
      ? 'public, max-age=31536000, immutable'
      : 'public, max-age=0, must-revalidate',
    Vary: 'Accept-Encoding',
  };
  let body = entry.body;
  if (entry.br && accepts.includes('br')) {
    headers['Content-Encoding'] = 'br';
    body = entry.br;
  } else if (entry.gzip && accepts.includes('gzip')) {
    headers['Content-Encoding'] = 'gzip';
    body = entry.gzip;
  }
  headers['Content-Length'] = body.length;
  res.writeHead(status, headers);
  res.end(body);
}

export async function startServer(port = Number(process.env.PORT ?? 4173)) {
  const site = await loadSite();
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
    try {
      const entry = lookup(site, url.pathname.slice(BASE.length) || '/');
      if (entry) return send(req, res, entry);
      const notFound = site.get('/404.html');
      if (notFound) return send(req, res, notFound, 404);
      res.writeHead(404).end('Not found');
    } catch {
      // A malformed URL (bad percent-encoding) is the client's error.
      res.writeHead(400).end('Bad request');
    }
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
